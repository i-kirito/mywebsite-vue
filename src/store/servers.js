import { reactive, watch } from 'vue'
import { sendAuditNotification } from './notifications'

// 默认的游戏服务器列表
const defaultGameServers = [
  {
    id: 1,
    game: 'Minecraft',
    icon: '⛏️',
    name: 'MC生存服 - 原版纯净',
    description: '1.20.4 原版生存服务器，适合休闲玩家',
    address: 'mc1.gameserver.cn',
    port: '25565',
    version: '1.20.4',
    maxPlayers: 50,
    currentPlayers: 23,
    status: 'online',
    featured: true,
    requireLogin: true,
    tags: ['原版', '生存', '休闲']
  },
  {
    id: 2,
    game: 'Minecraft',
    icon: '⛏️',
    name: 'MC模组服 - 科技整合包',
    description: 'GT新视野2整合包服务器',
    address: 'mc2.gameserver.cn',
    port: '25566',
    version: '1.12.2',
    maxPlayers: 30,
    currentPlayers: 15,
    status: 'online',
    featured: false,
    requireLogin: true,
    tags: ['模组', '科技', '整合包']
  },
  {
    id: 3,
    game: '幻兽帕鲁',
    icon: '🐉',
    name: 'Palworld 官方版本服',
    description: '最新版本幻兽帕鲁联机服务器',
    address: 'pal.gameserver.cn',
    port: '8211',
    version: 'v0.3.x',
    maxPlayers: 32,
    currentPlayers: 28,
    status: 'online',
    featured: true,
    requireLogin: true,
    tags: ['联机', '热门', 'PVE']
  },
  {
    id: 4,
    game: 'CS2',
    icon: '🔫',
    name: 'CS2 竞技训练服',
    description: '5v5 竞技匹配服务器',
    address: 'cs2.gameserver.cn',
    port: '27015',
    version: '最新',
    maxPlayers: 10,
    currentPlayers: 8,
    status: 'online',
    featured: false,
    requireLogin: true,
    tags: ['竞技', 'FPS', '5v5']
  },
  {
    id: 5,
    game: 'ARK',
    icon: '🦕',
    name: 'ARK 方舟PVE服',
    description: '仙境地图 10倍经验 无擦档',
    address: 'ark.gameserver.cn',
    port: '27017',
    version: '最新',
    maxPlayers: 70,
    currentPlayers: 35,
    status: 'online',
    featured: false,
    requireLogin: true,
    tags: ['PVE', '高倍率', '长期服']
  },
  {
    id: 6,
    game: 'Rust',
    icon: '🏝️',
    name: 'Rust 生存对战服',
    description: '5倍资源 周常擦档',
    address: 'rust.gameserver.cn',
    port: '28015',
    version: '最新',
    maxPlayers: 100,
    currentPlayers: 67,
    status: 'online',
    featured: true,
    requireLogin: true,
    tags: ['PVP', '生存', '对战']
  },
  {
    id: 7,
    game: '七日杀',
    icon: '🧟',
    name: '7 Days to Die 联机服',
    description: 'A21版本 PVE合作生存',
    address: '7d.gameserver.cn',
    port: '26900',
    version: 'A21.2',
    maxPlayers: 16,
    currentPlayers: 12,
    status: 'online',
    featured: false,
    requireLogin: true,
    tags: ['生存', '僵尸', '合作']
  },
  {
    id: 8,
    game: 'Valheim',
    icon: '⚔️',
    name: 'Valheim 英灵神殿服',
    description: '北欧神话生存冒险',
    address: 'valheim.gameserver.cn',
    port: '2456',
    version: '最新',
    maxPlayers: 10,
    currentPlayers: 6,
    status: 'online',
    featured: false,
    requireLogin: true,
    tags: ['生存', '冒险', '合作']
  }
]

// 默认的社区服务器列表
const defaultAfdianServers = [
  {
    id: 1,
    submitter: '用户A',
    game: 'Minecraft',
    icon: '⛏️',
    name: '我的世界空岛服',
    description: '空岛生存服务器，提供给爱发电赞助者',
    afdianLink: 'https://afdian.com/a/example1',
    status: 'online',
    createdAt: '2025-01-10'
  },
  {
    id: 2,
    submitter: '用户B',
    game: '幻兽帕鲁',
    icon: '🐉',
    name: 'Palworld 高倍率服',
    description: '10倍经验 不删档 长期运营',
    afdianLink: 'https://afdian.com/a/example2',
    status: 'online',
    createdAt: '2025-01-12'
  }
]

// localStorage 键名
const GAME_SERVERS_KEY = 'cyberserver_game_servers'
const AFDIAN_SERVERS_KEY = 'cyberserver_afdian_servers'

