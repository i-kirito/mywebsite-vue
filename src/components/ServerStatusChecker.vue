<template>
  <div class="status-checker">
    <!-- 控制面板 -->
    <div class="checker-controls">
      <div class="control-left">
        <button
          class="btn"
          :class="{ checking: isChecking }"
          @click="handleCheckAll"
          :disabled="isChecking"
        >
          <span class="btn-icon">{{ isChecking ? '⏳' : '🔍' }}</span>
          {{ isChecking ? '检测中...' : '检测所有服务器' }}
        </button>
        <span v-if="lastCheckTime" class="last-check">
          上次检测: {{ formatLastCheck }}
        </span>
      </div>
      <div class="control-right">
        <label class="auto-check-toggle">
          <input
            type="checkbox"
            v-model="autoCheckEnabled"
            @change="toggleAutoCheck"
          />
          <span class="toggle-label">自动检测</span>
        </label>
      </div>
    </div>

    <!-- 检测结果概览 -->
    <div class="check-overview" v-if="lastResults">
      <div class="overview-stat online">
        <span class="stat-icon">🟢</span>
        <span class="stat-value">{{ onlineCount }}</span>
        <span class="stat-label">在线</span>
      </div>
      <div class="overview-stat offline">
        <span class="stat-icon">🔴</span>
        <span class="stat-value">{{ offlineCount }}</span>
        <span class="stat-label">离线</span>
      </div>
      <div class="overview-stat total">
        <span class="stat-icon">📊</span>
        <span class="stat-value">{{ totalChecked }}</span>
        <span class="stat-label">总检测</span>
      </div>
      <div class="overview-stat ping">
        <span class="stat-icon">📶</span>
        <span class="stat-value">{{ averagePing }}ms</span>
        <span class="stat-label">平均延迟</span>
      </div>
    </div>

    <!-- 服务器状态列表 -->
    <div class="status-list">
      <h4>◈ 官方服务器状态</h4>
      <div class="status-grid">
        <div
          v-for="server in officialServers"
          :key="'official-' + server.id"
          class="status-item"
          :class="{ checking: isChecking }"
        >
          <div class="server-info">
            <span class="server-icon">{{ server.icon }}</span>
            <div class="server-details">
              <span class="server-name">{{ server.name }}</span>
              <span class="server-game">{{ server.game }}</span>
            </div>
          </div>
          <div class="status-info">
            <span
              class="ping-badge"
              :class="getPingClass(server.ping)"
              v-if="server.ping !== undefined"
            >
              {{ server.ping >= 0 ? server.ping + 'ms' : '超时' }}
            </span>
            <span class="status-dot" :class="server.status"></span>
          </div>
        </div>
      </div>

      <h4>◈ 社区服务器状态</h4>
      <div class="status-grid">
        <div
          v-for="server in communityServers"
          :key="'community-' + server.id"
          class="status-item"
          :class="{ checking: isChecking }"
        >
          <div class="server-info">
            <span class="server-icon">{{ server.icon }}</span>
            <div class="server-details">
              <span class="server-name">{{ server.name }}</span>
              <span class="server-game">{{ server.game }}</span>
            </div>
          </div>
          <div class="status-info">
            <span
              class="ping-badge"
              :class="getPingClass(server.ping)"
              v-if="server.ping !== undefined"
            >
              {{ server.ping >= 0 ? server.ping + 'ms' : '超时' }}
            </span>
            <span class="status-dot online"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gameServers, afdianServers } from '../store/servers'
import {
  checkAllServers,
  getCheckingStatus,
  getStatusCheckConfig,
  getPingClass,
  startAutoCheck,
  stopAutoCheck
} from '../store/serverStatus'
import { showSuccess, showInfo } from '../composables/useToast'

const isChecking = ref(false)
const lastResults = ref(null)
const config = getStatusCheckConfig()
const autoCheckEnabled = ref(config.autoCheckEnabled)

const officialServers = computed(() => [...gameServers])
const communityServers = computed(() => afdianServers.filter(s => s.status === 'online'))

const lastCheckTime = computed(() => config.lastCheckTime)

const formatLastCheck = computed(() => {
  if (!lastCheckTime.value) return ''
  const date = new Date(lastCheckTime.value)
  return date.toLocaleString('zh-CN')
})

