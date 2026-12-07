import test from "node:test";
import assert from "node:assert/strict";
import { hostOf, providerHosts, withDerivedHosts } from "../lib/provider-hosts.js";

test("hostOf 解析绝对 URL，非法值返回 undefined", () => {
  assert.equal(hostOf("https://api.example.com/v1"), "api.example.com");
  assert.equal(hostOf("http://Gateway.Example:8080/x"), "gateway.example");
  assert.equal(hostOf("not a url"), undefined);
  assert.equal(hostOf(""), undefined);
  assert.equal(hostOf(undefined), undefined);
});

test("providerHosts 经 settingsNs/settingsPath 读取 profile baseURL", () => {
  const entry = { provider: "demo", settingsNs: "llm-pi-ai", settingsPath: ["providers", "demo"] };
  const settings = [{ ns: "llm-pi-ai", value: { providers: { demo: { baseURL: "https://api.example.com/v1" } } } }];
  assert.deepEqual(providerHosts(entry, settings), ["api.example.com"]);
});

test("providerHosts 回退 defaultBaseURL 与 baseURLEnv", () => {
  const entry = { settingsNs: "x", settingsPath: ["a"], defaultBaseURL: "https://api.example.com" };
  assert.deepEqual(providerHosts(entry, [{ ns: "x", value: { a: {} } }]), ["api.example.com"]);
  const envEntry = { settingsNs: "x", settingsPath: [], baseURLEnv: ["MY_BASE"] };
  assert.deepEqual(providerHosts(envEntry, [], { MY_BASE: "https://gateway.example/v1" }), ["gateway.example"]);
});

test("withDerivedHosts：手填 hosts 优先，空 hosts 才推导", () => {
  const providers = {
    demo: { hosts: [], mode: "proxy", proxy: { protocol: "http", host: "", port: 0 } },
    manual: { hosts: ["explicit.example"], mode: "proxy" },
    unknown: { hosts: [], mode: "direct" },
  };
  const directory = [
    { provider: "demo", settingsNs: "llm-pi-ai", settingsPath: ["providers", "demo"] },
    { provider: "manual", settingsNs: "llm-pi-ai", settingsPath: ["providers", "manual"] },
  ];
  const settings = [{
    ns: "llm-pi-ai",
    value: { providers: { demo: { baseURL: "https://api.example.com/v1" }, manual: { baseURL: "https://manual.example/v1" } } },
  }];
  const { providers: effective, derived } = withDerivedHosts(providers, directory, settings, {});
  assert.deepEqual(derived, { demo: ["api.example.com"] });
  assert.deepEqual(effective.demo.hosts, ["api.example.com"]);
  assert.deepEqual(effective.manual.hosts, ["explicit.example"]);
  assert.deepEqual(effective.unknown, providers.unknown);
});
