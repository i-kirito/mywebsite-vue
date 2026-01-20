import { ref, reactive } from 'vue'
import { gameServers, afdianServers, saveGameServers, saveAfdianServers } from './servers'

// localStorage 存储键
const STATUS_CHECK_KEY = 'cyberserver_status_check'

// 状态检测配置
const config = reactive({
  autoCheckEnabled: false,
  checkInterval: 60000, // 默认60秒检查一次
  lastCheckTime: null
})

// 检测状态
const checkingStatus = ref(false)
const checkResults = reactive({})

// 从 localStorage 加载配置
function loadConfig() {
  try {
    const saved = localStorage.getItem(STATUS_CHECK_KEY)
    if (saved) {
      const data = JSON.parse(saved)
      Object.assign(config, data)
    }
  } catch (e) {
    console.error('加载状态检测配置失败:', e)
  }
}

// 保存配置到 localStorage
function saveConfig() {
  try {
    localStorage.setItem(STATUS_CHECK_KEY, JSON.stringify({
      autoCheckEnabled: config.autoCheckEnabled,
      checkInterval: config.checkInterval,
      lastCheckTime: config.lastCheckTime
    }))
  } catch (e) {
    console.error('保存状态检测配置失败:', e)
  }
}

// 模拟检测单个服务器状态
// 在真实环境中，这里会发送实际的网络请求
async function checkServerStatus(server) {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200))

  // 模拟检测结果（90%概率在线）
  const isOnline = Math.random() > 0.1

  // 模拟延迟数据
  const ping = isOnline ? Math.floor(10 + Math.random() * 100) : -1

  return {
    serverId: server.id,
    serverType: server.submitter ? 'community' : 'official',
    isOnline,
    ping,
    checkedAt: new Date().toISOString()
  }
}

// 检测所有官方服务器
export async function checkAllOfficialServers() {
  checkingStatus.value = true
  const results = []

  for (const server of gameServers) {
    try {
      const result = await checkServerStatus(server)
      results.push(result)

      // 更新服务器状态
      server.lastCheck = result.checkedAt
      server.ping = result.ping

      // 存储检测结果
      checkResults[`official_${server.id}`] = result
    } catch (e) {
      console.error(`检测服务器 ${server.name} 失败:`, e)
    }
  }

  saveGameServers()
  checkingStatus.value = false
  config.lastCheckTime = new Date().toISOString()
  saveConfig()

  return results
}

// 检测所有社区服务器
export async function checkAllCommunityServers() {
  checkingStatus.value = true
  const results = []

  const onlineServers = afdianServers.filter(s => s.status === 'online')

  for (const server of onlineServers) {
    try {
      const result = await checkServerStatus(server)
      results.push(result)

      // 更新服务器状态
      server.lastCheck = result.checkedAt
      server.ping = result.ping

      // 存储检测结果
      checkResults[`community_${server.id}`] = result
    } catch (e) {
      console.error(`检测服务器 ${server.name} 失败:`, e)
    }
  }

  saveAfdianServers()
  checkingStatus.value = false
  config.lastCheckTime = new Date().toISOString()
  saveConfig()

  return results
}

// 检测所有服务器
export async function checkAllServers() {
  checkingStatus.value = true

  const officialResults = await checkAllOfficialServers()
  const communityResults = await checkAllCommunityServers()

  checkingStatus.value = false

  return {
    official: officialResults,
    community: communityResults,
    totalChecked: officialResults.length + communityResults.length,
    checkedAt: new Date().toISOString()
  }
}

// 检测单个服务器
export async function checkSingleServer(serverId, serverType = 'official') {
  const servers = serverType === 'official' ? gameServers : afdianServers
  const server = servers.find(s => s.id === serverId)

  if (!server) {
    return { success: false, message: '服务器不存在' }
  }

  checkingStatus.value = true

  try {
    const result = await checkServerStatus(server)

    // 更新服务器状态
    server.lastCheck = result.checkedAt
    server.ping = result.ping

    // 存储检测结果
    checkResults[`${serverType}_${serverId}`] = result

    if (serverType === 'official') {
      saveGameServers()
    } else {
      saveAfdianServers()
    }

    checkingStatus.value = false

    return { success: true, result }
  } catch (e) {
    checkingStatus.value = false
    return { success: false, message: '检测失败' }
  }
}

// 获取服务器检测结果
export function getServerCheckResult(serverId, serverType = 'official') {
  return checkResults[`${serverType}_${serverId}`] || null
}

// 获取检测状态
export function getCheckingStatus() {
  return checkingStatus.value
}

// 获取配置
export function getStatusCheckConfig() {
  return config
}

// 更新配置
export function updateStatusCheckConfig(updates) {
  Object.assign(config, updates)
  saveConfig()
}

// 格式化 ping 值
export function formatPing(ping) {
  if (ping < 0) return '超时'
  if (ping < 50) return `${ping}ms 极佳`
  if (ping < 100) return `${ping}ms 良好`
  if (ping < 200) return `${ping}ms 一般`
  return `${ping}ms 较差`
}

// 获取 ping 等级样式类
export function getPingClass(ping) {
  if (ping < 0) return 'ping-timeout'
  if (ping < 50) return 'ping-excellent'
  if (ping < 100) return 'ping-good'
  if (ping < 200) return 'ping-fair'
  return 'ping-poor'
}

// 自动检测定时器
let autoCheckTimer = null

// 启动自动检测
export function startAutoCheck() {
  if (autoCheckTimer) {
    clearInterval(autoCheckTimer)
  }

  config.autoCheckEnabled = true
  saveConfig()

  autoCheckTimer = setInterval(() => {
    checkAllServers()
  }, config.checkInterval)

  // 立即执行一次
  checkAllServers()
}

// 停止自动检测
export function stopAutoCheck() {
  if (autoCheckTimer) {
    clearInterval(autoCheckTimer)
    autoCheckTimer = null
  }

  config.autoCheckEnabled = false
  saveConfig()
}

// 初始化
loadConfig()

export default {
  checkAllServers,
  checkAllOfficialServers,
  checkAllCommunityServers,
  checkSingleServer,
  getServerCheckResult,
  getCheckingStatus,
  getStatusCheckConfig,
  updateStatusCheckConfig,
  formatPing,
  getPingClass,
  startAutoCheck,
  stopAutoCheck
}
