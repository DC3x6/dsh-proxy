import { createServer, type Server } from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { acquireFetchRouter } from '../src/fetch-router.ts'
import { createRouteTable } from '../src/provider-routes.ts'
// Hand the test a real dispatcher for both routes.
import { Agent } from 'undici'

describe('fetch router (host-based routing)', () => {
  let server: Server
  let base: string
  let hits: string[]

  beforeAll(async () => {
    hits = []
    server = createServer((req, res) => {
      hits.push(req.url ?? '')
      res.writeHead(200, { 'content-type': 'text/plain' })
      res.end('ok')
    })
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    const address = server.address()
    if (address === null || typeof address === 'string') throw new Error('no port')
    base = `http://127.0.0.1:${address.port}`
  })

  afterAll(async () => {
    await new Promise<void>(resolve => server.close(() => resolve()))
  })

  it('routes a fetch whose URL host is listed in a provider hosts, even outside llm/stream scope', async () => {
    const router = acquireFetchRouter()
    try {
      const agent = new Agent({ connect: { rejectUnauthorized: false } })
      router.setRouting(
        { t: { enabled: true, mode: 'proxy', url: '', hosts: ['127.0.0.1'] } },
        undefined,
        new Map([['t', { dispatcher: agent, skipTlsVerify: false, hosts: ['127.0.0.1'], provider: 't' }]]),
      )
      const res = await fetch(`${base}/via-host`)
      expect(res.status).toBe(200)
      expect(await res.text()).toBe('ok')
      expect(hits).toContain('/via-host')
      router.setRouting({}, undefined, new Map())
      await agent.close()
    } finally {
      router.release()
    }
  })

  it('still routes inside an llm/stream scope (provider entries without hosts)', async () => {
    const router = acquireFetchRouter()
    try {
      const agent = new Agent()
      const res = await router.run(agent, () => fetch(`${base}/via-scope`))
      expect(res.status).toBe(200)
      expect(hits).toContain('/via-scope')
      await agent.close()
    } finally {
      router.release()
    }
  })

  it('builds the provider route table with hosts + tls knob on the dispatcher', () => {
    const { table, issues } = createRouteTable({
      demo: { enabled: true, mode: 'proxy', url: 'http://127.0.0.1:7890', hosts: ['api.example.com'], tlsSkipVerify: true },
    })
    expect(issues).toEqual([])
    const route = table.routes.get('demo')
    expect(route?.skipTlsVerify).toBe(true)
    expect(route?.hosts).toEqual(['api.example.com'])
    expect(route?.label).toMatch(/127\.0\.0\.1/)
    return table.close()
  })
})