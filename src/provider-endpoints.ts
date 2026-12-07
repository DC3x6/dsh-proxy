/**
 * Derive a provider route's target hosts from the Harness' own configuration,
 * so a per-provider proxy does not need a hand-written `hosts` list.
 *
 * The Harness exposes the mapping in two official places:
 *
 *   - `ctx.llm.listConfigurableProviders()` — the configurable-provider
 *     directory. Each entry names the settings namespace and the path inside
 *     it that holds the route's profile, plus `defaultBaseURL` / `baseURLEnv`
 *     for routes whose endpoint the adapter knows.
 *   - `ctx.settings.describe()` — the resolved value of every configurable
 *     entry's section (schema defaults → composition base → user layer).
 *
 * For a route whose profile stores `baseURL` (the common case for gateways
 * such as `un`), walking the second with the first yields the endpoint, and
 * its hostname is the routing key. Manual `hosts` in the plugin's own config
 * still win when present.
 */
import type { ProviderProxyConfig } from './config.ts'

/** The subset of `llm.listConfigurableProviders()` entries used here. */
export interface ConfigurableProviderView {
  /** Provider route key a model request selects. */
  provider: string
  /** Settings namespace whose section configures this provider. */
  settingsNs: string
  /** Path from the section root to this provider's profile; empty = whole section. */
  settingsPath: readonly string[]
  /** Endpoint the adapter uses when the profile sets no `baseURL`. */
  defaultBaseURL?: string
  /** Environment variables used to construct the endpoint. */
  baseURLEnv?: readonly string[]
}

/** The subset of `ctx.settings.describe()` descriptors used here. */
export interface SettingsView {
  /** Profile entry id (namespace). */
  ns: string
  /** Resolved, unredacted value of the entry's section. */
  value: unknown
}

function getPath(value: unknown, path: readonly string[]): unknown {
  let node: unknown = value
  for (const key of path) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[key]
  }
  return node
}

/** Lowercased hostname of one absolute URL; undefined for anything unusable. */
export function hostOf(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length === 0) return undefined
  try {
    const host = new URL(value).hostname
    return host.length > 0 ? host.toLowerCase() : undefined
  } catch {
    return undefined
  }
}

/**
 * Resolve the target hosts of one provider route, in order:
 * 1. the `baseURL` stored in its profile (settings namespace at `settingsPath`);
 * 2. the adapter's `defaultBaseURL`;
 * 3. the first environment variable named by `baseURLEnv` that parses.
 */
export function providerHosts(
  entry: ConfigurableProviderView,
  settings: readonly SettingsView[],
  env: Readonly<Record<string, string | undefined>> = process.env,
): string[] {
  const profile = getPath(settings.find(view => view.ns === entry.settingsNs)?.value, entry.settingsPath)
  const baseURL = typeof profile === 'object' && profile !== null
    ? (profile as Record<string, unknown>).baseURL
    : undefined
  const hosts = new Set<string>()
  for (const candidate of [baseURL, entry.defaultBaseURL, ...(entry.baseURLEnv ?? []).map(name => env[name])]) {
    const host = hostOf(candidate)
    if (host !== undefined) hosts.add(host)
  }
  return [...hosts]
}

/**
 * Merge manual hosts with hosts derived from each provider's own config.
 * A non-empty manual `hosts` list is the user's explicit choice and wins;
 * an empty one falls back to derivation.
 */
export function withDerivedHosts(
  providers: Readonly<Record<string, ProviderProxyConfig>>,
  directory: readonly ConfigurableProviderView[],
  settings: readonly SettingsView[],
  env: Readonly<Record<string, string | undefined>> = process.env,
): { providers: Record<string, ProviderProxyConfig>; derived: Record<string, string[]> } {
  const byId = new Map(directory.map(entry => [entry.provider, entry]))
  const result: Record<string, ProviderProxyConfig> = {}
  const derived: Record<string, string[]> = {}
  for (const [id, entry] of Object.entries(providers)) {
    const manual = Array.isArray(entry.hosts) ? entry.hosts : []
    if (manual.length > 0 || !byId.has(id)) {
      result[id] = entry
      continue
    }
    const hosts = providerHosts(byId.get(id)!, settings, env)
    if (hosts.length === 0) {
      result[id] = entry
      continue
    }
    derived[id] = hosts
    result[id] = { ...entry, hosts }
  }
  return { providers: result, derived }
}