const SESSION_COOKIE = '__Host-sk_admin_session'
const SESSION_TTL_SECONDS = 8 * 60 * 60
const PASSWORD_ITERATIONS = 600_000
const PASSWORD_MIN_LENGTH = 12
const PASSWORD_MAX_LENGTH = 1024
const SETUP_TOKEN_MIN_LENGTH = 32
const LOGIN_WINDOW_SECONDS = 15 * 60
const MAX_LOGIN_ATTEMPTS = 8
const DUMMY_SALT = '8f4e8f91e87fe341b79285027b902839'
const encoder = new TextEncoder()

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  })
}

function errorResponse(message, status) {
  return jsonResponse({ error: message }, status)
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

async function sha256(value) {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))))
}

async function passwordHash(password, saltHex, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations },
    key,
    256,
  )
  return toHex(new Uint8Array(bits))
}

function constantTimeEqual(left, right) {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return difference === 0
}

function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') ?? ''
  for (const cookie of cookieHeader.split(';')) {
    const separator = cookie.indexOf('=')
    if (separator < 0) continue
    if (cookie.slice(0, separator).trim() === name) return cookie.slice(separator + 1).trim()
  }
  return null
}

function sessionCookie(value, maxAge) {
  return `${SESSION_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`
}

function clearSessionCookie() {
  return sessionCookie('', 0)
}

function redirectToAdminLogin(request) {
  const loginUrl = new URL('/admin/login', request.url)
  return new Response(null, {
    status: 302,
    headers: { Location: loginUrl.toString(), 'Cache-Control': 'no-store' },
  })
}

