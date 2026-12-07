import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadConfig, configPath, legacyConfigPath } from "../lib/config.js";

test("首次加载时把旧 net-proxy.json 迁移为 dsh-proxy.json", (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-proxy-"));
  const previous = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previous;
    fs.rmSync(home, { recursive: true, force: true });
  });
  fs.writeFileSync(legacyConfigPath(), JSON.stringify({
    enabled: true,
    host: "10.0.0.1",
    port: 8080,
    providers: { demo: { hosts: ["api.example.com"], mode: "proxy", tlsSkipVerify: true } },
  }), "utf8");

  const cfg = loadConfig();
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.host, "10.0.0.1");
  assert.equal(cfg.port, 8080);
  assert.deepEqual(cfg.providers.demo.hosts, ["api.example.com"]);
  assert.equal(cfg.providers.demo.tlsSkipVerify, true);
  assert.ok(fs.existsSync(configPath()), "应写入新的 dsh-proxy.json");
  const written = JSON.parse(fs.readFileSync(configPath(), "utf8"));
  assert.equal(written.port, 8080);
});

test("新配置已存在时不读取旧文件", (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-proxy-"));
  const previous = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previous;
    fs.rmSync(home, { recursive: true, force: true });
  });
  fs.writeFileSync(legacyConfigPath(), JSON.stringify({ enabled: true, host: "10.0.0.1" }), "utf8");
  fs.writeFileSync(configPath(), JSON.stringify({ enabled: false, host: "127.0.0.1" }), "utf8");

  const cfg = loadConfig();
  assert.equal(cfg.enabled, false);
  assert.equal(cfg.host, "127.0.0.1");
});
