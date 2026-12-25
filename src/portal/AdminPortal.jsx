import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PortalIcon from './PortalIcons.jsx'
import './AdminPortal.css'

const currentYear = new Date().getFullYear()

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'services', label: 'Manage Services', icon: 'box' },
  { id: 'customers', label: 'Customers', icon: 'users' },
  { id: 'enquiries', label: 'Enquiries', icon: 'message' },
  { id: 'messages', label: 'Messages', icon: 'message' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
]

const sections = {
  services: {
    eyebrow: 'SERVICE CATALOGUE',
    title: 'Manage services',
    description: 'Service catalogue records will appear here when an admin API is connected.',
    columns: ['SERVICE', 'CATEGORY', 'STATUS', 'UPDATED'],
  },
  customers: {
    eyebrow: 'CUSTOMER DIRECTORY',
    title: 'Customers',
    description: 'Customer records will appear here when an admin API is connected.',
    columns: ['CUSTOMER', 'EMAIL', 'PHONE', 'STATUS'],
  },
  enquiries: {
    eyebrow: 'INCOMING REQUESTS',
    title: 'Enquiries',
    description: 'Website enquiries will appear here when an admin API is connected.',
    columns: ['CONTACT', 'SERVICE', 'RECEIVED', 'STATUS'],
  },
  messages: {
    eyebrow: 'ADMIN INBOX',
    title: 'Messages',
    description: 'Messages will appear here when an admin API is connected.',
    columns: ['SENDER', 'SUBJECT', 'RECEIVED', 'STATUS'],
  },
  settings: {
    eyebrow: 'WORKSPACE PREFERENCES',
    title: 'Settings',
    description: 'Admin settings are unavailable until a secure backend is configured.',
    columns: [],
  },
}

async function readAdminResponse(response) {
  let body
  try {
    body = await response.json()
  } catch {
    throw new Error('The admin service returned an invalid response.')
  }
  if (!response.ok) throw new Error(body.error ?? 'The admin request failed.')
  return body
}

function AdminBrand({ compact = false }) {
  return (
    <Link className={`admin-brand${compact ? ' admin-brand--compact' : ''}`} to="/" aria-label="S.K TECH SERVICES website">
      <img src="/sk-logo.png" alt="" />
      <span>S.K TECH SERVICES<small>ADMIN CONSOLE</small></span>
    </Link>
  )
}