const onlineCount = computed(() => {
  if (!lastResults.value) return 0
  return [...lastResults.value.official, ...lastResults.value.community]
    .filter(r => r.isOnline).length
})

const offlineCount = computed(() => {
  if (!lastResults.value) return 0
  return [...lastResults.value.official, ...lastResults.value.community]
    .filter(r => !r.isOnline).length
})

const totalChecked = computed(() => {
  if (!lastResults.value) return 0
  return lastResults.value.totalChecked
})

const averagePing = computed(() => {
  if (!lastResults.value) return 0
  const allResults = [...lastResults.value.official, ...lastResults.value.community]
  const validPings = allResults.filter(r => r.ping > 0).map(r => r.ping)
  if (validPings.length === 0) return 0
  return Math.round(validPings.reduce((a, b) => a + b, 0) / validPings.length)
})

const handleCheckAll = async () => {
  isChecking.value = true
  showInfo('开始检测服务器状态...')

  try {
    lastResults.value = await checkAllServers()
    showSuccess(`检测完成！${onlineCount.value} 个服务器在线`)
  } catch (e) {
    console.error('检测失败:', e)
  }

  isChecking.value = false
}

const toggleAutoCheck = () => {
  if (autoCheckEnabled.value) {
    startAutoCheck()
    showSuccess('已启用自动检测')
  } else {
    stopAutoCheck()
    showInfo('已停止自动检测')
  }
}

onUnmounted(() => {
  // 组件卸载时不停止自动检测，让它在后台继续运行
})
</script>

<style scoped>
.status-checker {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.checker-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.control-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.btn.checking {
  opacity: 0.7;
  cursor: wait;
}

.last-check {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.8rem;
}

.auto-check-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.auto-check-toggle input {
  width: 18px;
  height: 18px;
  accent-color: var(--cyber-cyan);
}

.toggle-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

/* 概览统计 */
.check-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.overview-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.overview-stat.online { border-color: rgba(0, 255, 157, 0.3); }
.overview-stat.offline { border-color: rgba(255, 0, 64, 0.3); }

.overview-stat .stat-icon {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.overview-stat .stat-value {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
}

.overview-stat .stat-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

/* 状态列表 */
.status-list h4 {
  font-family: 'Orbitron', sans-serif;
  font-size: 0.9rem;
  color: var(--cyber-cyan);
  margin: 1rem 0;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0.8rem;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s;
}

.status-item.checking {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.status-item:hover {
  border-color: rgba(0, 240, 255, 0.3);
}

.server-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.server-icon {
  font-size: 1.3rem;
}

.server-details {
  display: flex;
  flex-direction: column;
}

.server-name {
  font-size: 0.9rem;
  color: #fff;
  font-weight: 500;
}

.server-game {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

.status-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.ping-badge {
  padding: 0.2rem 0.5rem;
  font-size: 0.7rem;
  font-family: 'Orbitron', sans-serif;
  border: 1px solid;
}

.ping-badge.ping-excellent {
  color: var(--cyber-green);
  border-color: var(--cyber-green);
  background: rgba(0, 255, 157, 0.1);
}

.ping-badge.ping-good {
  color: var(--cyber-cyan);
  border-color: var(--cyber-cyan);
  background: rgba(0, 240, 255, 0.1);
}

.ping-badge.ping-fair {
  color: var(--cyber-yellow);
  border-color: var(--cyber-yellow);
  background: rgba(240, 255, 0, 0.1);
}

.ping-badge.ping-poor {
  color: var(--cyber-orange);
  border-color: var(--cyber-orange);
  background: rgba(255, 107, 0, 0.1);
}

.ping-badge.ping-timeout {
  color: var(--cyber-red);
  border-color: var(--cyber-red);
  background: rgba(255, 0, 64, 0.1);
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--cyber-green);
  box-shadow: 0 0 10px var(--cyber-green);
}

.status-dot.offline {
  background: var(--cyber-red);
  box-shadow: 0 0 10px var(--cyber-red);
}

.status-dot.maintenance {
  background: var(--cyber-yellow);
  box-shadow: 0 0 10px var(--cyber-yellow);
}

@media (max-width: 600px) {
  .checker-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .control-left {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
