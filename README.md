# dsh-proxy

A network proxy plugin for DeepSeek Harness (`dsh`): global proxy, per-provider proxy, and automatic host-based routing.

## Features

- **Global proxy**: turn it on under Settings → Network proxy, and model requests, web search, web fetch, HTTP MCP, and commands the agent runs all go through it.
- **Per-provider proxy**: each LLM provider can independently follow the global route, use its own proxy, force direct, or use the system proxy. The provider setting takes precedence.
- **Automatic host derivation**: per-provider routing does not need a hand-written host list; the plugin reads the provider's `baseURL` from dsh's own configuration and derives the target host.
- **Skip certificate validation**: per provider, for self-signed or intranet-CA endpoints.
- **System proxy detection**: the global layer or an individual provider can auto-detect the system proxy; Windows reads the current-user Internet settings, macOS reads scutil, Linux reads environment variables. It refreshes every 30 seconds and can be re-detected on demand.
- **Applies on save**: configuration is volatile, so a save reaches the next request without restarting dsh.

## How it works

### Global layer

- Installs through dsh's own `@deepseek-ai/dsh-http-proxy`, the same logic the launcher uses for `HTTP(S)_PROXY`. Loopback bypass, `NO_PROXY` matching, `web_fetch` routing, and the proxy environment of spawned tools therefore match upstream behavior.
- Falls back to undici's `EnvHttpProxyAgent` when that package is absent.
- Installs and removals are serialized in LIFO order; turning the global proxy off restores the launch-time proxy policy.

### Provider layer

- Wraps the process-wide `fetch` (reference-counted, restored on unload). Each request looks up the URL host in a host → provider-route table; a hit uses that provider's undici `ProxyAgent` (or a direct `Agent`).
- Keeps the `llm/stream` AsyncLocalStorage-scoped route as a fallback for providers whose `baseURL` cannot be derived.
- A request that matches no provider route falls back to the global dispatcher, then to the original `fetch`.
- The `discoverModels` call behind "Fetch available models" also uses the provider's dispatcher.

### Host derivation

- `llm.listConfigurableProviders()` provides each provider's settings namespace and path (`settingsNs` / `settingsPath`), plus `defaultBaseURL` and `baseURLEnv`.
- `ctx.settings.describe()` reads the resolved configuration of that namespace, takes the profile's `baseURL`, and parses its hostname.
- Precedence: explicit `hosts` (optional, hidden by default) > profile `baseURL` > `defaultBaseURL` > `baseURLEnv` environment variables.
- Listens to `settings/document-updated` and `llm/adapters-updated` and re-derives after configuration changes.

### Certificate validation skip

- When proxying, undici 8's `ProxyAgent` disables certificate validation for the tunneled target hop with `requestTls.rejectUnauthorized = false`; `connect` carries the same option for older or non-tunnel paths.
- Direct mode uses `Agent`'s `connect.rejectUnauthorized = false`.
- The dispatcher cache key includes the TLS policy, so providers sharing one proxy URL with different certificate policies do not affect each other.

### Configuration and lifecycle

- Configuration is declared with schemastery; `global` and `providers` are volatile fields, read and written by the settings page through `remote.settings`.
- Listeners, route tables, timers, and the global layer are all managed through `ctx.effect`; teardown unwinds them in order, and a replaced route table is closed after a 10-minute grace period so streams already running on it can finish.

## Changelog

### 0.0.1

- Initial release: global proxy, per-provider proxy, system proxy detection, applies on save.
- Per-provider routing is host-based instead of depending on the `llm/stream` scope, so requests issued directly by adapters or subprocesses are covered too.
- Target hosts are derived automatically from the provider's `baseURL`; `hosts` remains an optional override.
- Per-provider certificate validation skip.
- Unit tests for routing, host derivation, and TLS policy.
