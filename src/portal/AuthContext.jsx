import { useState } from 'react'
import AuthContext from './authContext.js'
import {
  createId,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD_HASH,
  hashPassword,
  readDemoData,
  writeDemoData,
} from './demoStore.js'

const SESSION_KEY = 'sk-tech-services-portal-session'

function saveSession(user) {
  const session = {
    role: user.role,
    email: user.email,
    name: user.name,
    id: user.id,
  }
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

function getSession() {
  const saved = window.sessionStorage.getItem(SESSION_KEY)
  return saved ? JSON.parse(saved) : null
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(getSession)

  async function loginCustomer(email, password) {
    const data = readDemoData()
    const normalizedEmail = email.trim().toLowerCase()
    const customer = data.customers.find((item) => item.email.toLowerCase() === normalizedEmail)
    const passwordHash = await hashPassword(password)

    if (!customer || customer.status !== 'Active' || customer.passwordHash !== passwordHash) {
      throw new Error('Those sign-in details did not match an active customer account.')
    }

    const session = saveSession({ ...customer, role: 'customer' })
    setAccount(session)
  }

  async function signUpCustomer({ name, email, phone, password }) {
    const data = readDemoData()
    const normalizedEmail = email.trim().toLowerCase()

    if (data.customers.some((item) => item.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account already exists for that email. Try signing in instead.')
    }

    const customer = {
      id: createId('C'),
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      status: 'Active',
      joinedAt: new Date().toISOString().slice(0, 10),
      passwordHash: await hashPassword(password),
    }
    data.customers.push(customer)
    writeDemoData(data)

    const session = saveSession({ ...customer, role: 'customer' })
    setAccount(session)
  }

  async function loginAdmin(email, password) {
    const normalizedEmail = email.trim().toLowerCase()
    const passwordHash = await hashPassword(password)

    if (normalizedEmail !== DEMO_ADMIN_EMAIL || passwordHash !== DEMO_ADMIN_PASSWORD_HASH) {
      throw new Error('Admin sign-in failed. Check the demo admin credentials.')
    }

    const session = saveSession({
      id: 'admin-demo',
      name: 'S.K. Administrator',
      email: DEMO_ADMIN_EMAIL,
      role: 'admin',
    })
    setAccount(session)
  }

  function updateAccount(user) {
    const session = saveSession(user)
    setAccount(session)
  }

  function logout() {
    window.sessionStorage.removeItem(SESSION_KEY)
    setAccount(null)
  }

  return (
    <AuthContext.Provider
      value={{
        account,
        loginCustomer,
        signUpCustomer,
        loginAdmin,
        updateAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
