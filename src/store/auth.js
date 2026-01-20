import { reactive, watch } from 'vue'
import { sendWelcomeNotification, addNotification, NotificationTypes } from './notifications'

// localStorage 存储键
const USERS_KEY = 'cyberserver_users'

// 默认用户权限配置
const defaultPermissions = {
  canSubmitServer: true,    // 是否可以提交服务器
  maxServerSubmit: 3,       // 最大上架数量
  canUseAI: false,          // 是否可以使用AI功能
  canComment: true,         // 是否可以留言
  vipLevel: 0               // VIP等级 (0=普通用户, 1=VIP, 2=SVIP)
}

// 默认用户数据
const defaultUsers = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    email: 'admin@gameserver.com',
    createdAt: '2024-01-01',
    status: 'active',
    permissions: { canSubmitServer: true, maxServerSubmit: 999, canUseAI: true, canComment: true, vipLevel: 2 }
  },
  {
    id: 2,
    username: 'user1',
    password: '123456',
    role: 'user',
    email: 'user1@example.com',
    createdAt: '2024-06-15',
    status: 'active',
    permissions: { canSubmitServer: true, maxServerSubmit: 5, canUseAI: true, canComment: true, vipLevel: 1 }
  },
  {
    id: 3,
    username: 'player',
    password: '123456',
    role: 'user',
    email: 'player@example.com',
    createdAt: '2024-08-20',
    status: 'active',
    permissions: { ...defaultPermissions }
  },
  {
    id: 4,
    username: 'newuser',
    password: '123456',
    role: 'user',
    email: 'new@example.com',
    createdAt: '2025-01-15',
    status: 'pending',
    permissions: { ...defaultPermissions }
  }
]

// 从 localStorage 加载用户数据
function loadUsersFromStorage() {
  try {
    const saved = localStorage.getItem(USERS_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载用户数据失败:', e)
  }
  return [...defaultUsers]
}

// 保存用户数据到 localStorage
function saveUsersToStorage(data) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存用户数据失败:', e)
  }
}

// 模拟用户数据存储
// status: 'active' 正常, 'pending' 待审批, 'disabled' 禁用, 'rejected' 拒绝
const users = reactive(loadUsersFromStorage())

// 监听用户数据变化，自动保存
watch(
  () => [...users],
  (newUsers) => {
    saveUsersToStorage(newUsers)
  },
  { deep: true }
)

// 手动保存用户数据
export function saveUsers() {
  saveUsersToStorage([...users])
}

// 模拟账单数据
const bills = reactive([
  { id: 1, oderId: 'GS202501001', username: 'user1', plan: '标准版', amount: 99, status: 'paid', createdAt: '2025-01-10', game: 'Minecraft' },
  { id: 2, oderId: 'GS202501002', username: 'player', plan: '基础版', amount: 49, status: 'paid', createdAt: '2025-01-12', game: '幻兽帕鲁' },
  { id: 3, oderId: 'GS202501003', username: 'user1', plan: '专业版', amount: 199, status: 'pending', createdAt: '2025-01-15', game: 'ARK' }
])

// 服务套餐配置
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

// 当前用户状态
const authState = reactive({
  isLoggedIn: false,
  user: null
})

// 登录
export function login(username, password) {
  const user = users.find(u => u.username === username && u.password === password)
  if (user) {
    // 检查账户状态
    if (user.status === 'pending') {
      return { success: false, message: '您的账户正在等待管理员审批，请耐心等待' }
    }
    if (user.status === 'rejected') {
      return { success: false, message: '您的注册申请已被拒绝' }
    }
    if (user.status === 'disabled') {
      return { success: false, message: '您的账户已被禁用，请联系管理员' }
    }

    authState.isLoggedIn = true
    authState.user = { ...user }
    localStorage.setItem('auth', JSON.stringify({ isLoggedIn: true, user: authState.user }))
    return { success: true, user: authState.user }
  }
  return { success: false, message: '用户名或密码错误' }
}