function AdminLogin() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('checking')
  const [credentials, setCredentials] = useState({ setupToken: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/admin/setup-status', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(readAdminResponse)
      .then((status) => {
        if (status.setupRequired) {
          setPhase(status.setupAvailable ? 'setup' : 'setup-disabled')
        } else if (status.loginAvailable) {
          setPhase('login')
        } else {
          setError('Admin setup is incomplete. Check the Worker database migration and ADMIN_SETUP_TOKEN configuration.')
          setPhase('unavailable')
        }
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Admin authentication is unavailable. Check the Worker and D1 configuration.')
          setPhase('unavailable')
        }
      })

    return () => controller.abort()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (phase === 'setup' && credentials.password !== credentials.confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const response = await fetch(phase === 'setup' ? '/api/admin/setup' : '/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(phase === 'setup'
          ? { setupToken: credentials.setupToken, email: credentials.email, password: credentials.password }
          : { email: credentials.email, password: credentials.password }),
      })
      await readAdminResponse(response)

      if (phase === 'setup') {
        setCredentials({ setupToken: '', email: credentials.email, password: '', confirmPassword: '' })
        setPhase('login')
        setNotice('Initial administrator created. Sign in with the email and password you just set.')
      } else {
        navigate('/admin/dashboard', { replace: true })
      }
    } catch (requestError) {
      setError(requestError.message || 'The admin request could not be completed.')
    } finally {
      setBusy(false)
    }
  }

  const isSetup = phase === 'setup'
  const formAvailable = phase === 'setup' || phase === 'login'

  return (
    <main className="admin-login">
      <section className="admin-login-aside">
        <AdminBrand />
        <div className="admin-login-story">
          <span className="admin-eyebrow"><i /> PRIVATE ADMIN WORKSPACE</span>
          <h1>Clarity for every part of your business.</h1>
          <p>A focused workspace for managing services, customer relationships, and incoming enquiries.</p>
          <div className="admin-login-preview" aria-hidden="true">
            <div className="admin-preview-top"><span>WORKSPACE OVERVIEW</span><span className="admin-preview-status"><i /> ADMIN CONSOLE</span></div>
            <div className="admin-preview-chart"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="admin-preview-foot"><span>YOUR BUSINESS, IN BETTER VIEW</span><span>SK / ADMIN</span></div>
          </div>
        </div>
        <span className="admin-login-caption">CYBER BLUE ADMINISTRATION · S.K TECH SERVICES</span>
      </section>

      <section className="admin-login-main">
        <div className="admin-login-top"><Link to="/">← Back to website</Link><span>ADMINISTRATOR ACCESS</span></div>
        <div className="admin-login-card">
          <span className="admin-login-icon"><PortalIcon name="lock" size={22} /></span>
          <span className="admin-eyebrow">{isSetup ? 'ONE-TIME ADMIN SETUP' : 'SECURE SIGN IN'}</span>
          <h2>{isSetup ? 'Create first admin' : 'Admin portal'}</h2>
          <p className="admin-login-description">{isSetup
            ? 'Use the one-time setup token configured as a Worker secret to create the first administrator.'
            : 'Sign in using your administrator account. Authentication is verified by the Cloudflare Worker.'}</p>
          {phase === 'checking' && <div className="admin-auth-notice" role="status"><PortalIcon name="lock" size={17} /><span><strong>Checking admin service</strong><small>Connecting to the server-side authentication service…</small></span></div>}
          {phase === 'unavailable' && <div className="admin-auth-notice admin-auth-notice--error" role="alert"><PortalIcon name="lock" size={17} /><span><strong>Admin authentication unavailable</strong><small>{error}</small></span></div>}
          {phase === 'setup-disabled' && <div className="admin-auth-notice admin-auth-notice--error" role="status"><PortalIcon name="lock" size={17} /><span><strong>Initial setup is not configured</strong><small>Configure a D1 database, apply migrations, and set ADMIN_SETUP_TOKEN in Cloudflare Workers.</small></span></div>}
          {formAvailable && <form className="admin-login-form" onSubmit={handleSubmit}>
            {isSetup && <label>One-time setup token<input type="password" autoComplete="off" value={credentials.setupToken} onChange={(event) => setCredentials({ ...credentials, setupToken: event.target.value })} minLength={32} maxLength={512} required /></label>}
            <label>Admin email<input type="email" autoComplete="username" placeholder="admin@company.com" value={credentials.email} onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} maxLength={254} required /></label>
            <label>Password<input type="password" autoComplete={isSetup ? 'new-password' : 'current-password'} value={credentials.password} onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} minLength={isSetup ? 12 : 1} maxLength={1024} required /></label>
            {isSetup && <label>Confirm password<input type="password" autoComplete="new-password" value={credentials.confirmPassword} onChange={(event) => setCredentials({ ...credentials, confirmPassword: event.target.value })} minLength={12} maxLength={1024} required /></label>}
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {notice && <p className="admin-form-notice" role="status">{notice}</p>}
            <button type="submit" className="admin-login-submit" disabled={busy}>{busy ? 'Please wait…' : isSetup ? 'Create administrator' : 'Sign in'} <PortalIcon name="arrow" size={16} /></button>
          </form>}
          <Link className="admin-login-back" to="/">Return to S.K TECH SERVICES <span>→</span></Link>
        </div>
        <span className="admin-login-copyright">© {currentYear} S.K TECH SERVICES · ADMIN PORTAL</span>
      </section>
    </main>
  )
}

function AdminStat({ label, icon }) {
  return (
    <article className="admin-stat">
      <span className="admin-stat-icon"><PortalIcon name={icon} size={19} /></span>
      <span className="admin-stat-label">{label}</span>
      <strong aria-label="Unavailable">—</strong>
      <small>Waiting for secure data connection</small>
    </article>
  )
}

