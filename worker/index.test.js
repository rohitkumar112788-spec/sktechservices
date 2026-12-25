import assert from 'node:assert/strict'
import test from 'node:test'
import worker from './index.js'

class MockStatement {
  constructor(database, query) {
    this.database = database
    this.query = query
    this.values = []
  }

  bind(...values) {
    this.values = values
    return this
  }

  first() {
    return this.database.first(this.query, this.values)
  }

  run() {
    return this.database.run(this.query, this.values)
  }
}

class MockDatabase {
  constructor() {
    this.setupCompleted = 0
    this.admin = null
    this.attempts = new Map()
    this.sessions = new Map()
  }

  prepare(query) {
    return new MockStatement(this, query)
  }

  async first(query, values) {
    if (query.includes('SELECT locked_until')) return this.attempts.get(values[0]) ?? null
    if (query.includes('SELECT completed FROM admin_setup_state')) return { completed: this.setupCompleted }
    if (query.includes('SELECT COUNT(*) AS count FROM admin_accounts')) return { count: this.admin ? 1 : 0 }
    if (query.includes('SELECT id, email, password_salt, password_hash')) {
      return this.admin?.email === values[0] ? this.admin : null
    }
    if (query.includes('FROM admin_sessions JOIN admin_accounts')) {
      const session = this.sessions.get(values[0])
      return session && session.expires_at > values[1] && this.admin
        ? { id: this.admin.id, email: this.admin.email }
        : null
    }
    return null
  }

  async run(query, values) {
    if (query.includes('DELETE FROM admin_login_attempts')) {
      this.attempts.delete(values[0])
    } else if (query.includes('INSERT INTO admin_login_attempts')) {
      const [ipHash, now, windowStart, , , , limit, lockUntil] = values
      const previous = this.attempts.get(ipHash)
      const attempts = !previous || previous.window_start <= windowStart
        ? 1
        : previous.attempts + 1
      this.attempts.set(ipHash, {
        window_start: !previous || previous.window_start <= windowStart ? now : previous.window_start,
        attempts,
        locked_until: attempts >= limit ? lockUntil : 0,
      })
    } else if (query.includes('INSERT INTO admin_sessions')) {
      this.sessions.set(values[0], { admin_id: values[1], expires_at: values[3] })
    } else if (query.includes('DELETE FROM admin_sessions')) {
      this.sessions.delete(values[0])
    }
    return { meta: { changes: 1 } }
  }

  async batch(statements) {
    const results = []
    for (const statement of statements) {
      if (statement.query.includes('UPDATE admin_setup_state SET completed = 2')) {
        const canClaim = this.setupCompleted === 0 && !this.admin
        if (canClaim) this.setupCompleted = 2
        results.push({ meta: { changes: canClaim ? 1 : 0 } })
      } else if (statement.query.includes('INSERT INTO admin_accounts')) {
        const [id, email, password_salt, password_hash, password_iterations] = statement.values
        const canInsert = this.setupCompleted === 2 && !this.admin
        if (canInsert) {
          this.admin = { id, email, password_salt, password_hash, password_iterations }
        }
        results.push({ meta: { changes: canInsert ? 1 : 0 } })
      } else if (statement.query.includes('UPDATE admin_setup_state SET completed = 1')) {
        const canComplete = this.setupCompleted === 2
        if (canComplete) this.setupCompleted = 1
        results.push({ meta: { changes: canComplete ? 1 : 0 } })
      }
    }
    return results
  }
}

function createDb({ session = null, setupCompleted = 0, adminCount = 0 } = {}) {
  return {
    prepare(query) {
      const statement = {
        bind() {
          return statement
        },
        async first() {
          if (query.includes('FROM admin_sessions JOIN admin_accounts')) return session
          if (query.includes('SELECT completed FROM admin_setup_state')) return { completed: setupCompleted }
          if (query.includes('SELECT COUNT(*) AS count FROM admin_accounts')) return { count: adminCount }
          return null
        },
      }
      return {
        bind: statement.bind,
        first: statement.first,
      }
    },
  }
}

test('admin dashboard redirects to admin login without a server session', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/admin/dashboard'),
    { DB: createDb(), ASSETS: { fetch: () => assert.fail('protected assets must not be served') } },
  )

  assert.equal(response.status, 302)
  assert.equal(response.headers.get('Location'), 'https://sk.example/admin/login')
})

