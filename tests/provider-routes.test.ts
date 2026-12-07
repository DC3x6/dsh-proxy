import { describe, expect, it } from 'vitest'
import { createRouteTable } from '../src/provider-routes.ts'

describe('provider route table', () => {
  it('keeps dispatchers separate when one proxy URL serves different TLS policies', async () => {
    const { table } = createRouteTable({
      strict: { enabled: true, mode: 'proxy', url: 'http://127.0.0.1:7890' },
      lax: { enabled: true, mode: 'proxy', url: 'http://127.0.0.1:7890', tlsSkipVerify: true },
      strictDirect: { enabled: true, mode: 'direct', url: '' },
      laxDirect: { enabled: true, mode: 'direct', url: '', tlsSkipVerify: true },
    })
    expect(table.routes.get('strict')?.skipTlsVerify).toBe(false)
    expect(table.routes.get('lax')?.skipTlsVerify).toBe(true)
    // Sharing one dispatcher would leak the first provider's certificate policy.
    expect(table.routes.get('strict')?.dispatcher).not.toBe(table.routes.get('lax')?.dispatcher)
    expect(table.routes.get('strictDirect')?.dispatcher).not.toBe(table.routes.get('laxDirect')?.dispatcher)
    await table.close()
  })

  it('shares one dispatcher for identical proxy and TLS settings', async () => {
    const { table } = createRouteTable({
      a: { enabled: true, mode: 'proxy', url: 'http://127.0.0.1:7890' },
      b: { enabled: true, mode: 'proxy', url: 'http://127.0.0.1:7890' },
    })
    expect(table.routes.get('a')?.dispatcher).toBe(table.routes.get('b')?.dispatcher)
    await table.close()
  })

  it('skips a disabled or invalid entry without failing the others', () => {
    const { table, issues } = createRouteTable({
      off: { enabled: false, mode: 'proxy', url: 'http://127.0.0.1:7890' },
      bad: { enabled: true, mode: 'proxy', url: 'socks5://127.0.0.1:1080' },
      good: { enabled: true, mode: 'proxy', url: 'http://127.0.0.1:7890' },
    })
    expect(table.routes.has('off')).toBe(false)
    expect(table.routes.has('bad')).toBe(false)
    expect(table.routes.has('good')).toBe(true)
    expect(issues.map(issue => issue.provider)).toEqual(['bad'])
    return table.close()
  })
})