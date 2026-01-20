// 游戏图标映射
export const gameIcons = {
  'Minecraft': '⛏️',
  '幻兽帕鲁': '🐉',
  'CS2': '🔫',
  'ARK': '🦕',
  'Rust': '🏝️',
  '七日杀': '🧟',
  'Valheim': '⚔️',
  '泰拉瑞亚': '⭐',
  '饥荒': '🔥',
  '其他': '🎮'
}

// 获取游戏图标
export function getGameIcon(game) {
  return gameIcons[game] || '🎮'
}

// 支持的游戏列表
export const supportedGames = [
  { name: 'Minecraft', icon: '⛏️' },
  { name: '幻兽帕鲁', icon: '🐉' },
  { name: 'CS2', icon: '🔫' },
  { name: 'ARK', icon: '🦕' },
  { name: 'Rust', icon: '🏝️' },
  { name: '七日杀', icon: '🧟' },
  { name: 'Valheim', icon: '⚔️' },
  { name: '泰拉瑞亚', icon: '⭐' },
  { name: '饥荒', icon: '🔥' }
]

// 游戏选项列表（用于下拉选择）
export const gameOptions = [
  'Minecraft',
  '幻兽帕鲁',
  'CS2',
  'ARK',
  'Rust',
  '七日杀',
  'Valheim',
  '泰拉瑞亚',
  '饥荒',
  '其他'
]

// 服务器状态文本映射
export const serverStatusText = {
  'online': '已上线',
  'pending': '待审核',
  'offline': '已下线',
  'maintenance': '维护中'
}

// 获取服务器状态文本
export function getServerStatusText(status) {
  return serverStatusText[status] || status
}

// 用户状态文本映射
export const userStatusText = {
  'active': '正常',
  'pending': '待审批',
  'disabled': '已禁用',
  'rejected': '已拒绝'
}

// 获取用户状态文本
export function getUserStatusText(status) {
  return userStatusText[status] || status
}

// VIP 等级文本映射
export const vipLevelText = {
  0: '普通用户',
  1: 'VIP',
  2: 'SVIP'
}

// 获取 VIP 等级文本
export function getVipLevelText(level) {
  return vipLevelText[level] || '普通用户'
}
