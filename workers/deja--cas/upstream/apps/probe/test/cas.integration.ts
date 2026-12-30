// Selected CAS fixtures from apps/probe/test/probe.test.ts at the pinned Status revision.
// Configuration assertions use the disabled-state projection in test-fixtures/.

import { afterEach, test } from 'node:test'

import assert from 'node:assert/strict'

import { DatabaseSync } from 'node:sqlite'

import { readFileSync } from 'node:fs'

import { createHash } from 'node:crypto'

import worker, { runChecks } from '../src/index.ts'

const originalFetch = globalThis.fetch

afterEach(() => { globalThis.fetch = originalFetch })

function fixture(count = 1, withAutomation = true) {
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0001_board.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0002_checks.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0003_endpoint_registry.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0006_advanced_http.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0005_gatus_sources.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0009_monitor_auth.sql', import.meta.url), 'utf8'))
  if (withAutomation) for (const file of ['0009_channels.sql','0009_actions.sql','0010_monitor_alert_links.sql','0010_notification_transition_state.sql','0011_email_channels.sql','0012_notification_delivery_state.sql','0013_notification_unlink_cancel.sql','0015_monitor_dependencies.sql','0016_dependency_observations.sql', '0017_monitor_action_links.sql','0018_delivery_history.sql']) sqlite.exec(readFileSync(new URL(`../../worker/migrations/${file}`, import.meta.url), 'utf8'))
  const now = 1_800_000_000_000
  const endpoints = []
  for (let i = 0; i < count; i++) {
    sqlite.prepare('INSERT INTO components(id,name,updated_at) VALUES (?,?,?)').run(`component-${i}`, `Component ${i}`, now)
    sqlite.prepare('INSERT INTO http_checks(id,component_id,endpoint_id,enabled,interval_minutes,expected_status) VALUES (?,?,?,1,1,200)').run(`check-${i}`, `component-${i}`, `endpoint-${i}`)
    endpoints.push({ id: `endpoint-${i}`, name: `Endpoint ${i}`, url: `https://example.com/${i}` })
  }
  function sync(endpoints: { id: string; url: string; binding?: string; serviceId?: string; revision?: string }[]) {
    for (const endpoint of endpoints) {
      const fingerprint = createHash('sha256').update(JSON.stringify([endpoint.url, endpoint.binding ?? null, endpoint.serviceId ?? null, endpoint.revision ?? null])).digest('hex')
      sqlite.prepare('INSERT INTO endpoint_registry(endpoint_id,fingerprint) VALUES (?,?) ON CONFLICT(endpoint_id) DO UPDATE SET fingerprint=excluded.fingerprint').run(endpoint.id, fingerprint)
    }
  }
  sync(endpoints)
  function prepare(sql: string) {
    let params: (string | number | null)[] = []
    return {
      bind(...values: (string | number | null)[]) { params = values; return this },
      async all() { return { results: sqlite.prepare(sql).all(...params) } },
      async first() { return sqlite.prepare(sql).get(...params) ?? null },
      runSync() { return sqlite.prepare(sql).run(...params) },
      async run() { const result = this.runSync(); return { meta: { changes: Number(result.changes) } } },
    }
  }
  const db = {
    prepare,
    async batch(statements: ReturnType<typeof prepare>[]) {
      sqlite.exec('BEGIN')
      try {
        const results = []
        for (const statement of statements) {
          const result = statement.runSync()
          results.push({ meta: { changes: Number(result.changes) } })
        }
        sqlite.exec('COMMIT')
        return results
      } catch (error) { sqlite.exec('ROLLBACK'); throw error }
    },
  }
  return { sqlite, now, sync, env: { DB: db, ENDPOINTS: JSON.stringify(endpoints) } }
}

