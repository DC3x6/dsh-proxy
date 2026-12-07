import { describe, expect, it } from 'vitest'
import { hostOf, providerHosts, withDerivedHosts, type ConfigurableProviderView } from '../src/provider-endpoints.ts'

const dictEntry: ConfigurableProviderView = {
  provider: 'demo',
  settingsNs: 'llm-pi-ai',
  settingsPath: ['providers', 'demo'],
}

describe('provider endpoint derivation', () => {
  it('reads the profile baseURL through the settings namespace and path', () => {
    const settings = [{
      ns: 'llm-pi-ai',
      value: { providers: { demo: { api: 'openai-completions', baseURL: 'https://api.example.com/v1', models: ['glm-5.3'] } } },
    }]
    expect(providerHosts(dictEntry, settings)).toEqual(['api.example.com'])
  })

  it('falls back to defaultBaseURL when the profile sets none', () => {
    const entry: ConfigurableProviderView = {
      provider: 'anthropic', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'anthropic'],
      defaultBaseURL: 'https://api.anthropic.com',
    }
    const settings = [{ ns: 'llm-pi-ai', value: { providers: { anthropic: {} } } }]
    expect(providerHosts(entry, settings)).toEqual(['api.anthropic.com'])
  })

  it('falls back to baseURLEnv variables', () => {
    const entry: ConfigurableProviderView = {
      provider: 'x', settingsNs: 'llm-pi-ai', settingsPath: [], baseURLEnv: ['MY_BASE_URL'],
    }
    expect(providerHosts(entry, [], { MY_BASE_URL: 'https://gateway.example/v1' })).toEqual(['gateway.example'])
  })

  it('reads a provider row whose whole section is the profile', () => {
    const entry: ConfigurableProviderView = {
      provider: 'my-row', settingsNs: 'llm-pi-ai-provider-my-row', settingsPath: [],
    }
    const settings = [{ ns: 'llm-pi-ai-provider-my-row', value: { api: 'openai-completions', baseURL: 'https://row.example/v1' } }]
    expect(providerHosts(entry, settings)).toEqual(['row.example'])
  })

  it('ignores unusable URLs and missing sections', () => {
    expect(hostOf('not a url')).toBeUndefined()
    expect(hostOf(undefined)).toBeUndefined()
    expect(providerHosts(dictEntry, [])).toEqual([])
    const broken = [{ ns: 'llm-pi-ai', value: { providers: { demo: { baseURL: '::::' } } } }]
    expect(providerHosts(dictEntry, broken)).toEqual([])
  })

  it('keeps manual hosts as the explicit override and derives only for empty entries', () => {
    const providers = {
      demo: { enabled: true, mode: 'proxy' as const, url: 'http://127.0.0.1:7890' },
      manual: { enabled: true, mode: 'proxy' as const, url: 'http://127.0.0.1:7890', hosts: ['explicit.example'] },
      unknown: { enabled: true, mode: 'direct' as const, url: '' },
    }
    const settings = [{
      ns: 'llm-pi-ai',
      value: { providers: { demo: { baseURL: 'https://api.example.com/v1' }, manual: { baseURL: 'https://manual.example/v1' } } },
    }]
    const directory: ConfigurableProviderView[] = [
      dictEntry,
      { provider: 'manual', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'manual'] },
    ]
    const { providers: effective, derived } = withDerivedHosts(providers, directory, settings, {})
    expect(derived).toEqual({ demo: ['api.example.com'] })
    expect(effective.demo?.hosts).toEqual(['api.example.com'])
    expect(effective.manual?.hosts).toEqual(['explicit.example'])
    expect(effective.unknown).toEqual(providers.unknown)
  })
})