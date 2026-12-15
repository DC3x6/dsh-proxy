# dsh-proxy

A network proxy plugin for DeepSeek Harness (`dsh`): route the agent's own network requests (`web_search` / `web_fetch` / external APIs / model calls) through a configured proxy, with global and model-proxy routing, request logging, and traffic charts.

## Features

- **Global proxy**: HTTP proxy (also covers HTTPS targets via CONNECT) / SOCKS5; wraps the agent process's global `fetch`, and installs the same policy into the harness proxy layer (the channel `web_fetch` actually uses) and the desktop `<webview>` session.
- **Model proxy (per provider)**: each LLM provider can follow the global route, use its own proxy, or force direct; routing is keyed by the request URL host. A matching model-proxy override takes precedence over the global proxy (which is the fallback).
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

- **fetch wrapper**: wraps the process-wide `globalThis.fetch`, looks up the URL host in a host → model-proxy table; a matching provider route wins (its own proxy, or direct), otherwise it falls back to the global proxy, and goes direct when no global proxy is set. Restored on unload.
- **harness proxy layer**: installs the effective policy into `@deepseek-ai/dsh-http-proxy` (`installProxyFromEnvironment`), covering `web_fetch` (which bypasses global fetch) and letting child processes inherit the global policy through `HTTP(S)_PROXY`.
- **desktop session**: in Electron, `session.setProxy` covers navigation / XHR / WebSocket of the right-hand `<webview>`.

### Local relay and logging

The harness layer points `web_fetch` at a loopback relay that forwards and records traffic. The relay port is stable for the plugin's lifetime, and the policy is reinstalled within 5 seconds if the relay stops. All logs live in an in-memory ring buffer; charts aggregate them in the frontend.

### Model proxy routing

The `providers` dictionary configures `hosts`, `mode` (`default` / `proxy` / `direct`), an optional provider-specific proxy, and `tlsSkipVerify` for each provider id. The route table is keyed by host and matched in O(1) at request time, and **takes precedence over the global proxy** for matching hosts (`direct` bypasses the global proxy entirely). When `hosts` is empty, the host is derived from DSH's provider directory and settings `baseURL` (with `defaultBaseURL` / `baseURLEnv` fallbacks); if no host can be derived, that provider falls back to the global proxy.

### Configuration

The configuration lives in `$DSH_HOME/dsh-proxy.json` (default `~/.dsh/dsh-proxy.json`). A legacy `net-proxy.json` is migrated automatically on first load. Writes use a temp file + rename, a directory watcher triggers hot reload, and the file is written with `0600` permissions.

### Settings UI

Settings → **Network proxy** has two cards (Global proxy / Model proxy) with custom dropdowns, a searchable picker listing the registered providers, a shared accent-colour picker, a network icon on the Settings nav row, and Save / Discard with an unsaved-changes hint. The request log, traffic charts, connectivity probe and relay diagnostics are kept as extra tabs.

## Changelog

### 0.0.5

- Widen the DSH compatibility range to include DSH 0.3.0-rc.2 (verified against 0.3.0-rc.2; no code changes required).

### 0.0.4

- Maintenance release: repository metadata cleanup; no functional changes.

### 0.0.3

- Packaging fixes: `exports` now exports `./locale/*.json` and `files` includes `locale`, so the localized plugin titles/descriptions (`Proxy` / `网络代理`) actually load in Plugin Manager; previously they silently fell back to the package name.
- CI/publish workflows no longer call nonexistent `typecheck`/`build` scripts or check a `client/` directory; they run `lint` + `test` only, matching the hand-written JavaScript layout.
- Client settings UI no longer `require`s `@deepseek-ai/dsh-client-ui-primitives`; the two controls are self-drawn from theme tokens, avoiding a fragile dependency on host client packages. Styles are registered through `ctx.effect` and removed on unload.
- Removed the unused `Config`/`ProxySchema` declaration (the plugin's real configuration is `$DSH_HOME/dsh-proxy.json`), and dropped the now-unneeded `@deepseek-ai/schemastery` / primitives dependencies.
- Bounded `engines.dsh` / `dsh.compatibility.dsh` to `<0.3.0-0`, registered `0.2.2-rc.5` as compatible, and added an ESLint flat config so `npm run lint` works.
- The JSON config file is written with `0600` permissions (owner-only) to reduce proxy-credential exposure.
- Settings UI rebuilt on the 0.0.1 design: card layout, custom dropdowns, provider suggestions picker for registered providers, shared accent-colour picker, a network icon on the Settings nav row, Save/Discard with unsaved state; the request log, traffic charts, connectivity probe and relay views are kept as extra tabs. Styles are component-local, and keyboard/ARIA covers tabs, the log modal (focus trap + Esc), log rows and the JSON tree.
- Settings copy: the provider section is now labelled **Model proxy** and states it takes precedence over the global proxy; example placeholders use `example.com` / `my-provider` instead of real hosts. The protocol menu reads `HTTP` / `SOCKS5` (HTTP covers HTTPS targets via CONNECT).

### 0.0.2

- Dependency declarations follow the DSH plugin packaging rules: `@deepseek-ai/schemastery` moved to `dependencies` (a stateless utility), `@deepseek-ai/dsh-client-ui-primitives` gained a dev copy, and `engines.dsh` was added.
- The plugin no longer relies on the host injecting schemastery, avoiding dependency re-hoisting conflicts with other plugins.

### 0.0.1

- Merged all of dsh-net-proxy 0.8.3: HTTP/HTTPS-CONNECT/SOCKS5 transport, harness proxy-layer sync, desktop session proxy, follow-system proxy, local relay, request log, traffic charts, JSON detail, connectivity probe.
- Added per-provider routing and per-provider certificate-validation skip, keyed by host.
- Added automatic host derivation from the provider's `baseURL` when `hosts` is empty.
- Added a "Per provider" section (mode / hosts / TLS skip) inside the proxy settings tab.
- Configuration migration: legacy `net-proxy.json` becomes `dsh-proxy.json`.
