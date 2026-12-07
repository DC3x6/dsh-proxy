# dsh-proxy

DeepSeek Harness（`dsh`）的网络代理插件：全局代理、按 LLM 提供商代理，并支持按目标主机自动路由。

## 功能

- **全局代理**：在「设置 → 网络代理」开启后，模型请求、联网搜索、网页抓取、HTTP MCP 以及 Agent 启动的命令都走指定代理。
- **按提供商代理**：每个 LLM 提供商可单独选择「跟随全局 / 使用代理 / 直连 / 系统代理」，优先级高于全局代理。
- **目标主机自动推导**：按提供商代理不要求手填主机；插件从 dsh 自己的提供商配置里读取 `baseURL`，自动推导请求目标主机。
- **忽略证书校验**：每个提供商可单独勾选，适用于自签名证书或内网 CA 的端点。
- **系统代理检测**：全局或单个提供商可自动检测系统代理；Windows 读当前用户 Internet 设置，macOS 读 scutil，Linux 读环境变量；每 30 秒刷新，也可手动重新检测。
- **保存即生效**：配置是 volatile 字段，保存后对下一次请求生效，不需要重启 dsh。

## 实现原理

### 全局层

- 通过 dsh 自带的 `@deepseek-ai/dsh-http-proxy` 安装，与启动器处理 `HTTP(S)_PROXY` 用的是同一套逻辑，因此回环直连、`NO_PROXY` 匹配、`web_fetch` 路由和子进程的代理环境变量都与官方行为一致。
- 该包不存在时回退到 undici 的 `EnvHttpProxyAgent`。
- 安装与卸载按 LIFO 顺序串行执行；关闭全局代理会恢复启动时的代理策略。

### 提供商层

- 包装进程级 `fetch`（引用计数，卸载时还原）。每次请求按 URL 的 host 查询「host → 提供商路由」表：命中则使用该提供商的 undici `ProxyAgent`（或直连 `Agent`）。
- 保留 `llm/stream` 的 AsyncLocalStorage 作用域路由作为回退，用于无法推导 `baseURL` 的提供商。
- 未命中任何提供商路由时，依次回退到全局 dispatcher、原始 `fetch`。
- 「获取可用模型」的 `discoverModels` 调用同样走该提供商的 dispatcher。

### 主机自动推导

- 通过 `llm.listConfigurableProviders()` 拿到每个提供商配置所在的设置命名空间与路径（`settingsNs` / `settingsPath`），以及 `defaultBaseURL`、`baseURLEnv`。
- 通过 `ctx.settings.describe()` 读取该命名空间解析后的配置，取出 profile 的 `baseURL`，解析出 hostname。
- 优先级：手写 `hosts`（可选，默认隐藏）> profile `baseURL` > `defaultBaseURL` > `baseURLEnv` 环境变量。
- 监听 `settings/document-updated` 与 `llm/adapters-updated`，配置变化后自动重新推导。

### 证书校验跳过

- 经代理访问目标时，undici 8 的 `ProxyAgent` 用 `requestTls.rejectUnauthorized = false` 关闭隧道内目标那一跳的证书校验；同时带上 `connect` 以兼容旧版本/非隧道路径。
- 直连模式使用 `Agent` 的 `connect.rejectUnauthorized = false`。
- dispatcher 的缓存键包含 TLS 策略，同一代理地址下不同证书策略的提供商互不影响。

### 配置与生命周期

- 配置由 schemastery 定义，`global` 与 `providers` 均为 volatile 字段，设置页通过 `remote.settings` 读写。
- 所有监听器、路由表、定时器和全局层都通过 `ctx.effect` 管理；卸载时依次清理，被替换的路由表延迟 10 分钟关闭，等待已开始的流结束。

## 版本更新记录

### 0.0.1

- 初始版本：全局代理、按提供商代理、系统代理检测、保存即生效。
- 按提供商代理改为按 URL 主机拦截，不再依赖 `llm/stream` 作用域，适配器/子进程直接发出的请求同样生效。
- 目标主机从提供商配置的 `baseURL` 自动推导，`hosts` 仅作为可选覆盖。
- 每个提供商支持忽略证书校验。
- 补充路由、推导与 TLS 策略的单元测试。
