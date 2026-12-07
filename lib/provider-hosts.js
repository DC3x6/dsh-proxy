// lib/provider-hosts.js — 从 DSH 的 provider 目录与设置推导目标主机。
// 手填 hosts 优先；hosts 为空时依次尝试：profile baseURL → defaultBaseURL → baseURLEnv。
// 纯函数，无 I/O：目录与设置由调用方从 llm/settings 服务读出后传入。

function getPath(value, path) {
  let node = value;
  for (const key of path) {
    if (typeof node !== "object" || node === null) return undefined;
    node = node[key];
  }
  return node;
}

/** 绝对 URL 的小写 hostname；不可解析时返回 undefined。 */
export function hostOf(value) {
  if (typeof value !== "string" || value.length === 0) return undefined;
  try {
    const host = new URL(value).hostname;
    return host.length > 0 ? host.toLowerCase() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * 解析一个 provider 路由的目标主机。
 * @param entry - llm.listConfigurableProviders() 的条目
 *   （provider/settingsNs/settingsPath/defaultBaseURL/baseURLEnv）。
 * @param settings - ctx.settings.describe() 的条目（ns/value）。
 * @param env - 环境变量来源（默认 process.env）。
 * @returns 去重后的 host 列表。
 */
export function providerHosts(entry, settings, env = process.env) {
  const view = Array.isArray(settings)
    ? settings.find((item) => item && item.ns === entry.settingsNs)
    : undefined;
  const profile = getPath(view ? view.value : undefined, Array.isArray(entry.settingsPath) ? entry.settingsPath : []);
  const baseURL = profile && typeof profile === "object" ? profile.baseURL : undefined;
  const hosts = new Set();
  const candidates = [
    baseURL,
    entry.defaultBaseURL,
    ...(Array.isArray(entry.baseURLEnv) ? entry.baseURLEnv : []).map((name) => (env ? env[name] : undefined)),
  ];
  for (const candidate of candidates) {
    const host = hostOf(candidate);
    if (host !== undefined) hosts.add(host);
  }
  return [...hosts];
}

/**
 * 合并手填 hosts 与自动推导结果：手填非空即覆盖，空则用推导值。
 * @param providers - 配置里的 providers 字典。
 * @param directory - llm.listConfigurableProviders() 的返回值。
 * @param settings - ctx.settings.describe() 的返回值。
 * @param env - 环境变量来源。
 * @returns { providers, derived }：生效的 providers 与本次推导出的映射。
 */
export function withDerivedHosts(providers, directory, settings, env = process.env) {
  const byId = new Map();
  for (const entry of Array.isArray(directory) ? directory : []) {
    if (entry && typeof entry.provider === "string") byId.set(entry.provider, entry);
  }
  const result = {};
  const derived = {};
  for (const [id, entry] of Object.entries(providers || {})) {
    const manual = Array.isArray(entry && entry.hosts) ? entry.hosts : [];
    if (manual.length > 0 || !byId.has(id)) {
      result[id] = entry;
      continue;
    }
    const hosts = providerHosts(byId.get(id), settings, env);
    if (hosts.length === 0) {
      result[id] = entry;
      continue;
    }
    derived[id] = hosts;
    result[id] = { ...entry, hosts };
  }
  return { providers: result, derived };
}
