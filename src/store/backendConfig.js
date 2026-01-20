import { reactive } from 'vue'

// localStorage 存储键
const BACKEND_CONFIG_KEY = 'cyberserver_backend_config'

// 默认配置
const defaultConfig = {
  // 邮件服务配置 (SMTP)
  email: {
    enabled: false,
    smtpHost: '',
    smtpPort: 465,
    smtpSecure: true,
    smtpUser: '',
    smtpPass: '',
    fromEmail: '',
    fromName: '小A猪崽',
    // 邮件模板
    templates: {
      welcome: true,        // 欢迎邮件
      serverApproved: true, // 服务器审核通过
      serverRejected: true, // 服务器审核拒绝
      userApproved: true,   // 用户审批通过
      userRejected: true    // 用户审批拒绝
    }
  },
  // 双因素认证配置
  twoFactor: {
    enabled: false,
    issuer: '小A猪崽',
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    // 是否强制管理员开启2FA
    requireForAdmin: false,
    // 是否允许用户自行开启2FA
    allowUserEnable: true
  },
  // API 配置
  api: {
    baseUrl: '',
    timeout: 30000,
    // API 密钥（用于服务器间通信）
    apiKey: '',
    apiSecret: ''
  },
  // Webhook 配置
  webhooks: {
    enabled: false,
    // 用户注册时触发
    onUserRegister: '',
    // 用户审批时触发
    onUserApproved: '',
    // 服务器提交时触发
    onServerSubmit: '',
    // 服务器审核时触发
    onServerApproved: ''
  }
}

// 从 localStorage 加载配置
function loadConfig() {
  try {
    const saved = localStorage.getItem(BACKEND_CONFIG_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      // 深度合并默认配置和保存的配置
      return deepMerge(defaultConfig, parsed)
    }
  } catch (e) {
    console.error('加载后端配置失败:', e)
  }
  return { ...defaultConfig }
}

// 深度合并对象
function deepMerge(target, source) {
  const result = { ...target }
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key])
    } else {
      result[key] = source[key]
    }
  }
  return result
}

// 保存配置到 localStorage
function saveConfig(config) {
  try {
    localStorage.setItem(BACKEND_CONFIG_KEY, JSON.stringify(config))
  } catch (e) {
    console.error('保存后端配置失败:', e)
  }
}

// 配置状态
const config = reactive(loadConfig())

// 获取配置
export function getBackendConfig() {
  return config
}

// 获取邮件配置
export function getEmailConfig() {
  return config.email
}

// 获取双因素认证配置
export function getTwoFactorConfig() {
  return config.twoFactor
}

// 获取 API 配置
export function getApiConfig() {
  return config.api
}

// 获取 Webhook 配置
export function getWebhookConfig() {
  return config.webhooks
}

// 更新邮件配置
export function updateEmailConfig(updates) {
  Object.assign(config.email, updates)
  saveConfig(config)
  return { success: true }
}

// 更新双因素认证配置
export function updateTwoFactorConfig(updates) {
  Object.assign(config.twoFactor, updates)
  saveConfig(config)
  return { success: true }
}

// 更新 API 配置
export function updateApiConfig(updates) {
  Object.assign(config.api, updates)
  saveConfig(config)
  return { success: true }
}

// 更新 Webhook 配置
export function updateWebhookConfig(updates) {
  Object.assign(config.webhooks, updates)
  saveConfig(config)
  return { success: true }
}

// 更新全部配置
export function updateBackendConfig(updates) {
  if (updates.email) Object.assign(config.email, updates.email)
  if (updates.twoFactor) Object.assign(config.twoFactor, updates.twoFactor)
  if (updates.api) Object.assign(config.api, updates.api)
  if (updates.webhooks) Object.assign(config.webhooks, updates.webhooks)
  saveConfig(config)
  return { success: true }
}

// 重置为默认配置
export function resetBackendConfig() {
  Object.assign(config, JSON.parse(JSON.stringify(defaultConfig)))
  saveConfig(config)
  return { success: true }
}

// 测试 SMTP 连接（模拟）
export async function testSmtpConnection() {
  // 在真实环境中，这里会发送测试请求到后端
  if (!config.email.smtpHost || !config.email.smtpUser) {
    return { success: false, message: '请先填写 SMTP 配置' }
  }

  // 模拟测试
  await new Promise(resolve => setTimeout(resolve, 1000))

  return {
    success: true,
    message: 'SMTP 配置已保存，请在后端服务中验证连接'
  }
}

// 发送测试邮件（模拟）
export async function sendTestEmail(toEmail) {
  if (!config.email.enabled) {
    return { success: false, message: '邮件服务未启用' }
  }

  if (!toEmail) {
    return { success: false, message: '请输入收件人邮箱' }
  }

  // 模拟发送
  await new Promise(resolve => setTimeout(resolve, 1500))

  return {
    success: true,
    message: `测试邮件配置已保存，后端服务将发送测试邮件到 ${toEmail}`
  }
}

export default {
  getBackendConfig,
  getEmailConfig,
  getTwoFactorConfig,
  getApiConfig,
  getWebhookConfig,
  updateEmailConfig,
  updateTwoFactorConfig,
  updateApiConfig,
  updateWebhookConfig,
  updateBackendConfig,
  resetBackendConfig,
  testSmtpConnection,
  sendTestEmail
}
