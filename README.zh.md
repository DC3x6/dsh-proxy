# dsh-proxy

DeepSeek Harness（`dsh`）的网络代理插件：让 agent 自己发起的网络请求（`web_search` / `web_fetch` / 外部 API / 模型调用）走你配置的代理，提供全局与按提供商两级路由、完整的请求日志与流量图表。

## 功能

- **全局代理**：支持 HTTP / HTTPS-CONNECT / SOCKS5；包装 agent 进程的全局 `fetch`，同时把生效策略同步到 harness 代理层（`web_fetch` 实际使用的通道）和桌面端 `<webview>` 会话。
- **按提供商代理**：每个 LLM 提供商可单独选择「跟随全局 / 使用代理 / 直连」，并可为该提供商指定独立代理；按请求 URL 的 host 命中路由。
- **目标主机自动推导**：providers 的 `hosts` 留空时，自动从 DSH 的提供商配置（`llm.listConfigurableProviders()` + `ctx.settings.describe()` 里的 `baseURL`）推导目标主机；手填 hosts 优先。
- **忽略证书校验**：每个提供商可单独勾选，适用于自签名 / 内网 CA 端点。
- **跟随系统代理**：每 3 秒读取系统代理设置，自动启停、跟随端口变化；系统关闭时回退手填地址。
- **请求日志**：经插件的每条请求记录方法、URL、状态码、耗时、上下行流量与内容预览；内存环形缓冲（最近 500 条），不落盘。
- **流量图表**：时间线 / 状态分布 / 耗时分布 / 通道分布 / 目标主机 TOP 10，前端聚合、5 秒刷新。
- **JSON 详情**：日志条目展开，JSON 体折叠树视图，完整内容按需加载。
- **本地中继**：`web_fetch` 流量经本地回环中继，可观测可统计，并解除 harness 层对 SOCKS5 的限制。
- **连通性探测**：设置页内直接测试代理链路与延迟。
- **保存即生效**：配置写入 JSON 文件后热更新，无需重启 dsh。

## 实现原理

### 三条代理通道

- **fetch 包装层**：包装进程级 `globalThis.fetch`，按 URL host 查询「host → 提供商路由」表；未命中则回退全局代理，全局也关闭时直连。卸载时还原。
- **harness 代理层**：把生效策略同步安装进 `@deepseek-ai/dsh-http-proxy`（`installProxyFromEnvironment`），覆盖不走全局 fetch 的 `web_fetch`，并让子进程通过 `HTTP(S)_PROXY` 环境变量继承全局策略。
- **桌面会话层**：Electron 环境下通过 `session.setProxy` 覆盖右侧 `<webview>` 的导航 / XHR / WebSocket。

### 本地中继与日志

`web_fetch` 的 harness 层代理指向本地回环中继，由中继统一转发并记录流量；中继端口在进程内终身不变，异常停止后 5 秒内自动重装策略。日志全部保存在内存环形缓冲，图表由前端对日志做纯函数聚合。

### 按提供商路由

`providers` 字典按 provider id 配置 `hosts`、`mode`（`default` / `proxy` / `direct`）、独立代理与 `tlsSkipVerify`。路由表按 host 构建，请求层 O(1) 命中。hosts 为空时，用 DSH 的 provider 目录与设置里的 `baseURL` 自动推导（`defaultBaseURL` / `baseURLEnv` 兜底）。

### 配置

配置保存在 `$DSH_HOME/dsh-proxy.json`（默认 `~/.dsh/dsh-proxy.json`），首次加载时若存在旧版 `net-proxy.json` 会自动迁移。配置写入采用临时文件 + rename 原子替换，目录 watcher 触发热更新。

## 版本更新记录

### 0.0.2

- 依赖声明按 DSH 插件打包规范修正：`@deepseek-ai/schemastery` 移入 `dependencies`（无状态工具），`@deepseek-ai/dsh-client-ui-primitives` 补充 dev 副本，新增 `engines.dsh`。
- 安装时不再依赖宿主注入 schemastery，避免与其他插件的依赖重排冲突。

### 0.0.1

- 合并 dsh-net-proxy 0.8.3 的全部功能：HTTP/HTTPS-CONNECT/SOCKS5 传输、harness 代理层同步、桌面会话代理、跟随系统代理、本地中继、请求日志、流量图表、JSON 详情、连通性探测。
- 新增按提供商路由与「忽略证书校验」，支持按 host 命中。
- 新增目标主机自动推导：hosts 留空时从 DSH 提供商配置的 `baseURL` 推导。
- 设置页在「代理设置」标签内新增「按提供商」区块（模式 / hosts / 忽略证书）。
- 配置迁移：旧 `net-proxy.json` 自动迁移为 `dsh-proxy.json`。