function AdminDashboard({ admin }) {
  const navigate = useNavigate()
  const [section, setSection] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const selectedSection = sections[section]

  async function signOut() {
    setLogoutError('')
    try {
      await readAdminResponse(await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      }))
      navigate('/admin/login', { replace: true })
    } catch (requestError) {
      setLogoutError(requestError.message)
    }
  }

  function selectSection(id) {
    setSection(id)
    setSidebarOpen(false)
  }

  return (
    <main className="admin-console">
      {sidebarOpen && <button className="admin-sidebar-backdrop" type="button" aria-label="Close admin navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`admin-sidebar${sidebarOpen ? ' admin-sidebar--open' : ''}`}>
        <AdminBrand compact />
        <div className="admin-workspace">
          <span className="admin-workspace-avatar">SK</span>
          <span><strong>Admin workspace</strong><small>S.K TECH SERVICES</small></span>
          <i />
        </div>
        <span className="admin-nav-caption">WORKSPACE</span>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navigation.map((item) => (
            <button type="button" className={section === item.id ? 'is-active' : ''} key={item.id} onClick={() => selectSection(item.id)}>
              <PortalIcon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.id === 'enquiries' && <span className="admin-nav-badge">—</span>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-note"><PortalIcon name="lock" size={16} /><span><strong>Secure by design</strong><small>Live data stays unavailable until a backend is connected.</small></span></div>
          <button type="button" className="admin-signout" onClick={signOut}><PortalIcon name="logout" size={17} /> Logout</button>
          <span className="admin-sidebar-version">S.K TECH SERVICES · ADMIN</span>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button type="button" className="admin-menu-toggle" aria-label="Open admin navigation" onClick={() => setSidebarOpen(true)}><PortalIcon name="menu" size={19} /></button>
            <span className="admin-breadcrumb">Workspace <i>/</i> {navigation.find((item) => item.id === section)?.label}</span>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-connection"><i /> BACKEND NOT CONNECTED</span>
            <span className="admin-topbar-divider" />
            <span className="admin-user-avatar">SK</span>
            <span className="admin-user"><strong>{admin.email}</strong><small>Administrator</small></span>
            <button type="button" className="admin-topbar-logout" aria-label="Log out" onClick={signOut}><PortalIcon name="logout" size={17} /></button>
          </div>
        </header>

        <div className="admin-content">
          {logoutError && <p className="admin-form-error admin-logout-error" role="alert">{logoutError}</p>}
          {section === 'dashboard' ? (
            <>
              <div className="admin-page-heading">
                <div><span className="admin-eyebrow">ADMIN OVERVIEW</span><h1>Business overview</h1><p>Your workspace, ready for a secure data connection.</p></div>
                <span className="admin-date"><i /> LIVE DATA UNAVAILABLE</span>
              </div>
              <div className="admin-stats">
                <AdminStat label="Total customers" icon="users" />
                <AdminStat label="Active services" icon="box" />
                <AdminStat label="New enquiries" icon="message" />
                <AdminStat label="Unread messages" icon="receipt" />
              </div>
              <section className="admin-panel">
                <div className="admin-panel-heading"><div><span className="admin-eyebrow">RECENT ACTIVITY</span><h2>Latest enquiries</h2></div><button type="button" className="admin-text-action" onClick={() => selectSection('enquiries')}>View enquiries <span>→</span></button></div>
                <AdminEmptyState title="No live data available" description="Connect the admin API to securely load real customer and enquiry records. No sample records are shown." />
              </section>
              <section className="admin-setup-note"><span><PortalIcon name="lock" size={18} /></span><div><strong>Secure backend required</strong><p>Admin sign-in, dashboard data, and management actions are intentionally unavailable until a server-side identity provider and API are configured.</p></div></section>
            </>
          ) : (
            <>
              <div className="admin-page-heading">
                <div><span className="admin-eyebrow">{selectedSection.eyebrow}</span><h1>{selectedSection.title}</h1><p>{selectedSection.description}</p></div>
              </div>
              <section className="admin-panel">
                {selectedSection.columns.length > 0 && <div className="admin-table-head">{selectedSection.columns.map((column) => <span key={column}>{column}</span>)}</div>}
                <AdminEmptyState title="Admin API not connected" description="This section will show live records after a secure backend is configured. No fake operations are available." />
              </section>
              {section === 'settings' && <section className="admin-setup-note"><span><PortalIcon name="settings" size={18} /></span><div><strong>Settings are read-only</strong><p>Workspace preferences require a server-side admin API before they can be changed.</p></div></section>}
            </>
          )}
          <footer className="admin-footer"><span>© {currentYear} S.K TECH SERVICES</span><span>ADMIN CONSOLE <i>·</i> SECURE ACCESS REQUIRED</span></footer>
        </div>
      </section>
    </main>
  )
}

function AdminEmptyState({ title, description }) {
  return (
    <div className="admin-empty-state">
      <span><PortalIcon name="grid" size={21} /></span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

export { AdminDashboard, AdminLogin }

function AdminRouteStatus({ children, message }) {
  return (
    <main className="admin-route-status">
      <AdminBrand />
      <div className="admin-auth-notice" role="status">
        <PortalIcon name="lock" size={18} />
        <span><strong>Admin session unavailable</strong><small>{message}</small></span>
      </div>
      {children}
    </main>
  )
}

export function ProtectedAdminDashboard() {
  const navigate = useNavigate()
  const [admin, setAdmin] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/admin/session', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          navigate('/admin/login', { replace: true })
          return null
        }
        return readAdminResponse(response)
      })
      .then((body) => {
        if (body) setAdmin(body.admin)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })

    return () => controller.abort()
  }, [navigate])

  if (admin) return <AdminDashboard admin={admin} />
  if (error) {
    return <AdminRouteStatus message={error}><Link className="admin-login-back" to="/admin/login">Return to admin sign in <span>→</span></Link></AdminRouteStatus>
  }
  return <AdminRouteStatus message="Validating your server-side session…" />
}
