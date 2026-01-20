<template>
  <div class="notification-wrapper" ref="wrapperRef">
    <!-- 通知铃铛按钮 -->
    <button class="notification-bell" @click="toggleDropdown" :class="{ active: isOpen }">
      <span class="bell-icon">🔔</span>
      <span v-if="unreadCount > 0" class="notification-badge">
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
    </button>

    <!-- 通知下拉面板 -->
    <Transition name="dropdown">
      <div v-if="isOpen" class="notification-dropdown">
        <div class="dropdown-header">
          <h3>◈ 通知中心</h3>
          <div class="header-actions">
            <button
              v-if="unreadCount > 0"
              class="action-link"
              @click="handleMarkAllRead"
            >
              全部已读
            </button>
            <button
              v-if="notifications.length > 0"
              class="action-link danger"
              @click="handleClearAll"
            >
              清空
            </button>
          </div>
        </div>

        <div class="notification-list" v-if="notifications.length > 0">
          <div
            v-for="notification in notifications"
            :key="notification.id"
            class="notification-item"
            :class="{ unread: !notification.read, [notification.type]: true }"
            @click="handleClickNotification(notification)"
          >
            <div class="notification-icon">
              {{ getIcon(notification.type) }}
            </div>
            <div class="notification-content">
              <div class="notification-title">{{ notification.title }}</div>
              <div class="notification-message">{{ notification.message }}</div>
              <div class="notification-time">{{ formatTime(notification.createdAt) }}</div>
            </div>
            <button
              class="notification-delete"
              @click.stop="handleDelete(notification.id)"
              title="删除"
            >
              ✕
            </button>
          </div>
        </div>

        <div v-else class="empty-notifications">
          <div class="empty-icon">📭</div>
          <p>暂无通知</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../store/auth'
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  NotificationIcons,
  formatNotificationTime
} from '../store/notifications'

const router = useRouter()
const auth = useAuth()
const wrapperRef = ref(null)
const isOpen = ref(false)
const refreshKey = ref(0)

// 获取通知列表
const notifications = computed(() => {
  refreshKey.value // 触发响应式
  return getUserNotifications(auth.user?.username)
})

// 获取未读数量
const unreadCount = computed(() => {
  refreshKey.value // 触发响应式
  return getUnreadCount(auth.user?.username)
})

// 获取图标
const getIcon = (type) => {
  return NotificationIcons[type] || '📢'
}

// 格式化时间
const formatTime = (time) => {
  return formatNotificationTime(time)
}

// 切换下拉面板
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

// 点击通知
const handleClickNotification = (notification) => {
  // 标记为已读
  if (!notification.read) {
    markAsRead(auth.user?.username, notification.id)
    refreshKey.value++
  }

  // 如果有链接，跳转
  if (notification.link) {
    router.push(notification.link)
    isOpen.value = false
  }
}

// 删除通知
const handleDelete = (notificationId) => {
  deleteNotification(auth.user?.username, notificationId)
  refreshKey.value++
}

// 标记全部已读
const handleMarkAllRead = () => {
  markAllAsRead(auth.user?.username)
  refreshKey.value++
}

// 清空所有通知
const handleClearAll = () => {
  if (confirm('确定要清空所有通知吗？')) {
    clearAllNotifications(auth.user?.username)
    refreshKey.value++
  }
}

// 点击外部关闭
const handleClickOutside = (event) => {
  if (wrapperRef.value && !wrapperRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.notification-wrapper {
  position: relative;
}

.notification-bell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: transparent;
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 0;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.notification-bell:hover,
.notification-bell.active {
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.3);
}

.bell-icon {
  font-size: 1.2rem;
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  background: var(--cyber-red);
  color: #fff;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.65rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.notification-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 360px;
  max-height: 480px;
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  backdrop-filter: blur(10px);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.notification-dropdown::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.dropdown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.2rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
}

.dropdown-header h3 {
  font-family: 'Orbitron', sans-serif;
  font-size: 0.9rem;
  color: var(--cyber-cyan);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.8rem;
}

.action-link {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.75rem;
  cursor: pointer;
  transition: color 0.3s;
}

.action-link:hover {
  color: var(--cyber-cyan);
}

.action-link.danger:hover {
  color: var(--cyber-red);
}

.notification-list {
  flex: 1;
  overflow-y: auto;
  max-height: 380px;
}

.notification-item {
  display: flex;
  gap: 0.8rem;
  padding: 1rem 1.2rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.notification-item:hover {
  background: rgba(0, 240, 255, 0.05);
}

.notification-item.unread {
  background: rgba(0, 240, 255, 0.08);
}

.notification-item.unread::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--cyber-cyan);
}

/* 不同类型通知的左边框颜色 */
.notification-item.audit.unread::before {
  background: var(--cyber-yellow);
}

.notification-item.favorite.unread::before {
  background: var(--cyber-pink);
}

.notification-item.server.unread::before {
  background: var(--cyber-green);
}

.notification-item.welcome.unread::before {
  background: var(--cyber-purple);
}

.notification-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
  font-size: 1.1rem;
  flex-shrink: 0;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-weight: 600;
  color: #fff;
  font-size: 0.85rem;
  margin-bottom: 0.3rem;
}

.notification-message {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notification-time {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.7rem;
  margin-top: 0.4rem;
}

.notification-delete {
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  width: 20px;
  height: 20px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.75rem;
  cursor: pointer;
  opacity: 0;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-item:hover .notification-delete {
  opacity: 1;
}

.notification-delete:hover {
  color: var(--cyber-red);
}

.empty-notifications {
  padding: 3rem 1.5rem;
  text-align: center;
}

.empty-icon {
  font-size: 2.5rem;
  margin-bottom: 0.8rem;
  opacity: 0.5;
}

.empty-notifications p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
}

/* 下拉动画 */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.3s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 响应式 */
@media (max-width: 480px) {
  .notification-dropdown {
    position: fixed;
    top: 60px;
    right: 10px;
    left: 10px;
    width: auto;
    max-height: calc(100vh - 80px);
  }
}
</style>
