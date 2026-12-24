import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from './useAuth.js'
import PortalIcon from './PortalIcons.jsx'
import { createId, formatCurrency, readDemoData, writeDemoData } from './demoStore.js'
import './Portal.css'

const currentYear = new Date().getFullYear()

const customerNavigation = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'services', label: 'My services', icon: 'box' },
  { id: 'orders', label: 'My orders', icon: 'receipt' },
  { id: 'support', label: 'Support requests', icon: 'message' },
  { id: 'settings', label: 'Account settings', icon: 'settings' },
]

const adminNavigation = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'customers', label: 'Customers', icon: 'users' },
  { id: 'services', label: 'Services', icon: 'box' },
  { id: 'orders', label: 'Orders', icon: 'receipt' },
  { id: 'messages', label: 'Contact messages', icon: 'message' },
]

function PageTitle({ eyebrow, title, description, children }) {
  return (
    <div className="portal-page-title">
      <div>
        <span className="portal-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  )
}

function MetricCard({ label, value, note, icon, tone = 'blue' }) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <div className="metric-card-top"><span>{label}</span><span className="metric-icon"><PortalIcon name={icon} size={19} /></span></div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

function StatusBadge({ children }) {
  const statusClass = children.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-badge status-badge--${statusClass}`}>{children}</span>
}

function EmptyState({ icon = 'box', title, description }) {
  return (
    <div className="empty-state">
      <span><PortalIcon name={icon} size={24} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

function PortalDashboard({ admin = false }) {
  const { account, logout, updateAccount } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(readDemoData)
  const [section, setSection] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [serviceFormOpen, setServiceFormOpen] = useState(false)

  const navigation = admin ? adminNavigation : customerNavigation
  const currentCustomer = data.customers.find((customer) => customer.id === account.id)
  const displayName = currentCustomer?.name ?? account.name

  function mutateDatabase(update) {
    const updated = update(readDemoData())
    writeDemoData(updated)
    setData(updated)
  }

  function handleLogout() {
    logout()
    navigate(admin ? '/admin/login' : '/login', { replace: true })
  }

  function selectSection(id) {
    setSection(id)
    setSidebarOpen(false)
  }

  return (
    <div className={`portal-app${admin ? ' portal-app--admin' : ''}`}>
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`portal-sidebar${sidebarOpen ? ' portal-sidebar--open' : ''}`}>
        <a className="portal-brand portal-brand--sidebar" href="/" aria-label="S.K TECH SERVICES home">
          <span className="portal-brand-mark">S<span>.</span>K</span>
          <span>S.K TECH SERVICES<small>{admin ? 'ADMIN CONSOLE' : 'CLIENT PORTAL'}</small></span>
        </a>
        <div className="sidebar-workspace">
          <span className="workspace-avatar">{admin ? 'SK' : displayName.split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase()}</span>
          <span><strong>{admin ? 'Admin workspace' : 'My workspace'}</strong><small>{admin ? 'S.K Tech Services' : 'Customer account'}</small></span>
          <span className="workspace-chevron">⌄</span>
        </div>
        <div className="sidebar-label">{admin ? 'MANAGEMENT' : 'WORKSPACE'}</div>
        <nav className="sidebar-nav" aria-label={admin ? 'Admin navigation' : 'Customer navigation'}>
          {navigation.map((item) => (
            <button type="button" className={section === item.id ? 'active' : ''} key={item.id} onClick={() => selectSection(item.id)}>
              <PortalIcon name={item.icon} size={18} /><span>{item.label}</span>
              {admin && item.id === 'messages' && data.messages.filter((message) => message.status === 'New').length > 0 && <span className="nav-count">{data.messages.filter((message) => message.status === 'New').length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-icon"><PortalIcon name="sparkles" size={17} /></span><strong>Need a hand?</strong><p>Our team is here when you need us.</p><a href="mailto:contact@sktechservices.in">Contact support <span>↗</span></a></div>
          <button type="button" className="sidebar-logout" onClick={handleLogout}><PortalIcon name="logout" size={17} /> Sign out</button>
          <span className="sidebar-version">S.K TECH SERVICES · DEMO PORTAL</span>
        </div>
      </aside>

      <main className="portal-main">
        <header className="portal-topbar">
          <div className="topbar-leading">
            <button type="button" className="mobile-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open dashboard navigation"><PortalIcon name="menu" /></button>
            <span className="breadcrumb">Workspace <span>/</span> {navigation.find((item) => item.id === section)?.label}</span>
          </div>
          <div className="topbar-trailing">
            <span className="topbar-demo"><i /> DEMO MODE</span>
            <span className="topbar-divider" />
            <span className="topbar-user">
              <span className="topbar-avatar">{admin ? 'SK' : displayName.split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase()}</span>
              <span><strong>{displayName}</strong><small>{admin ? 'Administrator' : 'Customer'}</small></span>
            </span>
            <button type="button" className="topbar-logout" onClick={handleLogout} aria-label="Sign out"><PortalIcon name="logout" size={17} /></button>
          </div>
        </header>

        <div className="portal-content">
          {!admin && section === 'overview' && <CustomerOverview data={data} customer={currentCustomer} setSection={selectSection} />}
          {!admin && section === 'services' && <CustomerServices data={data} customer={currentCustomer} />}
          {!admin && section === 'orders' && <CustomerOrders data={data} customer={currentCustomer} />}
          {!admin && section === 'support' && <CustomerSupport data={data} customer={currentCustomer} mutate={mutateDatabase} />}
          {!admin && section === 'settings' && <CustomerSettings customer={currentCustomer} mutate={mutateDatabase} updateAccount={updateAccount} />}

          {admin && section === 'overview' && <AdminOverview data={data} setSection={selectSection} />}
          {admin && section === 'customers' && <AdminCustomers data={data} mutate={mutateDatabase} />}
          {admin && section === 'services' && <AdminServices data={data} mutate={mutateDatabase} formOpen={serviceFormOpen} setFormOpen={setServiceFormOpen} />}
          {admin && section === 'orders' && <AdminOrders data={data} mutate={mutateDatabase} />}
          {admin && section === 'messages' && <AdminMessages data={data} mutate={mutateDatabase} />}

          <footer className="portal-footer">
            <span>© {currentYear} S.K TECH SERVICES</span>
            <span>Demo data is saved in this browser only.</span>
          </footer>
        </div>
      </main>
      <div className="demo-mode-toast"><PortalIcon name="lock" size={14} /> Demo mode — not production authentication</div>
    </div>
  )
}

function CustomerOverview({ data, customer, setSection }) {
  if (!customer) return <EmptyState title="Account not found" description="Sign out and sign in again to reload this demo account." />
  const assignments = data.subscriptions.filter((item) => item.customerId === customer.id)
  const orders = data.orders.filter((item) => item.customerId === customer.id)
  const tickets = data.supportRequests.filter((item) => item.customerId === customer.id)
  const openTickets = tickets.filter((item) => item.status !== 'Resolved').length

  return (
    <>
      <PageTitle eyebrow="YOUR CLIENT PORTAL" title={`Good to see you, ${customer.name.split(' ')[0]}.`} description="Here’s what’s happening with your projects and services." />
      <div className="welcome-panel">
        <div><span className="welcome-kicker"><i /> YOUR WORKSPACE IS UP TO DATE</span><h2>One place for everything we’re building together.</h2><p>Keep an eye on active work, find your latest order, or get in touch with our team.</p><button type="button" onClick={() => setSection('support')}>Get support <span>→</span></button></div>
        <div className="welcome-orbit"><div className="welcome-core"><span>S.K</span><small>YOUR PORTAL</small></div><i className="welcome-node welcome-node--one" /><i className="welcome-node welcome-node--two" /></div>
      </div>
      <div className="metric-grid">
        <MetricCard label="My services" value={assignments.length} note="Connected to your business" icon="box" />
        <MetricCard label="My orders" value={orders.length} note="Across all your projects" icon="receipt" tone="violet" />
        <MetricCard label="Open support requests" value={openTickets} note={openTickets ? 'We’re on it' : 'You’re all caught up'} icon="message" tone="green" />
      </div>
      <div className="dashboard-columns">
        <section className="dashboard-panel">
          <div className="panel-heading"><div><span className="panel-eyebrow">YOUR PROJECTS</span><h2>My services</h2></div><button type="button" className="panel-link" onClick={() => setSection('services')}>View all <span>→</span></button></div>
          {assignments.length ? <ServiceRows data={data} assignments={assignments.slice(0, 3)} /> : <EmptyState title="No services yet" description="Your services will appear here once they’re connected to your account." />}
        </section>
        <section className="dashboard-panel">
          <div className="panel-heading"><div><span className="panel-eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><button type="button" className="panel-link" onClick={() => setSection('orders')}>View all <span>→</span></button></div>
          {orders.length ? <OrderRows data={data} orders={orders.slice(0, 3)} /> : <EmptyState title="No orders yet" description="Orders for your account will show up here." />}
        </section>
      </div>
    </>
  )
}

function ServiceRows({ data, assignments }) {
  return <div className="compact-list">{assignments.map((assignment) => {
    const service = data.services.find((item) => item.id === assignment.serviceId)
    if (!service) return null
    return <div className="compact-row" key={assignment.id}><span className="compact-icon"><PortalIcon name="box" size={17} /></span><span className="compact-main"><strong>{service.name}</strong><small>Started {assignment.startedAt}</small></span><StatusBadge>{assignment.status}</StatusBadge></div>
  })}</div>
}

function OrderRows({ data, orders }) {
  return <div className="compact-list">{orders.map((order) => {
    const service = data.services.find((item) => item.id === order.serviceId)
    return <div className="compact-row" key={order.id}><span className="compact-icon compact-icon--receipt"><PortalIcon name="receipt" size={17} /></span><span className="compact-main"><strong>{service?.name ?? 'Service order'}</strong><small>{order.id} · {order.placedAt}</small></span><span className="compact-price">{formatCurrency(order.amount)}</span></div>
  })}</div>
}

function CustomerServices({ data, customer }) {
  const assignments = data.subscriptions.filter((item) => item.customerId === customer?.id)
  return (
    <>
      <PageTitle eyebrow="YOUR WORKSPACE" title="My services" description="Services and projects connected to your account." />
      <section className="dashboard-panel">
        {assignments.length ? <ServiceRows data={data} assignments={assignments} /> : <EmptyState title="No services assigned yet" description="When a service is connected to your account, you’ll find its progress here." />}
      </section>
    </>
  )
}

function CustomerOrders({ data, customer }) {
  const orders = data.orders.filter((item) => item.customerId === customer?.id)
  return (
    <>
      <PageTitle eyebrow="YOUR WORKSPACE" title="My orders" description="A clear view of your orders and where each one stands." />
      <section className="dashboard-panel">
        {orders.length ? <OrderTable data={data} orders={orders} /> : <EmptyState icon="receipt" title="No orders to show" description="Your orders will appear here once a project is underway." />}
      </section>
    </>
  )
}

function OrderTable({ data, orders }) {
  return <div className="table-scroll"><table><thead><tr><th>ORDER</th><th>SERVICE</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{orders.map((order) => {
    const service = data.services.find((item) => item.id === order.serviceId)
    return <tr key={order.id}><td className="table-strong">{order.id}</td><td>{service?.name ?? 'Service order'}</td><td>{order.placedAt}</td><td>{formatCurrency(order.amount)}</td><td><StatusBadge>{order.status}</StatusBadge></td></tr>
  })}</tbody></table></div>
}

function CustomerSupport({ data, customer, mutate }) {
  const [error, setError] = useState('')
  const tickets = data.supportRequests.filter((item) => item.customerId === customer?.id)

  function submitTicket(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    mutate((next) => {
      next.supportRequests.unshift({
        id: createId('SUP'),
        customerId: customer.id,
        subject: formData.get('subject'),
        description: formData.get('description'),
        createdAt: new Date().toISOString().slice(0, 10),
        status: 'Open',
        priority: 'Normal',
      })
      return next
    })
    event.currentTarget.reset()
    setError('')
  }

  return (
    <>
      <PageTitle eyebrow="WE’RE HERE TO HELP" title="Support requests" description="Ask a question, share a concern, or check on a request already in progress." />
      <section className="dashboard-panel support-create-panel">
        <div className="panel-heading"><div><span className="panel-eyebrow">START A CONVERSATION</span><h2>What can we help with?</h2></div></div>
        <form className="support-form" onSubmit={submitTicket}>
          <label>Subject<input name="subject" placeholder="A short summary" required /></label>
          <label>How can we help?<textarea name="description" rows="3" placeholder="Share a few details so our team can help." required /></label>
          {error && <p className="portal-form-error" role="alert">{error}</p>}
          <button type="submit" className="portal-action-button"><PortalIcon name="plus" size={16} /> Create support request</button>
        </form>
      </section>
      <section className="dashboard-panel">
        <div className="panel-heading"><div><span className="panel-eyebrow">YOUR HISTORY</span><h2>Previous requests</h2></div><span className="panel-count">{tickets.length} total</span></div>
        {tickets.length ? <div className="table-scroll"><table><thead><tr><th>REQUEST</th><th>CREATED</th><th>PRIORITY</th><th>STATUS</th></tr></thead><tbody>{tickets.map((ticket) => <tr key={ticket.id}><td><span className="table-strong">{ticket.subject}</span><small className="table-subtext">{ticket.id}</small></td><td>{ticket.createdAt}</td><td>{ticket.priority}</td><td><StatusBadge>{ticket.status}</StatusBadge></td></tr>)}</tbody></table></div> : <EmptyState icon="message" title="No support requests yet" description="Create a request above and it’ll appear here." />}
      </section>
    </>
  )
}

function CustomerSettings({ customer, mutate, updateAccount }) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function saveProfile(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const updatedCustomer = {
      ...customer,
      name: formData.get('name').trim(),
      phone: formData.get('phone').trim(),
    }
    mutate((next) => {
      next.customers = next.customers.map((item) => item.id === customer.id ? updatedCustomer : item)
      return next
    })
    updateAccount({ ...updatedCustomer, role: 'customer' })
    setSaved(true)
    setError('')
  }

  return (
    <>
      <PageTitle eyebrow="YOUR ACCOUNT" title="Account settings" description="Update the contact details associated with your client profile." />
      <section className="dashboard-panel settings-panel">
        <div className="panel-heading"><div><span className="panel-eyebrow">PROFILE DETAILS</span><h2>Personal information</h2></div></div>
        {customer ? <form className="settings-form" onSubmit={saveProfile}>
          <label>Full name<input name="name" defaultValue={customer.name} required /></label>
          <label>Email address<input name="email" type="email" value={customer.email} disabled /></label>
          <label>Phone number<input name="phone" type="tel" defaultValue={customer.phone} required /></label>
          {error && <p className="portal-form-error" role="alert">{error}</p>}
          <div className="settings-actions"><span role="status">{saved ? 'Your profile has been saved.' : ''}</span><button type="submit" className="portal-action-button">Save changes</button></div>
        </form> : <EmptyState title="Profile unavailable" description="Sign in again to refresh your account profile." />}
        <p className="settings-demo-note"><PortalIcon name="lock" size={15} /> Password changes aren’t available in this local demo.</p>
      </section>
    </>
  )
}

function AdminOverview({ data, setSection }) {
  const paidOrders = data.orders.filter((order) => order.paymentStatus === 'Paid')
  const revenue = paidOrders.reduce((total, order) => total + order.amount, 0)
  const openMessages = data.messages.filter((message) => message.status === 'New').length
  const recentOrders = [...data.orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt)).slice(0, 5)

  return (
    <>
      <PageTitle eyebrow="ADMIN CONSOLE" title="Your business at a glance." description="A live overview of customers, projects and incoming enquiries.">
        <button type="button" className="portal-action-button" onClick={() => setSection('messages')}><PortalIcon name="message" size={16} /> View enquiries <span className="button-count">{openMessages}</span></button>
      </PageTitle>
      <div className="metric-grid metric-grid--admin">
        <MetricCard label="Total customers" value={data.customers.length} note="Registered customer accounts" icon="users" />
        <MetricCard label="Total orders" value={data.orders.length} note="Across all customers" icon="receipt" tone="violet" />
        <MetricCard label="Total revenue" value={formatCurrency(revenue)} note="Paid orders · demo data" icon="sparkles" tone="green" />
        <MetricCard label="New enquiries" value={openMessages} note="Contact messages awaiting a reply" icon="message" tone="amber" />
      </div>
      <div className="dashboard-columns admin-dashboard-columns">
        <section className="dashboard-panel">
          <div className="panel-heading"><div><span className="panel-eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><button type="button" className="panel-link" onClick={() => setSection('orders')}>Manage orders <span>→</span></button></div>
          <div className="table-scroll"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{recentOrders.map((order) => <tr key={order.id}><td className="table-strong">{order.id}</td><td>{data.customers.find((customer) => customer.id === order.customerId)?.name ?? 'Customer'}</td><td>{formatCurrency(order.amount)}</td><td><StatusBadge>{order.status}</StatusBadge></td></tr>)}</tbody></table></div>
        </section>
        <section className="dashboard-panel quick-links-panel">
          <div className="panel-heading"><div><span className="panel-eyebrow">QUICK ACCESS</span><h2>Manage your workspace</h2></div></div>
          {[{ id: 'customers', name: 'Customer accounts', icon: 'users', detail: `${data.customers.length} profiles` }, { id: 'services', name: 'Service catalogue', icon: 'box', detail: `${data.services.length} services` }, { id: 'messages', name: 'Contact messages', icon: 'message', detail: `${openMessages} new` }].map((item) => <button className="quick-link-row" type="button" key={item.id} onClick={() => setSection(item.id)}><span className="quick-link-icon"><PortalIcon name={item.icon} size={17} /></span><span><strong>{item.name}</strong><small>{item.detail}</small></span><span className="quick-link-arrow">→</span></button>)}
        </section>
      </div>
    </>
  )
}

function AdminCustomers({ data, mutate }) {
  const [query, setQuery] = useState('')
  const customers = data.customers.filter((customer) => `${customer.name} ${customer.email} ${customer.id}`.toLowerCase().includes(query.toLowerCase()))

  function toggleStatus(customerId) {
    mutate((next) => {
      next.customers = next.customers.map((customer) => customer.id === customerId ? { ...customer, status: customer.status === 'Active' ? 'Suspended' : 'Active' } : customer)
      return next
    })
  }

  return (
    <>
      <PageTitle eyebrow="CUSTOMER MANAGEMENT" title="Your customers" description="View account activity and manage customer access." />
      <section className="dashboard-panel">
        <div className="table-toolbar"><span className="panel-count">{data.customers.length} customers</span><label className="table-search"><PortalIcon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers" /></label></div>
        <div className="table-scroll"><table><thead><tr><th>CUSTOMER</th><th>PHONE</th><th>JOINED</th><th>ORDERS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td><span className="person-cell"><span className="table-avatar">{customer.name.split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase()}</span><span><strong>{customer.name}</strong><small>{customer.email}</small></span></span></td><td>{customer.phone || '—'}</td><td>{customer.joinedAt}</td><td>{data.orders.filter((order) => order.customerId === customer.id).length}</td><td><StatusBadge>{customer.status}</StatusBadge></td><td><button className={`table-action${customer.status === 'Suspended' ? ' table-action--restore' : ''}`} type="button" onClick={() => toggleStatus(customer.id)}>{customer.status === 'Active' ? 'Suspend' : 'Reactivate'}</button></td></tr>)}</tbody></table></div>
        {!customers.length && <EmptyState icon="search" title="No customers found" description="Try searching by name, email or customer ID." />}
      </section>
    </>
  )
}

function AdminServices({ data, mutate, formOpen, setFormOpen }) {
  function addService(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    mutate((next) => {
      next.services.unshift({
        id: createId('S'),
        name: formData.get('name').trim(),
        category: formData.get('category').trim(),
        description: formData.get('description').trim(),
        price: Number(formData.get('price')),
        status: 'Active',
      })
      return next
    })
    event.currentTarget.reset()
    setFormOpen(false)
  }

  function toggleService(serviceId) {
    mutate((next) => {
      next.services = next.services.map((service) => service.id === serviceId ? { ...service, status: service.status === 'Active' ? 'Paused' : 'Active' } : service)
      return next
    })
  }

  return (
    <>
      <PageTitle eyebrow="SERVICE MANAGEMENT" title="Service catalogue" description="Manage the services customers can explore and request.">
        <button type="button" className="portal-action-button" onClick={() => setFormOpen(!formOpen)}><PortalIcon name={formOpen ? 'close' : 'plus'} size={16} /> {formOpen ? 'Close form' : 'Add service'}</button>
      </PageTitle>
      {formOpen && <section className="dashboard-panel add-service-panel"><div className="panel-heading"><div><span className="panel-eyebrow">NEW CATALOGUE ITEM</span><h2>Add a service</h2></div></div><form className="service-form" onSubmit={addService}><label>Service name<input name="name" placeholder="e.g. Mobile app development" required /></label><label>Category<input name="category" placeholder="e.g. App development" required /></label><label>Starting price (₹)<input name="price" type="number" min="0" step="500" placeholder="15000" required /></label><label className="service-form-description">Description<input name="description" placeholder="A short description of the service" required /></label><button className="portal-action-button" type="submit"><PortalIcon name="plus" size={16} /> Save service</button></form></section>}
      <section className="dashboard-panel"><div className="table-toolbar"><span className="panel-count">{data.services.length} services</span><span className="portal-quiet-note">Updates are saved in this browser demo.</span></div><div className="table-scroll"><table><thead><tr><th>SERVICE</th><th>CATEGORY</th><th>PRICE</th><th>ASSIGNED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{data.services.map((service) => <tr key={service.id}><td><span className="service-table-name"><span className="compact-icon"><PortalIcon name="box" size={16} /></span><span><strong>{service.name}</strong><small>{service.description}</small></span></span></td><td>{service.category}</td><td>{formatCurrency(service.price)}</td><td>{data.subscriptions.filter((item) => item.serviceId === service.id).length}</td><td><StatusBadge>{service.status}</StatusBadge></td><td><button className="table-action" type="button" onClick={() => toggleService(service.id)}>{service.status === 'Active' ? 'Pause' : 'Activate'}</button></td></tr>)}</tbody></table></div></section>
    </>
  )
}

function AdminOrders({ data, mutate }) {
  const [query, setQuery] = useState('')
  const orders = data.orders.filter((order) => {
    const customer = data.customers.find((item) => item.id === order.customerId)
    return `${order.id} ${customer?.name ?? ''}`.toLowerCase().includes(query.toLowerCase())
  })

  function updateOrder(orderId, status) {
    mutate((next) => {
      const order = next.orders.find((item) => item.id === orderId)
      next.orders = next.orders.map((item) => item.id === orderId ? { ...item, status } : item)
      if (order) {
        next.subscriptions = next.subscriptions.map((item) => (
          item.customerId === order.customerId && item.serviceId === order.serviceId
            ? { ...item, status }
            : item
        ))
      }
      return next
    })
  }

  return (
    <>
      <PageTitle eyebrow="ORDER MANAGEMENT" title="Orders & projects" description="Track project progress and order status across your customer base." />
      <section className="dashboard-panel"><div className="table-toolbar"><span className="panel-count">{data.orders.length} orders</span><label className="table-search"><PortalIcon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search orders" /></label></div><div className="table-scroll"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>SERVICE</th><th>DATE</th><th>AMOUNT</th><th>PAYMENT</th><th>STATUS</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td className="table-strong">{order.id}</td><td>{data.customers.find((customer) => customer.id === order.customerId)?.name ?? 'Customer'}</td><td>{data.services.find((service) => service.id === order.serviceId)?.name ?? 'Service removed'}</td><td>{order.placedAt}</td><td>{formatCurrency(order.amount)}</td><td><StatusBadge>{order.paymentStatus}</StatusBadge></td><td><select className="status-select" value={order.status} onChange={(event) => updateOrder(order.id, event.target.value)} aria-label={`Update status for ${order.id}`}><option>Pending</option><option>In progress</option><option>Completed</option><option>Cancelled</option></select></td></tr>)}</tbody></table></div>{!orders.length && <EmptyState icon="search" title="No orders found" description="Try a different search term." />}</section>
    </>
  )
}

function AdminMessages({ data, mutate }) {
  const [query, setQuery] = useState('')
  const messages = data.messages.filter((message) => `${message.name} ${message.email} ${message.service}`.toLowerCase().includes(query.toLowerCase()))

  function updateMessage(messageId, status) {
    mutate((next) => {
      next.messages = next.messages.map((message) => message.id === messageId ? { ...message, status } : message)
      return next
    })
  }

  return (
    <>
      <PageTitle eyebrow="INBOX" title="Contact messages" description="Keep up with new enquiries from your website contact form." />
      <section className="dashboard-panel"><div className="table-toolbar"><span className="panel-count">{data.messages.filter((message) => message.status === 'New').length} new messages</span><label className="table-search"><PortalIcon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" /></label></div><div className="table-scroll"><table><thead><tr><th>CONTACT</th><th>SERVICE</th><th>MESSAGE</th><th>RECEIVED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{messages.map((message) => <tr key={message.id}><td><span className="contact-table-person"><strong>{message.name}</strong><small>{message.email}</small><small>{message.phone}</small></span></td><td>{message.service}</td><td className="message-cell">{message.message}</td><td>{message.receivedAt}</td><td><StatusBadge>{message.status}</StatusBadge></td><td><button className="table-action" type="button" onClick={() => updateMessage(message.id, message.status === 'New' ? 'Replied' : 'New')}>{message.status === 'New' ? 'Mark replied' : 'Mark new'}</button></td></tr>)}</tbody></table></div>{!messages.length && <EmptyState icon="message" title="No messages found" description="Website enquiries will appear here." />}</section>
    </>
  )
}

export function CustomerDashboard() {
  return <PortalDashboard />
}

export function AdminDashboard() {
  return <PortalDashboard admin />
}