// 注册 - 需要管理员审批
export function register(username, password, email, contact = '') {
  if (users.find(u => u.username === username)) {
    return { success: false, message: '用户名已存在' }
  }
  if (users.find(u => u.email === email)) {
    return { success: false, message: '邮箱已被注册' }
  }

  const newUser = {
    id: users.length + 1,
    username,
    password,
    email,
    contact, // QQ/微信/TG 联系方式
    role: 'user',
    createdAt: new Date().toISOString().split('T')[0],
    status: 'pending', // 新注册用户状态为待审批
    permissions: { ...defaultPermissions }
  }
  users.push(newUser)

  // 不自动登录，返回等待审批状态
  return { success: true, pending: true, message: '注册成功！请等待管理员审批后方可登录。' }
}

// 登出
export function logout() {
  authState.isLoggedIn = false
  authState.user = null
  localStorage.removeItem('auth')
}

// 检查登录状态
export function checkAuth() {
  const saved = localStorage.getItem('auth')
  if (saved) {
    const data = JSON.parse(saved)
    // 验证用户仍然有效
    const user = users.find(u => u.id === data.user?.id)
    if (user && user.status === 'active') {
      authState.isLoggedIn = data.isLoggedIn
      authState.user = data.user
    } else {
      // 用户不存在或已被禁用
      localStorage.removeItem('auth')
    }
  }
  return authState
}

// 获取认证状态
export function useAuth() {
  return authState
}

// 是否是管理员
export function isAdmin() {
  return authState.isLoggedIn && authState.user?.role === 'admin'
}

// 管理员功能：获取所有用户
export function getUsers() {
  return users
}

// 管理员功能：获取待审批用户
export function getPendingUsers() {
  return users.filter(u => u.status === 'pending')
}

// 管理员功能：审批用户
export function approveUser(userId) {
  const user = users.find(u => u.id === userId)
  if (user && user.status === 'pending') {
    user.status = 'active'
    // 发送欢迎通知
    sendWelcomeNotification(user.username)
    return { success: true, message: '用户已通过审批' }
  }
  return { success: false }
}

// 管理员功能：拒绝用户
export function rejectUser(userId) {
  const user = users.find(u => u.id === userId)
  if (user && user.status === 'pending') {
    user.status = 'rejected'
    return { success: true, message: '已拒绝该用户注册' }
  }
  return { success: false }
}

// 管理员功能：更新用户状态
export function updateUserStatus(userId, status) {
  const user = users.find(u => u.id === userId)
  if (user) {
    user.status = status
    return { success: true }
  }
  return { success: false }
}

// 管理员功能：删除用户
export function deleteUser(userId) {
  const index = users.findIndex(u => u.id === userId)
  if (index > -1 && users[index].role !== 'admin') {
    users.splice(index, 1)
    return { success: true }
  }
  return { success: false, message: '无法删除管理员账户' }
}

// 管理员功能：更新用户权限
export function updateUserPermissions(userId, permissions) {
  const user = users.find(u => u.id === userId)
  if (user && user.role !== 'admin') {
    user.permissions = { ...user.permissions, ...permissions }
    return { success: true }
  }
  return { success: false }
}

// 管理员功能：获取用户权限
export function getUserPermissions(userId) {
  const user = users.find(u => u.id === userId)
  return user?.permissions || { ...defaultPermissions }
}

// 获取默认权限配置
export function getDefaultPermissions() {
  return { ...defaultPermissions }
}

// 管理员功能：获取所有账单
export function getBills() {
  return bills
}

// 管理员功能：更新账单状态
export function updateBillStatus(billId, status) {
  const bill = bills.find(b => b.id === billId)
  if (bill) {
    bill.status = status
    return { success: true }
  }
  return { success: false }
}

// 管理员功能：获取服务配置
export function getServices() {
  return services
}

// 管理员功能：更新服务配置
export function updateService(serviceId, updates) {
  const service = services.find(s => s.id === serviceId)
  if (service) {
    Object.assign(service, updates)
    return { success: true }
  }
  return { success: false }
}

// 管理员功能：添加服务
export function addService(serviceData) {
  const newService = {
    id: services.length + 1,
    ...serviceData
  }
  services.push(newService)
  return { success: true, service: newService }
}

// 管理员功能：删除服务
export function deleteService(serviceId) {
  const index = services.findIndex(s => s.id === serviceId)
  if (index > -1) {
    services.splice(index, 1)
    return { success: true }
  }
  return { success: false }
}