function isValidEmail(email) {
  return typeof email === 'string'
    && email.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function validPassword(password) {
  return typeof password === 'string'
    && password.length >= PASSWORD_MIN_LENGTH
    && password.length <= PASSWORD_MAX_LENGTH
}

function validSetupToken(token) {
  return typeof token === 'string' && token.length >= SETUP_TOKEN_MIN_LENGTH && token.length <= 512
}

async function readJson(request) {
  const contentLength = Number(request.headers.get('Content-Length') ?? 0)
  if (contentLength > 8192) return null
  try {
    return await request.json()
  } catch {
    return null
  }
}

function sameOrigin(request) {
  const origin = request.headers.get('Origin')
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

async function getAdminSession(request, env) {
  const token = getCookie(request, SESSION_COOKIE)
  if (!token || !env.DB) return null

  const tokenHash = await sha256(token)
  const now = Math.floor(Date.now() / 1000)
  const row = await env.DB.prepare(
    'SELECT admins.id, admins.email FROM admin_sessions JOIN admin_accounts AS admins ON admins.id = admin_sessions.admin_id WHERE admin_sessions.session_hash = ? AND admin_sessions.expires_at > ?',
  ).bind(tokenHash, now).first()

  return row ? { id: row.id, email: row.email } : null
}

async function adminSetupStatus(env) {
  if (!env.DB) return errorResponse('Admin database is not configured.', 503)

  const [setupState, adminCount] = await Promise.all([
    env.DB.prepare('SELECT completed FROM admin_setup_state WHERE id = 1').first(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM admin_accounts').first(),
  ])
  if (!setupState) return errorResponse('Admin database migrations are not applied.', 503)

  const setupRequired = setupState.completed === 0 && adminCount.count === 0
  const setupAvailable = setupRequired
    && typeof env.ADMIN_SETUP_TOKEN === 'string'
    && env.ADMIN_SETUP_TOKEN.length >= SETUP_TOKEN_MIN_LENGTH

  return jsonResponse({
    setupRequired,
    setupAvailable,
    loginAvailable: adminCount.count > 0,
  })
}

async function getLoginThrottle(env, ipHash, now) {
  const attempt = await env.DB.prepare(
    'SELECT locked_until FROM admin_login_attempts WHERE ip_hash = ?',
  ).bind(ipHash).first()
  return attempt?.locked_until > now ? attempt.locked_until : 0
}

async function recordLoginFailure(env, ipHash, now) {
  const windowStart = now - LOGIN_WINDOW_SECONDS
  await env.DB.prepare(
    `INSERT INTO admin_login_attempts (ip_hash, window_start, attempts, locked_until)
     VALUES (?, ?, 1, 0)
     ON CONFLICT(ip_hash) DO UPDATE SET
       attempts = CASE WHEN admin_login_attempts.window_start <= ? THEN 1 ELSE admin_login_attempts.attempts + 1 END,
       window_start = CASE WHEN admin_login_attempts.window_start <= ? THEN ? ELSE admin_login_attempts.window_start END,
       locked_until = CASE
         WHEN (CASE WHEN admin_login_attempts.window_start <= ? THEN 1 ELSE admin_login_attempts.attempts + 1 END) >= ?
         THEN ? ELSE 0 END`,
  ).bind(
    ipHash,
    now,
    windowStart,
    windowStart,
    now,
    windowStart,
    MAX_LOGIN_ATTEMPTS,
    now + LOGIN_WINDOW_SECONDS,
  ).run()
}

async function clearLoginFailures(env, ipHash) {
  await env.DB.prepare('DELETE FROM admin_login_attempts WHERE ip_hash = ?').bind(ipHash).run()
}

async function clientIpHash(request) {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  return sha256(ip)
}

async function createSession(env, adminId) {
  const token = `${crypto.randomUUID()}${crypto.randomUUID()}`
  const now = Math.floor(Date.now() / 1000)
  await env.DB.prepare(
    'INSERT INTO admin_sessions (session_hash, admin_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
  ).bind(await sha256(token), adminId, now, now + SESSION_TTL_SECONDS).run()
  return token
}

async function setupAdmin(request, env) {
  if (!sameOrigin(request)) return errorResponse('Request origin is not allowed.', 403)
  if (!env.DB || typeof env.ADMIN_SETUP_TOKEN !== 'string' || env.ADMIN_SETUP_TOKEN.length < SETUP_TOKEN_MIN_LENGTH) {
    return errorResponse('Admin setup is not configured. Set up the database and ADMIN_SETUP_TOKEN first.', 503)
  }

  const body = await readJson(request)
  if (!body || !isValidEmail(body.email) || !validPassword(body.password) || !validSetupToken(body.setupToken)) {
    return errorResponse(`Provide a valid email, a password of ${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} characters, and the setup token.`, 400)
  }

  const now = Math.floor(Date.now() / 1000)
  const ipHash = await clientIpHash(request)
  const lockedUntil = await getLoginThrottle(env, ipHash, now)
  if (lockedUntil) return errorResponse('Too many attempts. Try again later.', 429)

  const suppliedTokenHash = await sha256(body.setupToken)
  const configuredTokenHash = await sha256(env.ADMIN_SETUP_TOKEN)
  if (!constantTimeEqual(suppliedTokenHash, configuredTokenHash)) {
    await recordLoginFailure(env, ipHash, now)
    return errorResponse('Admin setup is unavailable or the setup token is invalid.', 403)
  }

  const [setupState, adminCount] = await Promise.all([
    env.DB.prepare('SELECT completed FROM admin_setup_state WHERE id = 1').first(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM admin_accounts').first(),
  ])
  if (!setupState) return errorResponse('Admin database migrations are not applied.', 503)
  if (setupState.completed !== 0 || adminCount.count !== 0) {
    return errorResponse('Initial admin setup is already complete.', 409)
  }

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const derivedHash = await passwordHash(body.password, salt)
  const adminId = crypto.randomUUID()
  const statements = [
    env.DB.prepare(
      'UPDATE admin_setup_state SET completed = 2 WHERE id = 1 AND completed = 0 AND (SELECT COUNT(*) FROM admin_accounts) = 0',
    ),
    env.DB.prepare(
      'INSERT INTO admin_accounts (id, email, password_salt, password_hash, password_iterations, created_at) SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM admin_setup_state WHERE id = 1 AND completed = 2)',
    ).bind(adminId, body.email.trim().toLowerCase(), salt, derivedHash, PASSWORD_ITERATIONS, now),
    env.DB.prepare('UPDATE admin_setup_state SET completed = 1 WHERE id = 1 AND completed = 2'),
  ]
  const results = await env.DB.batch(statements)
  if (results[0]?.meta?.changes !== 1 || results[1]?.meta?.changes !== 1) {
    return errorResponse('Initial admin setup is already complete.', 409)
  }

  await clearLoginFailures(env, ipHash)
  return jsonResponse({ created: true }, 201)
}

async function loginAdmin(request, env) {
  if (!sameOrigin(request)) return errorResponse('Request origin is not allowed.', 403)
  if (!env.DB) return errorResponse('Admin authentication database is not configured.', 503)

  const body = await readJson(request)
  if (!body || !isValidEmail(body.email) || typeof body.password !== 'string' || body.password.length > PASSWORD_MAX_LENGTH) {
    return errorResponse('Enter a valid email and password.', 400)
  }

  const now = Math.floor(Date.now() / 1000)
  const ipHash = await clientIpHash(request)
  const lockedUntil = await getLoginThrottle(env, ipHash, now)
  if (lockedUntil) {
    return errorResponse('Too many sign-in attempts. Try again later.', 429, {
      'Retry-After': String(Math.max(1, lockedUntil - now)),
    })
  }

  const admin = await env.DB.prepare(
    'SELECT id, email, password_salt, password_hash, password_iterations FROM admin_accounts WHERE email = ? COLLATE NOCASE',
  ).bind(body.email.trim().toLowerCase()).first()
  const salt = admin?.password_salt ?? DUMMY_SALT
  const iterations = admin?.password_iterations ?? PASSWORD_ITERATIONS
  const candidateHash = await passwordHash(body.password, salt, iterations)
  const valid = admin && constantTimeEqual(candidateHash, admin.password_hash)

  if (!valid) {
    await recordLoginFailure(env, ipHash, now)
    return errorResponse('Email or password is incorrect.', 401)
  }

  await clearLoginFailures(env, ipHash)
  const token = await createSession(env, admin.id)
  return jsonResponse(
    { admin: { id: admin.id, email: admin.email } },
    200,
    { 'Set-Cookie': sessionCookie(token, SESSION_TTL_SECONDS) },
  )
}

async function logoutAdmin(request, env) {
  if (!sameOrigin(request)) return errorResponse('Request origin is not allowed.', 403)
  if (!env.DB) return errorResponse('Admin authentication database is not configured.', 503)

  const token = getCookie(request, SESSION_COOKIE)
  if (token) {
    await env.DB.prepare('DELETE FROM admin_sessions WHERE session_hash = ?')
      .bind(await sha256(token))
      .run()
  }

  return jsonResponse(
    { loggedOut: true },
    200,
    { 'Set-Cookie': clearSessionCookie() },
  )
}

async function handleAdminApi(request, env, pathname) {
  if (!env.DB) return errorResponse('Admin authentication database is not configured.', 503)

  if (request.method === 'GET' && pathname === '/api/admin/setup-status') {
    return adminSetupStatus(env)
  }

  if (request.method === 'POST' && pathname === '/api/admin/setup') {
    return setupAdmin(request, env)
  }

  if (request.method === 'POST' && pathname === '/api/admin/login') {
    return loginAdmin(request, env)
  }

  if (request.method === 'GET' && pathname === '/api/admin/session') {
    const admin = await getAdminSession(request, env)
    return admin ? jsonResponse({ admin }) : errorResponse('Admin authentication is required.', 401)
  }

  if (request.method === 'POST' && pathname === '/api/admin/logout') {
    return logoutAdmin(request, env)
  }

  if (pathname.startsWith('/api/admin/')) {
    const admin = await getAdminSession(request, env)
    if (!admin) return errorResponse('Admin authentication is required.', 401)
    if (request.method === 'GET' && pathname === '/api/admin/dashboard') {
      return jsonResponse({ admin, dataAvailable: false })
    }
  }

  return errorResponse('Admin endpoint not found.', 404)
}

async function fetchHandler(request, env) {
  const url = new URL(request.url)

  try {
    if (url.pathname.startsWith('/api/admin/')) {
      return await handleAdminApi(request, env, url.pathname)
    }

    if (url.pathname === '/admin') {
      return Response.redirect(new URL('/admin/dashboard', request.url), 302)
    }

    const protectedAdminPath = url.pathname.startsWith('/admin/') && url.pathname !== '/admin/login'
    if (protectedAdminPath) {
      const admin = await getAdminSession(request, env)
      if (!admin) return redirectToAdminLogin(request)
    }

    if (!env.ASSETS?.fetch) return new Response('Static assets are not configured.', { status: 503 })
    const assetResponse = await env.ASSETS.fetch(request)
    if (!protectedAdminPath) return assetResponse

    const headers = new Headers(assetResponse.headers)
    headers.set('Cache-Control', 'no-store')
    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    })
  } catch (error) {
    console.error('Admin Worker request failed.', error)
    if (url.pathname.startsWith('/api/admin/')) {
      return errorResponse('Admin service is temporarily unavailable. Check the Worker database configuration.', 503)
    }
    return new Response('Admin service is temporarily unavailable.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}

export default { fetch: fetchHandler }