async function savedAuthFixture() {
  const { sqlite, now, env } = fixture()
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0008_vault.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0015_monitor_request.sql', import.meta.url), 'utf8'))
  sqlite.exec(readFileSync(new URL('../../worker/migrations/0018_monitor_auth_providers.sql', import.meta.url), 'utf8'))
  const keyHex = 'ab'.repeat(32)
  const { vaultKeyReady } = await import('../../worker/src/vault.ts')
  const { endpointFingerprint } = await import('../../worker/src/endpoint-config.ts')
  const casWorker = (await import('../src/cas-worker.ts')).default
  assert.equal(await vaultKeyReady(env.DB as never, keyHex), true)
  sqlite.prepare('INSERT INTO vaults(id,name,created_at,updated_at) VALUES (1,?,?,?)').run('fixture', now, now)
  const key = await crypto.subtle.importKey('raw', new Uint8Array(32).fill(0xab), 'AES-GCM', false, ['encrypt'])
  const nonce = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt({ name:'AES-GCM', iv:nonce, additionalData:new TextEncoder().encode('status-vault-v1:1:2:userpass') }, key, new TextEncoder().encode(JSON.stringify({ username: 'fixture-user', password: 'fixture-secret' })))
  const b64 = (value: Uint8Array) => btoa(Array.from(value, byte => String.fromCharCode(byte)).join(''))
  sqlite.prepare("INSERT INTO vault_secrets(id,vault_id,name,type,ciphertext,nonce,created_at,updated_at) VALUES (2,1,'fixture','userpass',?,?,?,?)").run(b64(new Uint8Array(ciphertext)), b64(nonce), now, now)
  const endpoint = { id: 'endpoint-0', name: 'Fixture', url: 'https://target.example/health', authProviders: { oauth2: { id: 'oauth', name: 'OAuth', url: 'https://auth.example/token' }, cas: { id: 'cas', name: 'CAS', url: 'https://auth.example/v1/tickets' } } }
  sqlite.prepare('UPDATE endpoint_registry SET fingerprint=? WHERE endpoint_id=?').run(await endpointFingerprint(endpoint), endpoint.id)
  const referencedEndpoint = { ...endpoint, authProviders: { ...endpoint.authProviders, oauth2: { providerRef: 'oauth' } } }
  const runtime = { ...env, ENDPOINTS: JSON.stringify([referencedEndpoint]), OAUTH2_PROVIDERS: JSON.stringify([endpoint.authProviders.oauth2]), VAULT_ENCRYPTION_KEY: keyHex, MONITOR_AUTH_READY: 'true', MONITOR_OAUTH2_READY: 'true', MONITOR_CAS_READY: 'true' }
  const connected = { ...runtime, CAS_PROBE: { fetch: (request: Request) => casWorker.fetch(request, runtime as never) } }
  return { sqlite, now, nonce, b64, endpoint, runtime, casWorker, connected }
}

