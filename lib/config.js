// lib/config.js — 配置读写与投影（无 webSocket/apply 依赖）
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { DEFAULT_TIMEOUT_MS, MAX_TIMEOUT_MS, parseTimeout } from "./proxy/errors.js";

export function configPath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), ".dsh");
  return path.join(home, "dsh-proxy.json");
}

/** 旧版 net-proxy 配置路径（仅用于一次性迁移）。 */
export function legacyConfigPath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), ".dsh");
  return path.join(home, "net-proxy.json");
}

export function defaults() {
  return {
    enabled: false,
    followSystem: false,
    protocol: "http",
    host: "127.0.0.1",
    port: 7890,
    timeout: DEFAULT_TIMEOUT_MS,
    username: "",
    password: "",
    noProxy: ["127.0.0.1", "localhost", "::1"],
    alpn: "http/1.1",
    h2Fallback: true,
    logEnabled: true,
    logPreviewBytes: 512,
    // 按提供商路由：providerId -> { hosts:[], mode:"proxy"|"direct"|"default",
    //                            proxy:{ protocol,host,port,username,password } }
    // mode 省略 = "proxy"（走本条 proxy；未给 proxy 则回退全局代理）。
    providers: {},
  };
}

export function loadConfig(file = configPath()) {
  try {
    // 一次性迁移：默认配置不存在而旧版配置存在时，读取旧配置并写入新文件。
    if (file === configPath() && !fs.existsSync(file)) {
      const legacy = legacyConfigPath();
      if (legacy !== file && fs.existsSync(legacy)) {
        try {
          const migrated = loadConfig(legacy);
          writeConfig(migrated, file);
          console.error(`[dsh-proxy] 已迁移配置：${legacy} → ${file}`);
          return migrated;
        } catch (err) {
          console.error("[dsh-proxy] 旧配置迁移失败，继续使用默认值：", err && err.message);
        }
      }
    }
    if (fs.existsSync(file)) {
      let raw = fs.readFileSync(file, "utf8");
      if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1); // 剥离 UTF-8 BOM
      const parsed = JSON.parse(raw);
      const merged = { ...defaults(), ...(parsed && typeof parsed === "object" ? parsed : {}) };
      // timeout 曾作为未校验的额外字段保存；升级后只修复它，不能顺带关闭代理。
      if (parseTimeout(merged.timeout) === null) {
        console.error(`[dsh-proxy] 配置 timeout 无效，已回退为 ${DEFAULT_TIMEOUT_MS}ms（请检查 ${file}）`);
        merged.timeout = DEFAULT_TIMEOUT_MS;
      }
      try {
        return toCfg(merged); // 读路径同样过校验：坏端口/协议在加载期拦截并回退默认，不留到每条请求才报错
      } catch (err) {
        console.error(`[dsh-proxy] 配置校验失败，已回退默认值（请检查 ${file}）: ${(err && err.message) || err}`);
        return defaults();
      }
    }
  } catch (err) {
    console.error(`[dsh-proxy] 读取配置失败 ${file}:`, err && err.message);
  }
  return defaults();
}

export function writeConfig(cfg, file = configPath()) {
  const merged = toCfg(cfg);
  const dir = path.dirname(file);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(merged, null, 2), "utf8");
  // 配置含代理密码，尽量限制为仅当前用户可读（best-effort，不支持的平台忽略）。
  try { fs.chmodSync(tmp, 0o600); } catch {}
  fs.renameSync(tmp, file);
  return merged;
}

const VALID_PROTOCOLS = ["http", "socks5", "socks"];

// ALPN 策略（issue #13）。取值：
//   "http/1.1"（默认）只声明 http/1.1，与 undici ≤7 一致：ClientHello 里没有 h2 标记，
//            对「见 h2 就 RST」的代理出口最稳；也因为全程单连接，不被 h2 前置探测拖慢。
//   "h2"     声明 ["h2","http/1.1"]，对端可协商 h2（旧默认，直连且双方都支持时略省带宽）。
//   "off"    不发送 ALPN 扩展（等价 undici 8 从不声明 h2 的做法）。
const ALPN_POLICIES = ["http/1.1", "h2", "off"];

/** 校验并归一化 ALPN 策略；非法值抛错（读路径由 loadConfig 回退默认，写路径在保存时拦截）。 */
export function parseAlpn(value) {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return ALPN_POLICIES.includes(v) ? v : null;
}

