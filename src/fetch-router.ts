/**
 * Transport selection, host-first with a request-scoped fallback.
 *
 * The original design only routed fetches issued inside an `llm/stream`
 * AsyncLocalStorage scope. On the desktop host, model requests are issued by
 * the adapters directly (pi-ai/OpenAI SDK) and do not share that scope, so
 * they fell through to direct. This router decides per request, in order:
 *
 *   - if the URL host matches a configured provider's `hosts` list → that
 *     provider's dispatcher (proxy or direct), with its TLS knob;
 *   - else if the request runs inside a `llm/stream` scope → that scope's
 *     dispatcher (backward compatible with provider entries that only set
 *     `mode`/`url` and no `hosts`);
 *   - else → the plugin's global dispatcher if installed, else the original
 *     global fetch untouched.
 *
 * Outside the plugin's own global layer, the wrapper keeps the original
 * fetch for non-matching hosts — the plugin must not drag every request
 * through a proxy it was not asked to cover.
 *
 * The wrapper is process-wide and reference-counted, so a plugin reload or
 * a second instance never stacks wrappers or removes one still in use.
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import type { Dispatcher } from 'undici'
import { undici } from './undici.ts'

const STATE_KEY = Symbol.for('dsh-proxy.fetch-router.v2')

interface Scope {
  readonly dispatcher: Dispatcher
}

interface RouteDecision {
  /** Provider route to use (dispatcher + TLS knob); undefined = no provider route. */
  provider?: {
    dispatcher: Dispatcher
    skipTlsVerify: boolean
  }
  /** Global dispatcher to use; undefined = no global layer installed. */
  globalDispatcher?: Dispatcher
}

interface RouterState {
  owners: number
  readonly storage: AsyncLocalStorage<Scope>
  readonly original: typeof fetch
  readonly routed: typeof fetch
  readonly descriptor: PropertyDescriptor | undefined
  /** Live routing context: assigned by the plugin on config changes. */
  current: RouteDecision
  /** host (lowercase) → provider route decision. Built from providers.hosts. */
  hostRoutes: Map<string, NonNullable<RouteDecision['provider']>>
}

type GlobalWithRouter = typeof globalThis & { [STATE_KEY]?: RouterState }

export interface FetchRouter {
  /** Run `callback` with every `fetch` it issues sent through `dispatcher`. */
  run<T>(dispatcher: Dispatcher, callback: () => T): T
  /**
   * Wrap a lazily produced stream so that producing it and every `next()`
   * step run inside the dispatcher's scope.
   */
  wrap<T>(dispatcher: Dispatcher, factory: () => AsyncIterable<T>): AsyncIterable<T>
  /** Live routing context used by the wrapper. */
  setRouting(
    providers: Readonly<Record<string, {
      enabled: boolean
      mode: 'proxy' | 'direct' | 'system'
      url: string
      hosts?: readonly string[]
      tlsSkipVerify?: boolean
    }>>,
    globalDispatcher: Dispatcher | undefined,
    routes: ReadonlyMap<string, { dispatcher: Dispatcher; skipTlsVerify: boolean; hosts: readonly string[]; provider: string }>,
  ): void
  /** Drop this owner's hold; the last owner restores the original `fetch`. */
  release(): void
}

function acquireState(): RouterState {
  const host = globalThis as GlobalWithRouter
  const existing = host[STATE_KEY]
  if (existing !== undefined) {
    existing.owners += 1
    return existing
  }
  if (typeof globalThis.fetch !== 'function') {
    throw new Error('@copylee/dsh-proxy: 当前 Node 运行时没有全局 fetch')
  }
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'fetch')
  const original = globalThis.fetch
  const storage = new AsyncLocalStorage<Scope>()
  const hostRoutes = new Map<string, NonNullable<RouteDecision['provider']>>()
  const routed = function fetch(input: Parameters<typeof globalThis.fetch>[0], init?: RequestInit): Promise<Response> {
    const state = host[STATE_KEY]
    if (state === undefined) return original.call(globalThis, input, init)
    // 1) Host-based provider route (the actual interception path for adapters).
    let urlStr: string | URL | null = null
    if (typeof input === 'string') urlStr = input
    else if (input instanceof URL) urlStr = input
    else if (input && typeof input === 'object' && 'url' in input && typeof (input as { url?: unknown }).url === 'string') urlStr = (input as { url: string }).url
    if (urlStr !== null) {
      let hostname = ''
      try { hostname = new URL(String(urlStr)).hostname.toLowerCase() } catch { /* keep hostname '' and fall through */ }
      if (hostname !== '') {
        const provider = state.hostRoutes.get(hostname)
        if (provider !== undefined) return routedFetch(input, init, provider.dispatcher)
      }
    }
    // 2) Request-scoped route (llm/stream; provider entries without hosts).
    const scope = state.storage.getStore()
    if (scope !== undefined) return routedFetch(input, init, scope.dispatcher)
    // 3) Global layer (installed by this plugin via dsh-http-proxy / undici).
    if (state.current?.globalDispatcher !== undefined) {
      return routedFetch(input, init, state.current.globalDispatcher)
    }
    return original.call(globalThis, input, init)
  } as typeof fetch
  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    enumerable: descriptor?.enumerable ?? true,
    writable: true,
    value: routed,
  })
  const state: RouterState = {
    owners: 1,
    storage,
    original,
    routed,
    descriptor,
    current: { globalDispatcher: undefined },
    hostRoutes,
  }
  Object.defineProperty(globalThis, STATE_KEY, { configurable: true, value: state })
  return state
}

