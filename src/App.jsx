import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MarketingSite from './MarketingSite.jsx'
import { AuthProvider } from './portal/AuthContext.jsx'
import useAuth from './portal/useAuth.js'
import { CustomerLogin, CustomerSignUp } from './portal/AuthPages.jsx'
import { CustomerDashboard } from './portal/PortalDashboard.jsx'
import { AdminDashboard, AdminLogin } from './portal/AdminPortal.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'

function GuestRoute({ children }) {
  const { account } = useAuth()
  if (!account) return children
  return <Navigate to={account.role === 'admin' ? '/admin/dashboard' : '/customer'} replace />
}

function ProtectedRoute({ role, children }) {
  const { account } = useAuth()
  if (!account) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace />
  if (account.role !== role) return <Navigate to={account.role === 'admin' ? '/admin/dashboard' : '/customer'} replace />
  return children
}

function PortalRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<MarketingSite />} />
          <Route path="/login" element={<GuestRoute><CustomerLogin /></GuestRoute>} />
          <Route path="/signup" element={<GuestRoute><CustomerSignUp /></GuestRoute>} />
          <Route path="/customer" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <WhatsAppButton />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default PortalRoutes
