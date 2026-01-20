import { reactive, computed } from 'vue'

// localStorage 存储键
const NOTIFICATIONS_KEY = 'cyberserver_notifications'

// 通知类型
export const NotificationTypes = {
  SYSTEM: 'system',        // 系统通知
  AUDIT: 'audit',          // 审核结果
  FAVORITE: 'favorite',    // 收藏相关
  SERVER: 'server',        // 服务器状态
  WELCOME: 'welcome'       // 欢迎消息
}

// 通知图标映射
export const NotificationIcons = {
  system: '📢',
  audit: '📋',
  favorite: '⭐',
  server: '🎮',
  welcome: '👋'
}

// 从 localStorage 加载通知数据
function loadNotificationsFromStorage() {
  try {
    const saved = localStorage.getItem(NOTIFICATIONS_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载通知数据失败:', e)
  }
  return {}
}

// 保存通知数据到 localStorage
function saveNotificationsToStorage(data) {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存通知数据失败:', e)
  }
}

// 通知数据结构: { username: [notification1, notification2, ...] }
const notificationsData = reactive(loadNotificationsFromStorage())

// 获取用户通知列表
export function getUserNotifications(username) {
  if (!username) return []
  return notificationsData[username] || []
}

// 获取未读通知数量
export function getUnreadCount(username) {
  if (!username) return 0
  const notifications = notificationsData[username] || []
  return notifications.filter(n => !n.read).length
}

// 添加通知
export function addNotification(username, notification) {
  if (!username) return false

  if (!notificationsData[username]) {
    notificationsData[username] = []
  }

  const newNotification = {
    id: Date.now(),
    type: notification.type || NotificationTypes.SYSTEM,
    title: notification.title,
    message: notification.message,
    read: false,
    createdAt: new Date().toISOString(),
    link: notification.link || null,  // 可选的跳转链接
    ...notification
  }

  // 添加到开头（最新的在前面）
  notificationsData[username].unshift(newNotification)

  // 限制最大通知数量为 50
  if (notificationsData[username].length > 50) {
    notificationsData[username] = notificationsData[username].slice(0, 50)
  }

  saveNotificationsToStorage({ ...notificationsData })
  return true
}

// 标记通知为已读
export function markAsRead(username, notificationId) {
  if (!username || !notificationsData[username]) return false

  const notification = notificationsData[username].find(n => n.id === notificationId)
  if (notification) {
    notification.read = true
    saveNotificationsToStorage({ ...notificationsData })
    return true
  }
  return false
}

// 标记所有通知为已读
export function markAllAsRead(username) {
  if (!username || !notificationsData[username]) return false

  notificationsData[username].forEach(n => {
    n.read = true
  })
  saveNotificationsToStorage({ ...notificationsData })
  return true
}

// 删除通知
export function deleteNotification(username, notificationId) {
  if (!username || !notificationsData[username]) return false

  const index = notificationsData[username].findIndex(n => n.id === notificationId)
  if (index !== -1) {
    notificationsData[username].splice(index, 1)
    saveNotificationsToStorage({ ...notificationsData })
    return true
  }
  return false
}

// 清空所有通知
export function clearAllNotifications(username) {
  if (!username) return false
  notificationsData[username] = []
  saveNotificationsToStorage({ ...notificationsData })
  return true
}

// 发送系统通知（管理员用）
export function sendSystemNotification(usernames, notification) {
  usernames.forEach(username => {
    addNotification(username, {
      type: NotificationTypes.SYSTEM,
      ...notification
    })
  })
}

// 发送审核结果通知
export function sendAuditNotification(username, serverName, approved, reason = '') {
  addNotification(username, {
    type: NotificationTypes.AUDIT,
    title: approved ? '服务器审核通过' : '服务器审核未通过',
    message: approved
      ? `您的服务器「${serverName}」已通过审核，现已上线展示。`
      : `您的服务器「${serverName}」未通过审核。${reason ? `原因：${reason}` : ''}`,
    link: '/user'
  })
}

// 发送欢迎通知（新用户注册时）
export function sendWelcomeNotification(username) {
  addNotification(username, {
    type: NotificationTypes.WELCOME,
    title: '欢迎加入小A猪崽！',
    message: '感谢您的注册！您可以在这里浏览和提交游戏服务器，收藏您感兴趣的服务器。',
    link: '/features'
  })
}

// 格式化时间显示
export function formatNotificationTime(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diff = now - date

  // 小于1分钟
  if (diff < 60000) {
    return '刚刚'
  }
  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  }
  // 小于24小时
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }
  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  }
  // 超过7天显示日期
  return date.toLocaleDateString('zh-CN')
}

export default {
  NotificationTypes,
  NotificationIcons,
  getUserNotifications,
  getUnreadCount,
  addNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  sendSystemNotification,
  sendAuditNotification,
  sendWelcomeNotification,
  formatNotificationTime
}
