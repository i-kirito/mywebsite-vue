import { reactive } from 'vue'

const defaultPermissions = {
  canSubmitServer: true,
  maxServerSubmit: 3,
  canUseAI: false,
  canComment: true,
  vipLevel: 0
}

const authState = reactive({
  isLoggedIn: false,
  user: null,
  initialized: false,
  loading: false
})

const users = reactive([])

let authRequest = null

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || data.message || `请求失败 (${response.status})`)
    error.status = response.status
    throw error
  }
  return data
}

function applyUser(user) {
  authState.user = user
  authState.isLoggedIn = Boolean(user)
  authState.initialized = true
}

function clearUser() {
  authState.user = null
  authState.isLoggedIn = false
  authState.initialized = true
  users.splice(0, users.length)
}

function normalizeUser(user) {
  return {
    ...user,
    createdAt: user.created_at || user.createdAt,
    permissions: {
      vipLevel: user.vip_level ?? user.permissions?.vipLevel ?? 0,
      canSubmitServer: Boolean(user.can_submit_server ?? user.permissions?.canSubmitServer ?? true),
      maxServerSubmit: user.max_server_submit ?? user.permissions?.maxServerSubmit ?? 3,
      canUseAI: Boolean(user.can_use_ai ?? user.permissions?.canUseAI ?? false),
      canComment: Boolean(user.can_comment ?? user.permissions?.canComment ?? true)
    }
  }
}

export async function login(username, password) {
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
    applyUser(data.user)
    return { success: true, user: data.user }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export async function register(username, password, email, contact = '') {
  try {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, email, contact })
    })
    return { success: true, pending: true, message: data.message }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export async function logout() {
  try {
    await api('/api/auth/logout', { method: 'POST' })
  } catch (error) {
    console.error('退出登录失败:', error)
  } finally {
    clearUser()
  }
}

export function checkAuth({ force = false } = {}) {
  if (!force && authState.initialized) {
    return Promise.resolve(authState)
  }
  if (authRequest) {
    return authRequest
  }

  authState.loading = true
  authRequest = api('/api/auth/me')
    .then((user) => {
      applyUser(user)
      return authState
    })
    .catch(() => {
      clearUser()
      return authState
    })
    .finally(() => {
      authState.loading = false
      authRequest = null
    })

  return authRequest
}

export function useAuth() {
  return authState
}

export function isAdmin() {
  return authState.isLoggedIn && authState.user?.role === 'admin'
}

export async function loadUsers() {
  const data = await api('/api/users')
  users.splice(0, users.length, ...data.map(normalizeUser))
  return users
}

export function getUsers() {
  return users
}

export function getPendingUsers() {
  return users.filter(user => user.status === 'pending')
}

export async function approveUser(userId) {
  try {
    await api(`/api/users/${userId}/approve`, { method: 'POST' })
    await loadUsers()
    return { success: true, message: '用户已通过审批' }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export async function rejectUser(userId) {
  try {
    await api(`/api/users/${userId}/reject`, { method: 'POST' })
    await loadUsers()
    return { success: true, message: '已拒绝该用户注册' }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export async function updateUserStatus(userId, status) {
  try {
    await api(`/api/users/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    })
    await loadUsers()
    return { success: true }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export async function deleteUser(userId) {
  try {
    await api(`/api/users/${userId}`, { method: 'DELETE' })
    await loadUsers()
    return { success: true }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export async function updateUserPermissions(userId, permissions) {
  try {
    await api(`/api/users/${userId}/permissions`, {
      method: 'PUT',
      body: JSON.stringify(permissions)
    })
    await loadUsers()
    return { success: true }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

export function getUserPermissions(userId) {
  return users.find(user => user.id === userId)?.permissions || { ...defaultPermissions }
}

export function getDefaultPermissions() {
  return { ...defaultPermissions }
}

// 演示账单与服务配置仍为前端展示数据，不参与鉴权。
const bills = reactive([
  { id: 1, oderId: 'GS202501001', username: 'user1', plan: '标准版', amount: 99, status: 'paid', createdAt: '2025-01-10', game: 'Minecraft' },
  { id: 2, oderId: 'GS202501002', username: 'player', plan: '基础版', amount: 49, status: 'paid', createdAt: '2025-01-12', game: '幻兽帕鲁' },
  { id: 3, oderId: 'GS202501003', username: 'user1', plan: '专业版', amount: 199, status: 'pending', createdAt: '2025-01-15', game: 'ARK' }
])

const services = reactive([
  {
    id: 1,
    name: '基础版',
    price: 49,
    features: ['2核 CPU', '4GB 内存', '50GB SSD存储', '10人同时在线', '基础DDoS防护', '7x24小时监控'],
    featured: false
  },
  {
    id: 2,
    name: '标准版',
    price: 99,
    features: ['4核 CPU', '8GB 内存', '100GB SSD存储', '30人同时在线', '高级DDoS防护', '自动备份', '优先技术支持'],
    featured: true
  },
  {
    id: 3,
    name: '专业版',
    price: 199,
    features: ['8核 CPU', '16GB 内存', '200GB SSD存储', '100人同时在线', '企业级DDoS防护', '每日自动备份', '专属客服', 'Mod/插件支持'],
    featured: false
  }
])

export function getBills() {
  return bills
}

export function updateBillStatus(billId, status) {
  const bill = bills.find(item => item.id === billId)
  if (bill) {
    bill.status = status
    return { success: true }
  }
  return { success: false }
}

export function getServices() {
  return services
}

export function updateService(serviceId, updates) {
  const service = services.find(item => item.id === serviceId)
  if (service) {
    Object.assign(service, updates)
    return { success: true }
  }
  return { success: false }
}

export function addService(serviceData) {
  const service = { id: services.length + 1, ...serviceData }
  services.push(service)
  return { success: true, service }
}

export function deleteService(serviceId) {
  const index = services.findIndex(item => item.id === serviceId)
  if (index > -1) {
    services.splice(index, 1)
    return { success: true }
  }
  return { success: false }
}