// 从 localStorage 加载数据，如果没有则使用默认值
function loadFromStorage(key, defaultValue) {
  try {
    const stored = localStorage.getItem(key)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.error('Failed to load from localStorage:', e)
  }
  return defaultValue
}

// 保存数据到 localStorage
function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save to localStorage:', e)
  }
}

// 初始化服务器数据
const initialGameServers = loadFromStorage(GAME_SERVERS_KEY, defaultGameServers)
const initialAfdianServers = loadFromStorage(AFDIAN_SERVERS_KEY, defaultAfdianServers)

// 创建响应式数据
export const gameServers = reactive(initialGameServers)
export const afdianServers = reactive(initialAfdianServers)

// 监听变化并自动保存
watch(
  () => [...gameServers],
  (newValue) => {
    saveToStorage(GAME_SERVERS_KEY, newValue)
  },
  { deep: true }
)

watch(
  () => [...afdianServers],
  (newValue) => {
    saveToStorage(AFDIAN_SERVERS_KEY, newValue)
  },
  { deep: true }
)

// 手动保存函数（用于确保立即保存）
export function saveGameServers() {
  saveToStorage(GAME_SERVERS_KEY, [...gameServers])
}

export function saveAfdianServers() {
  saveToStorage(AFDIAN_SERVERS_KEY, [...afdianServers])
}

// 重置为默认数据
export function resetToDefault() {
  gameServers.splice(0, gameServers.length, ...defaultGameServers)
  afdianServers.splice(0, afdianServers.length, ...defaultAfdianServers)
  saveGameServers()
  saveAfdianServers()
}

// 获取所有服务器
export function getServers() {
  return gameServers
}

// 获取在线服务器
export function getOnlineServers() {
  return gameServers.filter(s => s.status === 'online')
}

// 获取推荐服务器
export function getFeaturedServers() {
  return gameServers.filter(s => s.featured)
}

// 按游戏分类获取服务器
export function getServersByGame(game) {
  return gameServers.filter(s => s.game === game)
}

// 获取爱发电服务器列表
export function getAfdianServers() {
  return afdianServers
}

// 提交爱发电服务器（用户自助提交）
export function submitAfdianServer(serverData) {
  // 生成新的唯一ID
  const maxId = afdianServers.reduce((max, s) => Math.max(max, s.id), 0)
  const newServer = {
    id: maxId + 1,
    ...serverData,
    status: 'pending',
    createdAt: new Date().toISOString().split('T')[0]
  }
  afdianServers.push(newServer)
  saveAfdianServers()
  return { success: true, server: newServer }
}

// 管理员审核爱发电服务器
export function approveAfdianServer(serverId) {
  const server = afdianServers.find(s => s.id === serverId)
  if (server) {
    server.status = 'online'
    saveAfdianServers()
    // 发送审核通过通知
    if (server.submitter) {
      sendAuditNotification(server.submitter, server.name, true)
    }
    return { success: true }
  }
  return { success: false }
}

// 管理员拒绝爱发电服务器
export function rejectAfdianServer(serverId, reason = '') {
  const server = afdianServers.find(s => s.id === serverId)
  if (server) {
    server.status = 'offline'
    saveAfdianServers()
    // 发送审核拒绝通知
    if (server.submitter) {
      sendAuditNotification(server.submitter, server.name, false, reason)
    }
    return { success: true }
  }
  return { success: false }
}

// 更新社区服务器信息
export function updateAfdianServer(serverId, updates) {
  const server = afdianServers.find(s => s.id === serverId)
  if (server) {
    Object.assign(server, updates)
    saveAfdianServers()
    return { success: true }
  }
  return { success: false }
}

// 删除社区服务器
export function deleteAfdianServer(serverId) {
  const index = afdianServers.findIndex(s => s.id === serverId)
  if (index > -1) {
    afdianServers.splice(index, 1)
    saveAfdianServers()
    return { success: true }
  }
  return { success: false }
}

// 添加新服务器（管理员）
export function addServer(serverData) {
  // 生成新的唯一ID
  const maxId = gameServers.reduce((max, s) => Math.max(max, s.id), 0)
  const newServer = {
    id: maxId + 1,
    ...serverData
  }
  gameServers.push(newServer)
  saveGameServers()
  return { success: true, server: newServer }
}

// 更新服务器信息（管理员）
export function updateServer(serverId, updates) {
  const server = gameServers.find(s => s.id === serverId)
  if (server) {
    Object.assign(server, updates)
    saveGameServers()
    return { success: true }
  }
  return { success: false }
}

// 删除服务器（管理员）
export function deleteServer(serverId) {
  const index = gameServers.findIndex(s => s.id === serverId)
  if (index > -1) {
    gameServers.splice(index, 1)
    saveGameServers()
    return { success: true }
  }
  return { success: false }
}