test('saved OAuth2 and CAS checks share manual and scheduled execution and redact credentials', async () => {
  const { sqlite, now, nonce, b64, endpoint, runtime, casWorker, connected } = await savedAuthFixture()
  let calls: string[] = []
  const spans: { name: string; attributes: Record<string, unknown> }[] = []
  const tracing = { enterSpan: async (name: string, work: (span: unknown) => Promise<unknown>) => {
    const attributes: Record<string, unknown> = {}
    spans.push({ name, attributes })
    return work({ setAttribute: (key: string, value: unknown) => { attributes[key] = value }, setAttributes: (values: Record<string, unknown>) => { Object.assign(attributes, values) } })
  } }
  globalThis.fetch = async (url, init) => {
    const target = String(url)
    calls.push(target)
    if (target === 'https://auth.example/token') {
      assert.match(String(init?.body), /grant_type=client_credentials/)
      return Response.json({ access_token: 'fixture-token' })
    }
    if (target === 'https://auth.example/v1/tickets') return new Response(null, { status: 201, headers: { location: 'https://auth.example/v1/tickets/TGT-fixture' } })
    if (target === 'https://auth.example/v1/tickets/TGT-fixture') return new Response('ST-fixture')
    if (target.includes('ticket=ST-fixture')) return new Response(null, { status: 302, headers: { location: endpoint.url, 'set-cookie': 'session=fixture-cookie; Secure; Path=/' } })
    if (new Headers(init?.headers).has('authorization')) assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer fixture-token')
    else assert.equal(new Headers(init?.headers).get('cookie'), 'session=fixture-cookie')
    return new Response('healthy', { status: 200 })
  }
  for (const type of ['oauth2', 'cas'] as const) {
    const auth = type === 'oauth2' ? { type, oauth2: { providerId: 'oauth', vault: { vaultId: 1, secretId: 2 } } } : { type, cas: { providerId: 'cas', vault: { vaultId: 1, secretId: 2 } } }
    sqlite.prepare('UPDATE http_checks SET advanced_config=?,last_scheduled_at=NULL WHERE id=?').run(JSON.stringify({ auth, timeoutMs: 5000, attempts: 1 }), 'check-0')
    const checkVersion = Number(sqlite.prepare('SELECT config_version FROM http_checks WHERE id=?').get('check-0')?.config_version)
    const response = await worker.fetch(new Request('https://probe.internal/test', { method:'POST', body:JSON.stringify({ checkId:'check-0', checkVersion }) }), connected as never, { tracing } as never)
    const result = await response.text()
    assert.match(result, /HTTP check passed/)
    assert.doesNotMatch(result, /fixture-secret|fixture-token|fixture-cookie|ST-fixture/)
    await runChecks(now, connected as never, tracing as never)
    const checkSpans = spans.filter(span => span.name === 'monitor.check')
    assert.deepEqual(checkSpans.map(span => span.attributes['monitor.execution']), ['manual', 'scheduled'])
    assert.ok(checkSpans.every(span => span.attributes['monitor.check_id'] === 'check-0' && span.attributes['monitor.revision'] === checkVersion && span.attributes['monitor.outcome'] === 'up'))
    if (type === 'cas') assert.deepEqual(spans.filter(span => span.name === 'monitor.cas').map(span => span.attributes),
      [{ 'monitor.cas.outcome': 'returned' }, { 'monitor.cas.outcome': 'returned' }])
    assert.doesNotMatch(JSON.stringify(spans), /fixture-secret|fixture-token|fixture-cookie|ST-fixture/)
    spans.length = 0
    assert.equal(sqlite.prepare('SELECT last_status FROM http_checks WHERE id=?').get('check-0')?.last_status, 'up')
    assert.equal(calls.filter(value => value === endpoint.url).length, 2)
    calls = []
  }
  sqlite.prepare('UPDATE http_checks SET advanced_config=?,last_scheduled_at=NULL WHERE id=?').run(JSON.stringify({ auth: { type: 'oauth2', oauth2: { providerId: 'oauth', vault: { vaultId: 1, secretId: 2 } } }, timeoutMs: 5000, attempts: 1 }), 'check-0')
  const oauthVersion = Number(sqlite.prepare('SELECT config_version FROM http_checks WHERE id=?').get('check-0')?.config_version)
  let oauthCalls = 0
  globalThis.fetch = async () => { oauthCalls++; return new Response('fixture-secret', { status: 401 }) }
  const oauthFailure = await worker.fetch(new Request('https://probe.internal/test', { method:'POST', body:JSON.stringify({checkId:'check-0',checkVersion:oauthVersion}) }), connected as never, { tracing } as never)
  const oauthFailureBody = await oauthFailure.text()
  assert.match(oauthFailureBody, /HTTP check failed/)
  assert.doesNotMatch(oauthFailureBody, /fixture-secret/)
  await runChecks(now + 60_000, connected as never, tracing as never)
  const failedSpans = spans.filter(span => span.name === 'monitor.check')
  assert.deepEqual(failedSpans.map(span => span.attributes['monitor.reason']), ['request_failed', 'request_failed'])
  assert.equal(sqlite.prepare('SELECT last_status FROM http_checks WHERE id=?').get('check-0')?.last_status, 'down')
  assert.equal(oauthCalls, 2)
  sqlite.prepare('UPDATE http_checks SET advanced_config=?,last_scheduled_at=NULL WHERE id=?').run(JSON.stringify({ auth: { type: 'cas', cas: { providerId: 'cas', vault: { vaultId: 1, secretId: 2 } } }, timeoutMs: 5000, attempts: 1 }), 'check-0')
  let rejectedCalls = 0
  globalThis.fetch = async () => {
    rejectedCalls++
    return new Response(null, { status: 201, headers: { location: 'https://attacker.example/v1/tickets/TGT-secret' } })
  }
  const casVersion = Number(sqlite.prepare('SELECT config_version FROM http_checks WHERE id=?').get('check-0')?.config_version)
  for (const field of ['secretId', 'nonce'] as const) {
    const tampered = { ...connected, CAS_PROBE: { fetch: async (request: Request) => {
      const body = await request.json() as { credential: Record<string, unknown> }
      body.credential[field] = field === 'secretId' ? 99 : 'changed-nonce'
      return casWorker.fetch(new Request(request.url, { method: 'POST', body: JSON.stringify(body) }), runtime as never)
    } } }
    const result = await worker.fetch(new Request('https://probe.internal/test', { method:'POST', body:JSON.stringify({checkId:'check-0',checkVersion:casVersion}) }), tampered as never)
    assert.match(await result.text(), /credential_unavailable/)
    assert.equal(rejectedCalls, 0)
  }
  globalThis.fetch = async () => {
    rejectedCalls++
    sqlite.prepare('UPDATE vault_secrets SET nonce=? WHERE id=2').run('rotated-nonce')
    return new Response(null, { status: 201, headers: { location: 'https://auth.example/v1/tickets/TGT-fixture' } })
  }
  const raced = await worker.fetch(new Request('https://probe.internal/test', { method:'POST', body:JSON.stringify({checkId:'check-0',checkVersion:casVersion}) }), connected as never)
  const racedBody = await raced.text()
  assert.match(racedBody, /credential_unavailable/)
  assert.doesNotMatch(racedBody, /fixture-secret|rotated-nonce|TGT-fixture/)
  assert.equal(rejectedCalls, 1)
  sqlite.prepare('UPDATE vault_secrets SET nonce=? WHERE id=2').run(b64(nonce))
  rejectedCalls = 0
  globalThis.fetch = async () => {
    rejectedCalls++
    return new Response(null, { status: 201, headers: { location: 'https://attacker.example/v1/tickets/TGT-secret' } })
  }
  const rejected = await worker.fetch(new Request('https://probe.internal/test', { method:'POST', body:JSON.stringify({checkId:'check-0',checkVersion:casVersion}) }), connected as never)
  assert.match(await rejected.text(), /HTTP check failed/)
  assert.equal(rejectedCalls, 1)
  sqlite.prepare('DELETE FROM vault_secrets WHERE id=2').run()
  const missing = await worker.fetch(new Request('https://probe.internal/test', { method:'POST', body:JSON.stringify({checkId:'check-0',checkVersion:casVersion}) }), connected as never)
  assert.match(await missing.text(), /credential_unavailable/)
  assert.equal(rejectedCalls, 1)
  sqlite.close()
})

