/**
 * The per-provider route table: provider id → the dispatcher its model
 * requests use. Dispatchers are shared per proxy URL, and a replaced table is
 * closed gracefully (`close()`, not `destroy()`) so a stream already running
 * on it finishes. A dispatcher is only built when a request first asks for it,
 * so a table of routes nobody has used yet costs nothing at startup.
 */
import type { Dispatcher } from 'undici'
import { undici } from './undici.ts'
import type { ProviderProxyConfig } from './config.ts'
import { parseProxyUrl, redactProxyUrl } from './proxy-url.ts'

export interface ProviderRoute {
  readonly dispatcher: Dispatcher
  /** Credential-free description for logs and status. */
  readonly label: string
  /** Provider id this route belongs to (for host-based routing). */
  readonly provider: string
  /** Skip TLS validation when proxying this provider's targets. */
  readonly skipTlsVerify: boolean
  /** Target hosts this provider's requests may hit; empty=no host routing. */
  readonly hosts: readonly string[]
}

export interface RouteTable {
  readonly routes: ReadonlyMap<string, ProviderRoute>
  close(): Promise<void>
}

export interface RouteIssue {
  provider: string
  message: string
}

/**
 * Build the dispatchers for every enabled provider entry.
 * @param providers - the `providers` section.
 * @returns the table, plus one issue per entry that could not be used (it stays on the global route).
 */
export function createRouteTable(providers: Readonly<Record<string, ProviderProxyConfig>>): { table: RouteTable; issues: RouteIssue[] } {
  const routes = new Map<string, ProviderRoute>()
  const owned = new Map<string, { create: () => Dispatcher; made?: Dispatcher }>()
  const route = (key: string, create: () => Dispatcher, label: string, provider: string, entry: ProviderProxyConfig): ProviderRoute => {
    let cell = owned.get(key)
    if (cell === undefined) owned.set(key, cell = { create })
    const shared = cell
    return {
      get dispatcher() { return shared.made ??= shared.create() },
      label,
      provider,
      skipTlsVerify: entry.tlsSkipVerify === true,
      hosts: Array.isArray(entry.hosts) ? entry.hosts.map(h => String(h).trim().toLowerCase()).filter(Boolean) : [],
    }
  }
  const issues: RouteIssue[] = []
  for (const [provider, entry] of Object.entries(providers)) {
    if (!entry.enabled) continue
    if (entry.mode === 'direct') {
      // The TLS flag is part of the key: two providers on the same proxy (or
      // direct) but with different certificate policies must not share a
      // dispatcher, or the first one's policy would silently apply to both.
      const key = entry.tlsSkipVerify === true ? 'direct|insecure' : 'direct'
      routes.set(provider, route(key, () => new (undici().Agent)({ connect: { rejectUnauthorized: entry.tlsSkipVerify === true ? false : true } }), '直连', provider, entry))
      continue
    }
    let url: URL
    try {
      url = parseProxyUrl(entry.url)
    } catch (error) {
      issues.push({ provider, message: (error as Error).message })
      continue
    }
    const key = entry.tlsSkipVerify === true ? `${url.href}|insecure` : url.href
    // ProxyAgent 连接目标时：tlsSkipVerify=true → 跳过经隧道到目标的 TLS 证书校验
    // （内网自签端点可用）。undici 8 用 requestTls 控制隧道内目标那一跳；connect
    // 是旧版/非隧道路径的同样含义，两者都带上以兼容。
    const targetTls = entry.tlsSkipVerify === true ? { rejectUnauthorized: false } : undefined
    routes.set(provider, route(key, () => new (undici().ProxyAgent)({
      uri: url.href.replace(/\/$/, ''),
      connect: targetTls,
      requestTls: targetTls,
    }), redactProxyUrl(url), provider, entry))
  }
  return {
    table: {
      routes,
      async close() {
        await Promise.allSettled([...owned.values()].map(cell => cell.made?.close()))
      },
    },
    issues,
  }
}

/**
 * Host → provider route lookup.
 * @param hosts - providers' `hosts` lists from `ProviderProxyConfig`.
 */
export function hostRouteTable(providers: Readonly<Record<string, ProviderProxyConfig>>): { hostToProvider: Map<string, string> } {
  const hostToProvider = new Map<string, string>()
  for (const [provider, entry] of Object.entries(providers)) {
    if (!entry.enabled) continue
    for (const h of Array.isArray(entry.hosts) ? entry.hosts : []) {
      const host = String(h).trim().toLowerCase()
      if (host) hostToProvider.set(host, provider)
    }
  }
  return { hostToProvider }
}
