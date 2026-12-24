const STORAGE_KEY = 'sk-tech-services-portal-demo-v1'

export const DEMO_ADMIN_EMAIL = 'admin@sktechservices.in'
export const DEMO_ADMIN_PASSWORD_HASH = '79684c49514101d67bed841700f514f80d3631e089cd628caa528720e76dbdde'
export const DEMO_CUSTOMER_EMAIL = 'customer@sktechservices.in'
export const DEMO_CUSTOMER_PASSWORD_HASH = '39c2e13ca59b2e8e455d9b7bddc477b49dc851430b9fa73f2cfeeccef82c4b3b'

const initialData = {
  customers: [
    { id: 'C-1048', name: 'Aanya Mehta', email: DEMO_CUSTOMER_EMAIL, phone: '+91 98765 43210', status: 'Active', joinedAt: '2026-08-14', passwordHash: DEMO_CUSTOMER_PASSWORD_HASH },
    { id: 'C-1047', name: 'Rohan Shah', email: 'rohan@example.com', phone: '+91 98200 12345', status: 'Active', joinedAt: '2026-08-11' },
    { id: 'C-1046', name: 'Mira Patel', email: 'mira@example.com', phone: '+91 98100 56789', status: 'Active', joinedAt: '2026-08-08' },
    { id: 'C-1045', name: 'Arjun Rao', email: 'arjun@example.com', phone: '+91 98900 34567', status: 'Suspended', joinedAt: '2026-08-02' },
  ],
  services: [
    { id: 'S-201', name: 'Business Website', category: 'Web development', description: 'Responsive company website with a content management dashboard.', price: 24000, status: 'Active' },
    { id: 'S-202', name: 'Business Management Suite', category: 'Business software', description: 'A tailored workspace for everyday business operations.', price: 42000, status: 'Active' },
    { id: 'S-203', name: 'AI Support Assistant', category: 'AI solutions', description: 'An AI assistant configured for customer support workflows.', price: 18500, status: 'Active' },
    { id: 'S-204', name: 'CRM Setup', category: 'CRM software', description: 'Customer pipeline setup with onboarding and team training.', price: 12000, status: 'Paused' },
  ],
  subscriptions: [
    { id: 'AS-301', customerId: 'C-1048', serviceId: 'S-201', status: 'In progress', startedAt: '2026-08-15' },
    { id: 'AS-302', customerId: 'C-1048', serviceId: 'S-204', status: 'Active', startedAt: '2026-08-17' },
    { id: 'AS-303', customerId: 'C-1047', serviceId: 'S-202', status: 'Active', startedAt: '2026-08-14' },
    { id: 'AS-304', customerId: 'C-1046', serviceId: 'S-203', status: 'In progress', startedAt: '2026-08-12' },
  ],
  orders: [
    { id: 'ORD-2408', customerId: 'C-1048', serviceId: 'S-201', placedAt: '2026-08-15', amount: 24000, status: 'In progress', paymentStatus: 'Paid' },
    { id: 'ORD-2407', customerId: 'C-1047', serviceId: 'S-202', placedAt: '2026-08-14', amount: 42000, status: 'Completed', paymentStatus: 'Paid' },
    { id: 'ORD-2406', customerId: 'C-1046', serviceId: 'S-203', placedAt: '2026-08-12', amount: 18500, status: 'Pending', paymentStatus: 'Pending' },
    { id: 'ORD-2405', customerId: 'C-1048', serviceId: 'S-204', placedAt: '2026-08-10', amount: 12000, status: 'Completed', paymentStatus: 'Paid' },
  ],
  supportRequests: [
    { id: 'SUP-108', customerId: 'C-1048', subject: 'Website content update', description: 'Please help us update the services section on our website.', createdAt: '2026-08-18', status: 'Open', priority: 'Normal' },
    { id: 'SUP-107', customerId: 'C-1048', subject: 'CRM onboarding', description: 'I would like to schedule a quick CRM walkthrough.', createdAt: '2026-08-16', status: 'In progress', priority: 'Normal' },
    { id: 'SUP-106', customerId: 'C-1047', subject: 'Invoice question', description: 'Could you clarify the billing schedule for my order?', createdAt: '2026-08-15', status: 'Resolved', priority: 'Low' },
  ],
  messages: [
    { id: 'MSG-091', name: 'Neha Kulkarni', email: 'neha@example.com', phone: '+91 98111 22233', service: 'AI Solutions', message: 'We are exploring an AI assistant for customer support.', receivedAt: '2026-08-19', status: 'New' },
    { id: 'MSG-090', name: 'Dev Malhotra', email: 'dev@example.com', phone: '+91 98222 11144', service: 'Software Development', message: 'Could you share more about your software development process?', receivedAt: '2026-08-18', status: 'Replied' },
  ],
}

export async function hashPassword(password) {
  const encoded = new TextEncoder().encode(password)
  const digest = await window.crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function createId(prefix) {
  return `${prefix}-${window.crypto.randomUUID().slice(0, 8).toUpperCase()}`
}

export function readDemoData() {
  const existing = window.localStorage.getItem(STORAGE_KEY)
  if (existing) return JSON.parse(existing)

  writeDemoData(initialData)
  return structuredClone(initialData)
}

export function writeDemoData(data) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function addContactMessage({ name, email, phone, service, message }) {
  const data = readDemoData()
  data.messages.unshift({
    id: createId('MSG'),
    name,
    email,
    phone,
    service,
    message,
    receivedAt: new Date().toISOString().slice(0, 10),
    status: 'New',
  })
  writeDemoData(data)
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
