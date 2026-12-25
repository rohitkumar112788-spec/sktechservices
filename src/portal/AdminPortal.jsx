import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from './useAuth.js'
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

function AdminBrand({ compact = false }) {
  return (
    <Link className={`admin-brand${compact ? ' admin-brand--compact' : ''}`} to="/" aria-label="S.K TECH SERVICES website">
      <img src="/sk-logo.png" alt="" />
      <span>S.K TECH SERVICES<small>ADMIN CONSOLE</small></span>
    </Link>
  )
}

function AdminLogin() {
  return (
    <main className="admin-login">
      <section className="admin-login-aside">
        <AdminBrand />
        <div className="admin-login-story">
          <span className="admin-eyebrow"><i /> PRIVATE ADMIN WORKSPACE</span>
          <h1>Clarity for every part of your business.</h1>
          <p>A focused workspace for managing services, customer relationships, and incoming enquiries.</p>
          <div className="admin-login-preview" aria-hidden="true">
            <div className="admin-preview-top"><span>WORKSPACE OVERVIEW</span><span className="admin-preview-status"><i /> SECURE ACCESS</span></div>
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
          <span className="admin-eyebrow">SECURE SIGN IN</span>
          <h2>Admin portal</h2>
          <p className="admin-login-description">Sign-in is unavailable until a server-side admin identity provider is configured.</p>
          <div className="admin-login-fields" aria-disabled="true">
            <label>Admin email<input type="email" placeholder="Unavailable until configured" disabled /></label>
            <label>Password<input type="password" placeholder="Unavailable until configured" disabled /></label>
          </div>
          <div className="admin-auth-notice" role="status">
            <PortalIcon name="lock" size={17} />
            <span><strong>Authentication not configured</strong><small>This portal will not accept demo credentials or store passwords in this browser.</small></span>
          </div>
          <button type="button" className="admin-login-submit" disabled>
            Sign in unavailable <PortalIcon name="arrow" size={16} />
          </button>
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

function AdminDashboard() {
  const { account, logout } = useAuth()
  const navigate = useNavigate()
  const [section, setSection] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const selectedSection = sections[section]

  function signOut() {
    logout()
    navigate('/admin/login', { replace: true })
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
            <span className="admin-user"><strong>{account?.name ?? 'Administrator'}</strong><small>Admin access</small></span>
            <button type="button" className="admin-topbar-logout" aria-label="Log out" onClick={signOut}><PortalIcon name="logout" size={17} /></button>
          </div>
        </header>

        <div className="admin-content">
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
