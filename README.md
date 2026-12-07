# dsh-proxy

A network proxy plugin for DeepSeek Harness (`dsh`): route the agent's own network requests (`web_search` / `web_fetch` / external APIs / model calls) through a configured proxy, with global and per-provider routing, request logging, and traffic charts.

## Features

- **Global proxy**: HTTP / HTTPS-CONNECT / SOCKS5; wraps the agent process's global `fetch`, and installs the same policy into the harness proxy layer (the channel `web_fetch` actually uses) and the desktop `<webview>` session.
- **Per-provider proxy**: each LLM provider can follow the global route, use its own proxy, or force direct; routing is keyed by the request URL host.
- **Automatic host derivation**: when a provider's `hosts` is empty, the target host is derived from DSH's provider configuration (`baseURL` via `llm.listConfigurableProviders()` + `ctx.settings.describe()`); manual hosts win.
- **Skip certificate validation**: per provider, for self-signed / intranet-CA endpoints.
- **Follow system proxy**: reads the system proxy every 3 seconds, auto-enables and follows port changes; falls back to the manual address when the system proxy is off.
- **Request log**: per request, method, URL, status, duration, up/down bytes, and content previews; in-memory ring buffer (last 500), never persisted.
- **Traffic charts**: timeline / status distribution / latency distribution / channel distribution / top 10 hosts, aggregated in the frontend and refreshed every 5 seconds.
- **JSON detail**: expandable log entries with a collapsible JSON tree; full bodies loaded on demand.
- **Local relay**: `web_fetch` traffic goes through a loopback relay for observability and statistics, lifting the harness layer's SOCKS5 limitation.
- **Connectivity probe**: test the proxy path and latency from the settings page.
- **Applies on save**: the JSON config hot-reloads, no dsh restart needed.

## How it works

### Three proxy channels

- **fetch wrapper**: wraps the process-wide `globalThis.fetch`, looks up the URL host in a host → provider-route table, falls back to the global proxy, and goes direct when the global proxy is off. Restored on unload.
- **harness proxy layer**: installs the effective policy into `@deepseek-ai/dsh-http-proxy` (`installProxyFromEnvironment`), covering `web_fetch` (which bypasses global fetch) and letting child processes inherit the global policy through `HTTP(S)_PROXY`.
- **desktop session**: in Electron, `session.setProxy` covers navigation / XHR / WebSocket of the right-hand `<webview>`.

### Local relay and logging

The harness layer points `web_fetch` at a loopback relay that forwards and records traffic. The relay port is stable for the plugin's lifetime, and the policy is reinstalled within 5 seconds if the relay stops. All logs live in an in-memory ring buffer; charts aggregate them in the frontend.

### Per-provider routing

The `providers` dictionary configures `hosts`, `mode` (`default` / `proxy` / `direct`), an optional per-provider proxy, and `tlsSkipVerify` for each provider id. The route table is keyed by host and matched in O(1) at request time. When `hosts` is empty, the host is derived from DSH's provider directory and settings `baseURL` (with `defaultBaseURL` / `baseURLEnv` fallbacks).

### Configuration

The configuration lives in `$DSH_HOME/dsh-proxy.json` (default `~/.dsh/dsh-proxy.json`). A legacy `net-proxy.json` is migrated automatically on first load. Writes use a temp file + rename, and a directory watcher triggers hot reload.

## Changelog

### 0.0.2

- Dependency declarations follow the DSH plugin packaging rules: `@deepseek-ai/schemastery` moved to `dependencies` (a stateless utility), `@deepseek-ai/dsh-client-ui-primitives` gained a dev copy, and `engines.dsh` was added.
- The plugin no longer relies on the host injecting schemastery, avoiding dependency re-hoisting conflicts with other plugins.

### 0.0.1

- Merged all of dsh-net-proxy 0.8.3: HTTP/HTTPS-CONNECT/SOCKS5 transport, harness proxy-layer sync, desktop session proxy, follow-system proxy, local relay, request log, traffic charts, JSON detail, connectivity probe.
- Added per-provider routing and per-provider certificate-validation skip, keyed by host.
- Added automatic host derivation from the provider's `baseURL` when `hosts` is empty.
- Added a "Per provider" section (mode / hosts / TLS skip) inside the proxy settings tab.
- Configuration migration: legacy `net-proxy.json` becomes `dsh-proxy.json`.