/**
 * Issue one request through `dispatcher`. A global `Request` is unpacked
 * because undici's own `fetch` only recognizes its own Request class.
 */
async function routedFetch(
  input: Parameters<typeof fetch>[0],
  init: RequestInit | undefined,
  dispatcher: Dispatcher,
): Promise<Response> {
  let url: string | URL
  let merged: RequestInit
  if (typeof Request !== 'undefined' && input instanceof Request) {
    url = input.url
    merged = {
      method: input.method,
      headers: input.headers,
      signal: input.signal,
      redirect: input.redirect,
      ...input.body === null ? {} : { body: input.body, duplex: 'half' },
      ...init,
    } as RequestInit
  } else {
    url = input as string | URL
    merged = { ...init }
  }
  const { fetch: undiciFetch } = undici()
  return await undiciFetch(url, { ...merged, dispatcher } as Parameters<typeof undiciFetch>[1]) as unknown as Response
}

function scopedIterable<T>(storage: AsyncLocalStorage<Scope>, scope: Scope, factory: () => AsyncIterable<T>): AsyncIterable<T> {
  return {
    [Symbol.asyncIterator](): AsyncIterator<T> {
      let iterator: AsyncIterator<T> | undefined
      const target = (): AsyncIterator<T> => {
        iterator ??= factory()[Symbol.asyncIterator]()
        return iterator
      }
      return {
        next: (...args: [] | [unknown]) => storage.run(scope, () => target().next(...args)),
        return: (value?: unknown) => storage.run(scope, async () => {
          if (iterator?.return === undefined) return { done: true as const, value: value as T }
          return await iterator.return(value)
        }),
        throw: (error?: unknown) => storage.run(scope, async () => {
          if (iterator?.throw === undefined) throw error
          return await iterator.throw(error)
        }),
      }
    },
  }
}

/** Take a hold on the process-wide fetch router. */
export function acquireFetchRouter(): FetchRouter {
  const state = acquireState()
  let released = false
  return {
    run: (dispatcher, callback) => state.storage.run({ dispatcher }, callback),
    wrap: (dispatcher, factory) => scopedIterable(state.storage, { dispatcher }, factory),
    setRouting(providers, globalDispatcher, routes) {
      const hostRoutes = new Map<string, NonNullable<RouteDecision['provider']>>()
      for (const [id, entry] of Object.entries(providers)) {
        if (!entry.enabled) continue
        const route = routes.get(id)
        if (!route) continue
        for (const h of Array.isArray(entry.hosts) ? entry.hosts : []) {
          const host = String(h).trim().toLowerCase()
          if (host) hostRoutes.set(host, { dispatcher: route.dispatcher, skipTlsVerify: entry.tlsSkipVerify === true })
        }
      }
      state.hostRoutes.clear()
      for (const [h, v] of hostRoutes) state.hostRoutes.set(h, v)
      state.current = { globalDispatcher }
    },
    release() {
      if (released) return
      released = true
      state.owners -= 1
      if (state.owners > 0) return
      const host = globalThis as GlobalWithRouter
      if (globalThis.fetch === state.routed) {
        if (state.descriptor === undefined) Reflect.deleteProperty(globalThis, 'fetch')
        else Object.defineProperty(globalThis, 'fetch', state.descriptor)
      }
      if (host[STATE_KEY] === state) Reflect.deleteProperty(host, STATE_KEY)
      state.storage.disable()
    },
  }
}