test('standalone CAS is private with no target capture or default caller grant', () => {
  const config = (file: string) => JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'))
  const cas = config('test-fixtures/cas-disabled.json')
  const probe = config('test-fixtures/probe-disabled.json')
  for (const env of [cas, ...Object.values(cas.env) as typeof cas[]]) {
    assert.equal(env.workers_dev, false)
    assert.equal(env.preview_urls, false)
    assert.deepEqual(env.observability, {
      enabled: false, logs: { enabled: false }, traces: { enabled: false },
    })
    assert.notEqual(env.vars?.MONITOR_CAS_READY, 'true')
    assert.deepEqual(env.routes ?? [], [])
  }
  for (const env of [probe, ...Object.values(probe.env) as typeof probe[]]) {
    assert.notEqual(env.vars?.MONITOR_CAS_READY, 'true')
    assert.ok(!(env.services ?? []).some((service: { binding: string }) => service.binding === 'CAS_PROBE'))
  }
})

test('CAS caller counts terminal outcomes without exporting target data', async t => {
  const { sqlite, runtime, endpoint, casWorker } = await savedAuthFixture()
  t.after(() => sqlite.close())
  const auth = { type: 'cas', cas: { providerId: 'cas', vault: { vaultId: 1, secretId: 2 } } }
  sqlite.prepare('UPDATE http_checks SET advanced_config=? WHERE id=?')
    .run(JSON.stringify({ auth, timeoutMs: 1000, attempts: 1 }), 'check-0')
  const checkVersion = Number(sqlite.prepare('SELECT config_version FROM http_checks WHERE id=?').get('check-0')?.config_version)
  const outcomes: string[] = []
  const logs: unknown[] = []
  for (const name of ['log', 'error', 'warn', 'info', 'debug'] as const) {
    t.mock.method(console, name, (...args: unknown[]) => { logs.push(args) })
  }
  const tracing = { enterSpan: async (name: string, work: (span: unknown) => Promise<unknown>) => {
    const fields: Record<string, unknown> = {}
    const result = await work({
      setAttribute: (key: string, value: unknown) => { fields[key] = value },
      setAttributes: (values: object) => { Object.assign(fields, values) },
    })
    assert.doesNotMatch(JSON.stringify(fields), /fixture-|ST-private|TGT-private|secret|https?:|cookie|@/)
    if (name === 'monitor.cas') {
      assert.deepEqual(Object.keys(fields), ['monitor.cas.outcome'])
      outcomes.push(String(fields['monitor.cas.outcome']))
    }
    return result
  } }
  let helpers = 0
  let provider = 0
  let target = 0
  globalThis.fetch = async url => {
    if (String(url) === endpoint.authProviders.cas.url) {
      provider++
      return new Response(null, { status: 201, headers: { location: '/v1/tickets/TGT-private' } })
    }
    if (String(url).endsWith('/TGT-private')) return new Response('ST-private')
    if (String(url) === endpoint.url + '?ticket=ST-private') {
      return new Response(null, { headers: { 'set-cookie': 'session=fixture-cookie' } })
    }
    assert.equal(String(url), endpoint.url)
    target++
    return new Response('fixture-sensitive-target', { headers: { 'x-status-cas-failure': 'fixture-secret' } })
  }
  const direct = await casWorker.fetch(new Request('https://cas-probe.internal/check', {
    method: 'POST', body: JSON.stringify({ checkId: 'check-0', checkVersion, provider: 'forged' }),
  }), runtime as never)
  assert.equal(direct.status, 502)
  assert.equal(provider, 0)
  const disabled = await worker.fetch(new Request('https://probe.internal/test', {
    method: 'POST', body: JSON.stringify({ checkId: 'check-0', checkVersion }),
  }), { ...runtime, MONITOR_CAS_READY: 'false', CAS_PROBE: { fetch: () => { helpers++; throw new Error() } } } as never,
  { tracing } as never)
  assert.match(await disabled.text(), /credential_unavailable/)
  assert.equal(helpers, 0)
  assert.equal(outcomes.length, 0)
  for (const [mode, expected] of [
    ['ok', 'returned'], ['stale', 'denied'], ['altered', 'denied'], ['unbound', 'unbound'],
    ['wrong-binding', 'unbound'], ['failure', 'failed'], ['timeout', 'timeout'], ['recovered', 'returned'],
  ]) {
    const before = { helpers, provider, target, count: outcomes.length }
    const binding = { fetch: async (request: Request) => {
      helpers++
      if (mode === 'failure') throw new Error('fixture-sensitive-target')
      if (mode === 'timeout') return new Promise<Response>((_, reject) => {
        request.signal.addEventListener('abort', () => reject(new Error('fixture-secret')), { once: true })
      })
      if (mode === 'stale') {
        const data = await request.json() as { credential: { version: number } }
        data.credential.version++
        request = new Request(request.url, { method: 'POST', body: JSON.stringify(data) })
      }
      const env = mode === 'altered' ? { ...runtime, ENDPOINTS: runtime.ENDPOINTS.replace('target.example', 'other.example') } : runtime
      return casWorker.fetch(request, env as never)
    } }
    const result = await worker.fetch(new Request('https://probe.internal/test', {
      method: 'POST', body: JSON.stringify({ checkId: 'check-0', checkVersion }),
    }), { ...runtime, CAS_PROBE: mode === 'unbound' ? undefined : mode === 'wrong-binding' ? {} : binding } as never, { tracing } as never)
    const body = await result.text()
    assert.doesNotMatch(body, /fixture-|ST-private|TGT-private|https?:|cookie|@/)
    assert.equal(JSON.parse(body).overall, expected === 'returned' ? 'ok' : 'error', mode)
    if (mode === 'timeout') assert.match(body, /request_timeout/)
    assert.deepEqual(outcomes.slice(before.count), [expected], mode)
    assert.equal(helpers - before.helpers, expected === 'unbound' ? 0 : 1)
    assert.equal(provider - before.provider, Number(expected === 'returned'))
    assert.equal(target - before.target, Number(expected === 'returned'))
  }
  assert.deepEqual(logs, [])
  const counts = Object.fromEntries(Object.entries(Object.groupBy(outcomes, outcome => outcome)).map(([k, v]) => [k, v!.length]))
  assert.deepEqual(counts, { returned: 2, denied: 2, unbound: 2, failed: 1, timeout: 1 })
  t.diagnostic(JSON.stringify({ counts, helpers, provider, target }))
})