function toCfg(value) {
  const merged = { ...defaults(), ...(value && typeof value === "object" ? value : {}) };
  // 写入前校验关键数值：脏配置（port/protocol）此前会静默落盘，到连接时才报错
  const port = Number(merged.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`dsh-proxy: invalid port: ${JSON.stringify(merged.port)}`);
  }
  const protocol = String(merged.protocol || "").toLowerCase();
  if (!VALID_PROTOCOLS.includes(protocol)) {
    throw new Error(`dsh-proxy: invalid protocol: ${JSON.stringify(merged.protocol)}`);
  }
  const timeout = parseTimeout(merged.timeout);
  if (timeout === null) {
    throw new Error(`dsh-proxy: timeout must be an integer from 1 to ${MAX_TIMEOUT_MS} milliseconds`);
  }
  const logPreviewBytes = Number(merged.logPreviewBytes);
  if (!Number.isInteger(logPreviewBytes) || logPreviewBytes < 0 || logPreviewBytes > 8192) {
    throw new Error(`dsh-proxy: invalid logPreviewBytes: ${JSON.stringify(merged.logPreviewBytes)}`);
  }
  const alpn = parseAlpn(merged.alpn);
  if (alpn === null) {
    throw new Error(`dsh-proxy: invalid alpn: ${JSON.stringify(merged.alpn)} (expect ${ALPN_POLICIES.join(" / ")})`);
  }
  return {
    ...merged,
    port,
    protocol,
    timeout,
    alpn,
    h2Fallback: merged.h2Fallback !== false,
    logEnabled: Boolean(merged.logEnabled),
    logPreviewBytes,
    providers: normalizeProviders(merged.providers),
  };
}

/** 归一化按提供商路由表：providerId -> { hosts[], mode, proxy }。脏配置抛错（读写路径一致）。 */
function normalizeProviders(raw) {
  const out = {};
  if (raw == null) return out;
  if (typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`dsh-proxy: providers must be an object`);
  }
  for (const [id, p] of Object.entries(raw)) {
    if (!p || typeof p !== "object" || Array.isArray(p)) {
      throw new Error(`dsh-proxy: providers.${id} must be an object`);
    }
    const hosts = Array.isArray(p.hosts) ? p.hosts.map((h) => String(h).trim().toLowerCase()).filter(Boolean) : [];
    const mode = String(p.mode || "proxy").toLowerCase();
    if (!["proxy", "direct", "default"].includes(mode)) {
      throw new Error(`dsh-proxy: providers.${id}.mode must be "proxy" | "direct" | "default"`);
    }
    const pp = p.proxy && typeof p.proxy === "object" ? { ...p.proxy } : {};
    let protocol = "http";
    let host = "";
    let port = 0;
    if (mode === "proxy" && pp && (pp.host || pp.port)) {
      protocol = String(pp.protocol || "http").toLowerCase();
      if (!VALID_PROTOCOLS.includes(protocol)) {
        throw new Error(`dsh-proxy: providers.${id}.proxy.protocol invalid`);
      }
      host = String(pp.host || "").trim();
      port = Number(pp.port || 0);
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`dsh-proxy: providers.${id}.proxy.port must be 1-65535`);
      }
      if (!host) {
        throw new Error(`dsh-proxy: providers.${id}.proxy.host cannot be empty`);
      }
    }
    out[id] = {
      hosts,
      mode,
      proxy: { protocol, host, port },
      username: String(pp.username || ""),
      password: String(pp.password || ""),
      // 内网/自签端点：跳过目标 TLS 证书校验（仅对该 provider 生效）
      tlsSkipVerify: p.tlsSkipVerify === true || pp.tlsSkipVerify === true,
    };
  }
  return out;
}

/** 幂等地把按提供商路由表投影成"host → provider 路由"查找表（含 provider id），供请求层 O(1) 命中。 */
export function buildRouteTable(providers) {
  const table = new Map();
  const providerNames = new Map(); // host -> providerId（供日志/状态显示）
  const normalized = normalizeProviders(providers);
  for (const [id, p] of Object.entries(normalized)) {
    for (const h of p.hosts) {
      // 多条配置命中同一 host：后者覆盖前者（按配置书写的后来者优先），与 dsh 官方行为一致。
      table.set(h, {
        provider: id,
        mode: p.mode,
        proxy: { ...p.proxy, username: p.username || undefined, password: p.password || undefined },
        tlsSkipVerify: p.tlsSkipVerify === true,
      });
      providerNames.set(h, id);
    }
  }
  return { table, providerNames };
}

function toProxy(cfg) {
  return {
    protocol: cfg.protocol || "http",
    host: cfg.host || "127.0.0.1",
    port: cfg.port || 7890,
    timeout: parseTimeout(cfg.timeout) ?? DEFAULT_TIMEOUT_MS,
    username: cfg.username || undefined,
    password: cfg.password || undefined,
    noProxy: Array.isArray(cfg.noProxy) && cfg.noProxy.length ? cfg.noProxy : ["127.0.0.1", "localhost", "::1"],
    alpn: parseAlpn(cfg.alpn) ?? "http/1.1",
    h2Fallback: cfg.h2Fallback !== false,
  };
}

export { toCfg, toProxy };
