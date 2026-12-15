# dsh-proxy

DeepSeek Harness（`dsh`）的网络代理插件：让 agent 自己发起的网络请求（`web_search` / `web_fetch` / 外部 API / 模型调用）走你配置的代理，提供全局与模型代理两级路由、完整的请求日志与流量图表。

## 功能

- **全局代理**：支持 HTTP 代理（经 CONNECT 也可代理 HTTPS 目标）/ SOCKS5；包装 agent 进程的全局 `fetch`，同时把生效策略同步到 harness 代理层（`web_fetch` 实际使用的通道）和桌面端 `<webview>` 会话。
- **模型代理（按模型服务商）**：每个 LLM 提供商可单独选择「跟随全局 / 使用代理 / 直连」，并可为该提供商指定独立代理；按请求 URL 的 host 命中路由，命中时**优先于全局代理**（全局只是兜底，直连则完全绕过全局）。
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

- **fetch 包装层**：包装进程级 `globalThis.fetch`，按 URL host 查询「host → 模型代理」表；命中提供商路由时用其代理或直连，未命中回退全局代理，全局也关闭时直连。卸载时还原。
- **harness 代理层**：把生效策略同步安装进 `@deepseek-ai/dsh-http-proxy`（`installProxyFromEnvironment`），覆盖不走全局 fetch 的 `web_fetch`，并让子进程通过 `HTTP(S)_PROXY` 环境变量继承全局策略。
- **桌面会话层**：Electron 环境下通过 `session.setProxy` 覆盖右侧 `<webview>` 的导航 / XHR / WebSocket。

### 本地中继与日志

`web_fetch` 的 harness 层代理指向本地回环中继，由中继统一转发并记录流量；中继端口在进程内终身不变，异常停止后 5 秒内自动重装策略。日志全部保存在内存环形缓冲，图表由前端对日志做纯函数聚合。

### 模型代理路由

`providers` 字典按 provider id 配置 `hosts`、`mode`（`default` / `proxy` / `direct`）、独立代理与 `tlsSkipVerify`。路由表按 host 构建，请求层 O(1) 命中，且**命中时优先于全局代理**（`direct` 直接绕过全局）。hosts 为空时，用 DSH 的 provider 目录与设置里的 `baseURL` 自动推导（`defaultBaseURL` / `baseURLEnv` 兜底）；若推导不出主机，则该提供商回退全局代理。

### 配置

配置保存在 `$DSH_HOME/dsh-proxy.json`（默认 `~/.dsh/dsh-proxy.json`），首次加载时若存在旧版 `net-proxy.json` 会自动迁移。配置写入采用临时文件 + rename 原子替换，目录 watcher 触发热更新，文件以 `0600` 权限写入。

### 设置页 UI

设置 → **网络代理** 为两张卡片（全局代理 / 模型代理），使用自定义下拉、可搜索的已注册提供商选择器、跨插件共享的强调色选择、设置导航行网络图标，以及「保存 / 放弃修改」和未保存提示。请求日志、流量图表、连通性探测与中继诊断作为附加标签保留。

## 版本更新记录

### 0.0.5

- 放宽 DSH 兼容范围以支持 DSH 0.3.0-rc.2（已在 0.3.0-rc.2 上验证，无需改代码）。

### 0.0.4

- 维护版本：仓库元数据清理，无功能变化。

### 0.0.3

- 打包修正：`exports` 补上 `./locale/*.json`、`files` 补上 `locale`，插件列表里的中英文标题/描述（`Proxy` / `网络代理`）才会真正加载（此前会静默回退成包名）。
- CI/发布工作流不再调用不存在的 `typecheck`/`build` 脚本，也不再校验并不存在的 `client/` 目录；改为只跑 `lint` + `test`，与纯手写 JS 的结构一致。
- 设置页客户端不再 `require` `@deepseek-ai/dsh-client-ui-primitives`；两个控件改为仅用主题 token 自绘，避免依赖会随宿主升级变动的客户端包。样式通过 `ctx.effect` 注册并在卸载时移除。
- 删除未使用的 `Config`/`ProxySchema` 声明（插件真实配置在 `$DSH_HOME/dsh-proxy.json`），并移除不再需要的 `@deepseek-ai/schemastery` 与 primitives 依赖。
- `engines.dsh` / `dsh.compatibility.dsh` 增加 `<0.3.0-0` 上界，登记 `0.2.2-rc.5` 为 compatible，并补充 ESLint flat config 让 `npm run lint` 可用。
- 配置文件以 `0600`（仅当前用户可读）权限写入，降低代理密码泄露面。
- 设置页按 0.0.1 的设计重做：卡片布局、自定义下拉、已注册提供商的建议选择器、跨插件共享的强调色选择、设置导航行网络图标、保存/放弃修改与未保存提示；请求日志、流量图表、连通性探测与中继视图作为附加标签保留。样式改为组件内样式；键盘/ARIA 覆盖标签页、日志弹窗（焦点陷阱 + Esc）、日志行与 JSON 树。
- 文案调整：提供商区块改名「模型代理」并说明优先级高于全局；示例占位改用 `example.com` / `my-provider`，不再出现真实主机名；协议菜单显示 `HTTP` / `SOCKS5`（HTTP 经 CONNECT 覆盖 HTTPS 目标）。

### 0.0.2

- 依赖声明按 DSH 插件打包规范修正：`@deepseek-ai/schemastery` 移入 `dependencies`（无状态工具），`@deepseek-ai/dsh-client-ui-primitives` 补充 dev 副本，新增 `engines.dsh`。
- 安装时不再依赖宿主注入 schemastery，避免与其他插件的依赖重排冲突。

### 0.0.1

- 合并 dsh-net-proxy 0.8.3 的全部功能：HTTP/HTTPS-CONNECT/SOCKS5 传输、harness 代理层同步、桌面会话代理、跟随系统代理、本地中继、请求日志、流量图表、JSON 详情、连通性探测。
- 新增按提供商路由与「忽略证书校验」，支持按 host 命中。
- 新增目标主机自动推导：hosts 留空时从 DSH 提供商配置的 `baseURL` 推导。
- 设置页在「代理设置」标签内新增「按提供商」区块（模式 / hosts / 忽略证书）。
- 配置迁移：旧 `net-proxy.json` 自动迁移为 `dsh-proxy.json`。