test('authenticated admin page responses are not cacheable', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/admin/dashboard', {
      headers: { Cookie: '__Host-sk_admin_session=test-session' },
    }),
    {
      DB: createDb({ session: { id: 'admin-id', email: 'admin@example.com' } }),
      ASSETS: { fetch: () => new Response('admin shell', { headers: { 'Cache-Control': 'public, max-age=3600' } }) },
    },
  )

  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
})

test('admin session API rejects requests without an HttpOnly session cookie', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/api/admin/session'),
    { DB: createDb() },
  )

  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { error: 'Admin authentication is required.' })
})

test('admin setup status reports an unconfigured database', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/api/admin/setup-status'),
    {},
  )

  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'Admin authentication database is not configured.' })
})

test('admin setup is unavailable when the one-time setup token is missing', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/api/admin/setup-status'),
    { DB: createDb(), ADMIN_SETUP_TOKEN: 'short' },
  )

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), {
    setupRequired: true,
    setupAvailable: false,
    loginAvailable: false,
  })
})

test('cross-origin admin login requests are rejected', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/api/admin/login', {
      method: 'POST',
      headers: { Origin: 'https://attacker.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'not-a-password' }),
    }),
    { DB: createDb() },
  )

  assert.equal(response.status, 403)
  assert.deepEqual(await response.json(), { error: 'Request origin is not allowed.' })
})

test('initial admin setup is one-time and cannot be reopened', async () => {
  const response = await worker.fetch(
    new Request('https://sk.example/api/admin/setup-status'),
    { DB: createDb({ setupCompleted: 1, adminCount: 1 }), ADMIN_SETUP_TOKEN: 'x'.repeat(48) },
  )

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), {
    setupRequired: false,
    setupAvailable: false,
    loginAvailable: true,
  })
})

test('one-time setup hashes the password and login issues a revocable server session', async () => {
  const database = new MockDatabase()
  const setupToken = 'a'.repeat(48)
  const password = 'a-long-admin-password-2026'
  const setupResponse = await worker.fetch(
    new Request('https://sk.example/api/admin/setup', {
      method: 'POST',
      headers: { Origin: 'https://sk.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ setupToken, email: 'Admin@sktechservices.in', password }),
    }),
    { DB: database, ADMIN_SETUP_TOKEN: setupToken },
  )

  assert.equal(setupResponse.status, 201)
  assert.notEqual(database.admin.password_hash, password)
  assert.match(database.admin.password_salt, /^[a-f0-9]{32}$/)
  assert.equal(database.setupCompleted, 1)

  const repeatedSetup = await worker.fetch(
    new Request('https://sk.example/api/admin/setup', {
      method: 'POST',
      headers: { Origin: 'https://sk.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ setupToken, email: 'other@sktechservices.in', password }),
    }),
    { DB: database, ADMIN_SETUP_TOKEN: setupToken },
  )
  assert.equal(repeatedSetup.status, 409)

  const failedLogin = await worker.fetch(
    new Request('https://sk.example/api/admin/login', {
      method: 'POST',
      headers: { Origin: 'https://sk.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sktechservices.in', password: 'incorrect-password' }),
    }),
    { DB: database },
  )
  assert.equal(failedLogin.status, 401)

  const successfulLogin = await worker.fetch(
    new Request('https://sk.example/api/admin/login', {
      method: 'POST',
      headers: { Origin: 'https://sk.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sktechservices.in', password }),
    }),
    { DB: database },
  )
  assert.equal(successfulLogin.status, 200)
  const cookie = successfulLogin.headers.get('Set-Cookie')
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /Secure/)
  assert.match(cookie, /SameSite=Strict/)

  const sessionResponse = await worker.fetch(
    new Request('https://sk.example/api/admin/session', { headers: { Cookie: cookie.split(';')[0] } }),
    { DB: database },
  )
  assert.equal(sessionResponse.status, 200)
  assert.equal((await sessionResponse.json()).admin.email, 'admin@sktechservices.in')

  const logoutResponse = await worker.fetch(
    new Request('https://sk.example/api/admin/logout', {
      method: 'POST',
      headers: { Origin: 'https://sk.example', Cookie: cookie.split(';')[0] },
    }),
    { DB: database },
  )
  assert.equal(logoutResponse.status, 200)
  assert.match(logoutResponse.headers.get('Set-Cookie'), /Max-Age=0/)
  const revokedSession = await worker.fetch(
    new Request('https://sk.example/api/admin/session', { headers: { Cookie: cookie.split(';')[0] } }),
    { DB: database },
  )
  assert.equal(revokedSession.status, 401)
})
