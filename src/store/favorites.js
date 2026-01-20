import { reactive, watch } from 'vue'

// localStorage 存储键
const FAVORITES_KEY = 'cyberserver_favorites'

// 从 localStorage 加载收藏数据
function loadFavoritesFromStorage() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载收藏数据失败:', e)
  }
  return {}
}

// 保存收藏数据到 localStorage
function saveFavoritesToStorage(data) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存收藏数据失败:', e)
  }
}

// 收藏数据结构: { username: [serverId1, serverId2, ...] }
const favoritesData = reactive(loadFavoritesFromStorage())

// 监听变化，自动保存
watch(
  () => ({ ...favoritesData }),
  (newData) => {
    saveFavoritesToStorage(newData)
  },
  { deep: true }
)

// 获取用户收藏列表
export function getUserFavorites(username) {
  if (!username) return []
  return favoritesData[username] || []
}

// 检查服务器是否已收藏
export function isFavorited(username, serverId, serverType = 'official') {
  if (!username) return false
  const favorites = favoritesData[username] || []
  const key = `${serverType}_${serverId}`
  return favorites.includes(key)
}

// 添加收藏
export function addFavorite(username, serverId, serverType = 'official') {
  if (!username) return { success: false, message: '请先登录' }

  if (!favoritesData[username]) {
    favoritesData[username] = []
  }

  const key = `${serverType}_${serverId}`

  if (favoritesData[username].includes(key)) {
    return { success: false, message: '已经收藏过了' }
  }

  favoritesData[username].push(key)
  saveFavoritesToStorage({ ...favoritesData })

  return { success: true, message: '收藏成功' }
}

// 取消收藏
export function removeFavorite(username, serverId, serverType = 'official') {
  if (!username) return { success: false, message: '请先登录' }

  if (!favoritesData[username]) {
    return { success: false, message: '未找到收藏记录' }
  }

  const key = `${serverType}_${serverId}`
  const index = favoritesData[username].indexOf(key)

  if (index === -1) {
    return { success: false, message: '未找到收藏记录' }
  }

  favoritesData[username].splice(index, 1)
  saveFavoritesToStorage({ ...favoritesData })

  return { success: true, message: '已取消收藏' }
}

// 切换收藏状态
export function toggleFavorite(username, serverId, serverType = 'official') {
  if (isFavorited(username, serverId, serverType)) {
    return removeFavorite(username, serverId, serverType)
  } else {
    return addFavorite(username, serverId, serverType)
  }
}

// 获取收藏数量
export function getFavoriteCount(username) {
  if (!username) return 0
  return (favoritesData[username] || []).length
}

// 获取所有收藏数据（管理员用）
export function getAllFavorites() {
  return favoritesData
}

export default {
  getUserFavorites,
  isFavorited,
  addFavorite,
  removeFavorite,
  toggleFavorite,
  getFavoriteCount
}
