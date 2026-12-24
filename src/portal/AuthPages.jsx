import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DEMO_CUSTOMER_EMAIL } from './demoStore.js'
import useAuth from './useAuth.js'
import PortalIcon from './PortalIcons.jsx'

const currentYear = new Date().getFullYear()

function AuthFrame({ children, eyebrow, title, description, admin = false }) {
  return (
    <main className="portal-auth">
      <section className={`auth-aside${admin ? ' auth-aside--admin' : ''}`}>
        <Link className="portal-brand" to="/" aria-label="S.K TECH SERVICES home">
          <span className="portal-brand-mark">S<span>.</span>K</span>
          <span>S.K TECH SERVICES<small>YOUR DIGITAL PARTNER</small></span>
        </Link>
        <div className="auth-aside-content">
          <span className="auth-kicker"><span className="auth-kicker-dot" /> {eyebrow}</span>
          <h1>{admin ? 'Your business, in better view.' : 'Good work starts with a clear view.'}</h1>
          <p>{admin
            ? 'A focused workspace for the people behind S.K TECH SERVICES.'
            : 'Your projects, services and support — all in one place, whenever you need them.'}</p>
          <div className="auth-preview">
            <div className="auth-preview-head"><span>WORKSPACE OVERVIEW</span><span className="preview-live"><i /> DEMO</span></div>
            <div className="preview-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="auth-preview-foot"><span>LESS BUSYWORK</span><span>MORE MOMENTUM ↗</span></div>
          </div>
          <span className="auth-aside-caption">THOUGHTFUL TECHNOLOGY. BUILT AROUND YOU.</span>
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-topline">
          <Link className="auth-back" to="/">← Back to website</Link>
          <span className="auth-top-note">S.K TECH SERVICES <span>·</span> {admin ? 'ADMIN' : 'CLIENT PORTAL'}</span>
        </div>
        <div className="auth-card-wrap">
          <div className="auth-heading">
            <span className="auth-card-kicker">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {children}
          <div className="demo-notice">
            <PortalIcon name="lock" size={16} />
            <p><strong>Demo mode only.</strong> Sign-in is simulated in this browser; it is not production authentication and does not protect real data.</p>
          </div>
        </div>
        <span className="auth-copyright">© {currentYear} S.K TECH SERVICES</span>
      </section>
    </main>
  )
}

function PasswordInput({ label = 'Password', value, onChange, autoComplete = 'current-password', minLength }) {
  const [visible, setVisible] = useState(false)

  return (
    <label className="portal-field">
      <span>{label}</span>
      <span className="password-field">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          required
        />
        <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
          <PortalIcon name={visible ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </span>
    </label>
  )
}

function FormError({ children }) {
  return children ? <p className="portal-form-error" role="alert">{children}</p> : null
}

export function CustomerLogin() {
  const navigate = useNavigate()
  const { loginCustomer } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await loginCustomer(email, password)
      navigate('/customer', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthFrame
      eyebrow="WELCOME BACK"
      title="Sign in to your account"
      description="Pick up where you left off. Your workspace is just ahead."
    >
      <form className="portal-auth-form" onSubmit={handleSubmit}>
        <label className="portal-field">
          <span>Email address</span>
          <span className="field-control"><PortalIcon name="mail" size={17} /><input type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></span>
        </label>
        <PasswordInput value={password} onChange={(event) => setPassword(event.target.value)} />
        <FormError>{error}</FormError>
        <button className="portal-primary-button" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <PortalIcon name="arrow" size={16} /></button>
      </form>
      <p className="auth-switch">New to the portal? <Link to="/signup">Create an account <span>→</span></Link></p>
      <div className="demo-account-hint">
        <PortalIcon name="sparkles" size={15} />
        <span>Try the customer demo: <strong>{DEMO_CUSTOMER_EMAIL}</strong></span>
      </div>
    </AuthFrame>
  )
}

export function CustomerSignUp() {
  const navigate = useNavigate()
  const { signUpCustomer } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Those passwords do not match. Please try again.')
      return
    }

    setBusy(true)
    try {
      await signUpCustomer(form)
      navigate('/customer', { replace: true })
    } catch (signupError) {
      setError(signupError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthFrame
      eyebrow="YOUR CLIENT PORTAL"
      title="Create your account"
      description="A few details and you’ll have a home for your projects."
    >
      <form className="portal-auth-form portal-auth-form--signup" onSubmit={handleSubmit}>
        <label className="portal-field">
          <span>Your name</span>
          <span className="field-control"><PortalIcon name="user" size={17} /><input name="name" autoComplete="name" placeholder="Full name" value={form.name} onChange={updateField} required /></span>
        </label>
        <label className="portal-field">
          <span>Email address</span>
          <span className="field-control"><PortalIcon name="mail" size={17} /><input name="email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={updateField} required /></span>
        </label>
        <label className="portal-field">
          <span>Phone number</span>
          <span className="field-control"><PortalIcon name="phone" size={17} /><input name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={form.phone} onChange={updateField} required /></span>
        </label>
        <PasswordInput label="Create password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} autoComplete="new-password" minLength={8} />
        <PasswordInput label="Confirm password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} autoComplete="new-password" minLength={8} />
        <FormError>{error}</FormError>
        <button className="portal-primary-button" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <PortalIcon name="arrow" size={16} /></button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in <span>→</span></Link></p>
    </AuthFrame>
  )
}

export function AdminLogin() {
  const navigate = useNavigate()
  const { loginAdmin } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await loginAdmin(email, password)
      navigate('/admin', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthFrame
      admin
      eyebrow="ADMINISTRATOR ACCESS"
      title="Admin sign in"
      description="This separate demo workspace is not linked from the customer portal."
    >
      <form className="portal-auth-form" onSubmit={handleSubmit}>
        <label className="portal-field">
          <span>Admin email</span>
          <span className="field-control"><PortalIcon name="mail" size={17} /><input type="email" autoComplete="username" placeholder="admin@company.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></span>
        </label>
        <PasswordInput value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        <FormError>{error}</FormError>
        <button className="portal-primary-button" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in to admin'} <PortalIcon name="arrow" size={16} /></button>
      </form>
      <p className="auth-switch auth-switch--admin">Admin access is a local UI demo. Use a server-side identity provider before production.</p>
    </AuthFrame>
  )
}
