<template>
  <div class="servers-page">
    <section class="page-header">
      <div class="header-bg"></div>
      <span class="section-tag">GAME SERVERS</span>
      <h1><span class="text-gradient">游戏</span>服务器</h1>
      <p>选择你喜欢的游戏服务器，登录后即可获取连接地址开始游玩</p>
    </section>

    <!-- 服务器类型切换 -->
    <section class="type-switch-section">
      <div class="type-switch">
        <button
          class="type-btn"
          :class="{ active: serverType === 'official' }"
          @click="serverType = 'official'"
        >
          <span class="type-icon">🏠</span>
          <span class="type-text">网站所有者提供</span>
          <span class="type-count">({{ filteredServers.length }})</span>
        </button>
        <button
          class="type-btn"
          :class="{ active: serverType === 'community' }"
          @click="serverType = 'community'"
        >
          <span class="type-icon">👥</span>
          <span class="type-text">社区服务提供</span>
          <span class="type-count">({{ filteredCommunityServers.length }})</span>
        </button>
      </div>
    </section>

    <!-- 筛选区 -->
    <section class="filter-section">
      <div class="filter-header">
        <span class="filter-icon">◈</span>
        <span>筛选游戏</span>
      </div>
      <div class="filter-buttons">
        <button
          class="filter-btn"
          :class="{ active: selectedGame === 'all' }"
          @click="selectedGame = 'all'"
        >
          全部
        </button>
        <button
          v-for="game in currentGameList"
          :key="game"
          class="filter-btn"
          :class="{ active: selectedGame === game }"
          @click="selectedGame = game"
        >
          {{ game }}
        </button>
      </div>
    </section>

    <!-- 官方服务器列表 -->
    <section class="servers-section" v-if="serverType === 'official'">
      <div class="section-header">
        <span class="section-tag">OFFICIAL SERVERS</span>
        <h2>在线服务器 ({{ filteredServers.length }})</h2>
      </div>

      <div class="servers-grid">
        <div class="server-card" v-for="server in filteredServers" :key="server.id" :class="{ featured: server.featured }">
          <div class="card-glow" v-if="server.featured"></div>
          <div class="server-badge" v-if="server.featured">◈ 推荐</div>

          <!-- 收藏按钮 -->
          <button
            class="favorite-btn"
            :class="{ active: checkFavorited(server.id, 'official') }"
            @click="handleToggleFavorite(server.id, 'official')"
            :title="checkFavorited(server.id, 'official') ? '取消收藏' : '收藏'"
          >
            {{ checkFavorited(server.id, 'official') ? '★' : '☆' }}
          </button>

          <div class="server-header">
            <div class="server-icon">{{ server.icon }}</div>
            <div class="server-title">
              <h3>{{ server.name }}</h3>
              <span class="server-game">{{ server.game }}</span>
            </div>
            <div class="server-status">
              <span class="status-dot" :class="server.status"></span>
              {{ server.status === 'online' ? '在线' : '维护' }}
            </div>
          </div>

          <p class="server-desc">{{ server.description }}</p>

          <div class="server-tags">
            <span class="tag" v-for="tag in server.tags" :key="tag">{{ tag }}</span>
          </div>

          <div class="server-stats">
            <div class="stat">
              <span class="stat-icon">👥</span>
              <span class="stat-value">{{ server.currentPlayers }}/{{ server.maxPlayers }}</span>
              <span class="stat-label">玩家</span>
            </div>
            <div class="stat">
              <span class="stat-icon">🎮</span>
              <span class="stat-value">{{ server.version }}</span>
              <span class="stat-label">版本</span>
            </div>
            <div class="stat rating-stat" @click="openReviewModal(server, 'official')">
              <span class="stat-icon">⭐</span>
              <span class="stat-value">{{ getServerRatingValue(server.id, 'official').toFixed(1) }}</span>
              <span class="stat-label">{{ getServerReviewCount(server.id, 'official') }}条评价</span>
            </div>
          </div>

          <!-- 服务器地址 - 需要登录 -->
          <div class="server-address" v-if="isLoggedIn">
            <div class="address-header">
              <span class="address-icon">🔗</span>
              <span>服务器地址</span>
            </div>
            <div class="address-box">
              <code>{{ server.address }}:{{ server.port }}</code>
              <button class="copy-btn" @click="copyAddress(server)">
                {{ copiedId === server.id ? '已复制!' : '复制' }}
              </button>
            </div>
          </div>

          <div class="login-prompt" v-else>
            <span class="lock-icon">🔒</span>
            <span>登录后查看服务器地址</span>
            <router-link to="/login" class="btn btn-small">立即登录</router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- 社区服务器列表 -->
    <section class="servers-section community-section" v-if="serverType === 'community'">
      <div class="section-header">
        <span class="section-tag">COMMUNITY SERVERS</span>
        <h2>社区服务器 ({{ filteredCommunityServers.length }})</h2>
      </div>

      <div class="servers-grid" v-if="filteredCommunityServers.length > 0">
        <div class="server-card community-card" v-for="server in filteredCommunityServers" :key="'community-' + server.id">
          <div class="community-badge">社区</div>

          <!-- 收藏按钮 -->
          <button
            class="favorite-btn"
            :class="{ active: checkFavorited(server.id, 'community') }"
            @click="handleToggleFavorite(server.id, 'community')"
            :title="checkFavorited(server.id, 'community') ? '取消收藏' : '收藏'"
          >
            {{ checkFavorited(server.id, 'community') ? '★' : '☆' }}
          </button>

          <div class="server-header">
            <div class="server-icon">{{ server.icon }}</div>
            <div class="server-title">
              <h3>{{ server.name }}</h3>
              <span class="server-game">{{ server.game }}</span>
            </div>
            <div class="server-status">
              <span class="status-dot online"></span>
              在线
            </div>
          </div>

          <p class="server-desc">{{ server.description }}</p>

          <!-- 社区服务器评分 -->
          <div class="server-stats community-stats">
            <div class="stat rating-stat" @click="openReviewModal(server, 'community')">
              <span class="stat-icon">⭐</span>
              <span class="stat-value">{{ getServerRatingValue(server.id, 'community').toFixed(1) }}</span>
              <span class="stat-label">{{ getServerReviewCount(server.id, 'community') }}条评价</span>
            </div>
          </div>

          <div class="community-footer">
            <span class="submitter">
              <span class="submitter-icon">👤</span>
              {{ server.submitter }}
            </span>
            <span class="submit-date">{{ server.createdAt }}</span>
          </div>
        </div>
      </div>

      <!-- 社区服务器空状态 -->
      <div class="empty-state" v-else>
        <span class="empty-icon">🎮</span>
        <p>暂无社区服务器</p>
        <router-link to="/contact" class="btn btn-small">前往提交</router-link>
      </div>
    </section>

    <!-- 提示信息 -->
    <section class="info-section">
      <div class="info-card">
        <div class="info-icon">💡</div>
        <div class="info-content">
          <h3>如何加入服务器？</h3>
          <ol>
            <li>注册并登录账号，等待管理员审核</li>
            <li>审核通过后，在此页面查看服务器地址</li>
            <li>复制服务器地址，在游戏中添加服务器</li>
            <li>连接服务器，开始游戏！</li>
          </ol>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📢</div>
        <div class="info-content">
          <h3>想要提交自己的服务器？</h3>
          <p>如果你也搭建了游戏服务器想要展示给其他玩家，可以通过爱发电提交你的服务器信息。</p>
          <router-link to="/contact" class="btn btn-small">前往提交</router-link>
        </div>
      </div>
    </section>
  </div>

  <!-- 评论模态框 -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showReviewModal" class="review-modal-overlay" @click.self="closeReviewModal">
        <div class="review-modal">
          <div class="modal-header">
            <div class="modal-server-info">
              <span class="modal-icon">{{ selectedServer?.icon }}</span>
              <div>
                <h3>{{ selectedServer?.name }}</h3>
                <span class="modal-game">{{ selectedServer?.game }}</span>
              </div>
            </div>
            <button class="close-btn" @click="closeReviewModal">✕</button>
          </div>
          <div class="modal-body">
            <ServerReviews
              v-if="selectedServer"
              :server-type="selectedServerType"
              :server-id="selectedServer.id"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAuth } from '../store/auth'
import { getServers, getAfdianServers } from '../store/servers'
import { isFavorited, toggleFavorite } from '../store/favorites'
import { getServerRating, getReviewCount } from '../store/reviews'
import { showSuccess, showInfo } from '../composables/useToast'
import ServerReviews from '../components/ServerReviews.vue'

const auth = useAuth()
const isLoggedIn = computed(() => auth.isLoggedIn)

const servers = ref([])
const communityServers = ref([])
const selectedGame = ref('all')
const serverType = ref('official')
const copiedId = ref(null)
const favoriteRefresh = ref(0) // 用于触发收藏状态刷新
const reviewRefresh = ref(0) // 用于触发评分刷新

// 评论模态框状态
const showReviewModal = ref(false)
const selectedServer = ref(null)
const selectedServerType = ref('official')

onMounted(() => {
  servers.value = getServers()
  communityServers.value = getAfdianServers().filter(s => s.status === 'online')
})

// 获取官方服务器游戏列表
const officialGameList = computed(() => {
  return [...new Set(servers.value.map(s => s.game))]
})

// 获取社区服务器游戏列表
const communityGameList = computed(() => {
  return [...new Set(communityServers.value.map(s => s.game))]
})

// 根据当前选择的服务器类型返回对应的游戏列表
const currentGameList = computed(() => {
  return serverType.value === 'official' ? officialGameList.value : communityGameList.value
})

// 切换服务器类型时重置游戏筛选
watch(serverType, () => {
  selectedGame.value = 'all'
})

// 筛选官方服务器
const filteredServers = computed(() => {
  if (selectedGame.value === 'all') {
    return servers.value
  }
  return servers.value.filter(s => s.game === selectedGame.value)
})

// 筛选社区服务器
const filteredCommunityServers = computed(() => {
  if (selectedGame.value === 'all') {
    return communityServers.value
  }
  return communityServers.value.filter(s => s.game === selectedGame.value)
})

// 复制地址
const copyAddress = async (server) => {
  const address = `${server.address}:${server.port}`
  try {
    await navigator.clipboard.writeText(address)
    copiedId.value = server.id
    setTimeout(() => {
      copiedId.value = null
    }, 2000)
  } catch (err) {
    console.error('复制失败:', err)
  }
}

// 检查是否已收藏
const checkFavorited = (serverId, type = 'official') => {
  favoriteRefresh.value // 触发响应式更新
  return isFavorited(auth.user?.username, serverId, type)
}

// 切换收藏
const handleToggleFavorite = (serverId, type = 'official') => {
  if (!isLoggedIn.value) {
    showInfo('请先登录后再收藏')
    return
  }
  const result = toggleFavorite(auth.user?.username, serverId, type)
  if (result.success) {
    favoriteRefresh.value++ // 触发刷新
    showSuccess(result.message)
  }
}

// 获取服务器评分
const getServerRatingValue = (serverId, type = 'official') => {
  reviewRefresh.value // 触发响应式
  return getServerRating(type, serverId)
}

// 获取评论数量
const getServerReviewCount = (serverId, type = 'official') => {
  reviewRefresh.value
  return getReviewCount(type, serverId)
}

// 打开评论模态框
const openReviewModal = (server, type) => {
  selectedServer.value = server
  selectedServerType.value = type
  showReviewModal.value = true
}

// 关闭评论模态框
const closeReviewModal = () => {
  showReviewModal.value = false
  selectedServer.value = null
  reviewRefresh.value++ // 刷新评分显示
}
</script>

<style scoped>
.servers-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* Page Header */
.page-header {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 4rem 3rem;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.page-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 0%, rgba(0, 240, 255, 0.1) 0%, transparent 50%);
}

.section-tag {
  display: inline-block;
  padding: 0.3rem 1rem;
  border: 1px solid rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  letter-spacing: 2px;
  margin-bottom: 1rem;
}

.page-header h1 {
  font-size: 2.5rem;
  color: #fff;
  margin-bottom: 0.5rem;
}

.text-gradient {
  background: var(--gradient-cyber);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 1.1rem;
}

/* Type Switch Section */
.type-switch-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem 2rem;
  position: relative;
}

.type-switch-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.type-switch {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.type-btn {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem 2rem;
  background: rgba(10, 10, 15, 0.8);
  border: 2px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 1rem;
}

.type-btn:hover {
  border-color: var(--cyber-cyan);
  color: #fff;
  transform: translateY(-2px);
}

.type-btn.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.2);
}

.type-btn:last-child:hover {
  border-color: var(--cyber-pink);
}

.type-btn:last-child.active {
  background: rgba(255, 0, 255, 0.1);
  border-color: var(--cyber-pink);
  color: var(--cyber-pink);
  box-shadow: 0 0 20px rgba(255, 0, 255, 0.2);
}

.type-icon {
  font-size: 1.3rem;
}

.type-text {
  font-weight: 600;
}

.type-count {
  font-family: 'Orbitron', sans-serif;
  font-size: 0.85rem;
  opacity: 0.7;
}

/* Filter Section */
.filter-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem 2rem;
  position: relative;
}

.filter-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.filter-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: var(--cyber-cyan);
  font-weight: 600;
}

.filter-icon {
  color: var(--cyber-pink);
}

.filter-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.filter-btn {
  padding: 0.6rem 1.2rem;
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.filter-btn:hover {
  border-color: var(--cyber-cyan);
  color: #fff;
}

.filter-btn.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

/* Section Header */
.section-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.section-header h2 {
  font-size: 2rem;
  color: #fff;
}

/* Servers Section */
.servers-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  position: relative;
}

.servers-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.servers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.server-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
  position: relative;
  transition: all 0.3s;
}

/* 收藏按钮 */
.favorite-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(255, 200, 0, 0.3);
  color: rgba(255, 200, 0, 0.5);
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.favorite-btn:hover {
  border-color: rgba(255, 200, 0, 0.8);
  color: rgba(255, 200, 0, 0.8);
  background: rgba(255, 200, 0, 0.1);
  transform: scale(1.1);
}

.favorite-btn.active {
  background: rgba(255, 200, 0, 0.2);
  border-color: #ffc800;
  color: #ffc800;
  text-shadow: 0 0 10px rgba(255, 200, 0, 0.5);
}

.server-card:hover {
  border-color: rgba(0, 240, 255, 0.3);
  transform: translateY(-3px);
}

.server-card.featured {
  border-color: var(--cyber-cyan);
}

.server-card.featured::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.card-glow {
  position: absolute;
  top: -50%;
  left: -50%;
  right: -50%;
  bottom: -50%;
  background: radial-gradient(circle, rgba(0, 240, 255, 0.05) 0%, transparent 70%);
  pointer-events: none;
}

.server-badge {
  position: absolute;
  top: -1px;
  right: 15px;
  background: var(--gradient-cyber);
  color: var(--cyber-bg);
  padding: 0.25rem 0.8rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.65rem;
  font-weight: 700;
}

.server-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.server-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
  flex-shrink: 0;
}

.server-title {
  flex: 1;
}

.server-title h3 {
  font-size: 1.1rem;
  color: #fff;
  margin-bottom: 0.2rem;
}

.server-game {
  font-size: 0.8rem;
  color: var(--cyber-cyan);
}

.server-status {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  color: var(--cyber-green);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: blink 2s infinite;
}

.status-dot.online {
  background: var(--cyber-green);
  box-shadow: 0 0 10px var(--cyber-green);
}

.status-dot.offline {
  background: var(--cyber-red);
  box-shadow: 0 0 10px var(--cyber-red);
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.server-desc {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.server-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.tag {
  padding: 0.25rem 0.6rem;
  background: rgba(255, 0, 255, 0.1);
  border: 1px solid rgba(255, 0, 255, 0.2);
  color: var(--cyber-pink);
  font-size: 0.75rem;
}

.server-stats {
  display: flex;
  gap: 2rem;
  padding: 1rem 0;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
  margin-bottom: 1rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stat-icon {
  font-size: 1.2rem;
}

.stat-value {
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  color: var(--cyber-cyan);
}

.stat-label {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

/* Server Address */
.server-address {
  background: rgba(0, 240, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1rem;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--cyber-cyan);
  font-size: 0.85rem;
  margin-bottom: 0.8rem;
}

.address-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(0, 0, 0, 0.3);
  padding: 0.8rem 1rem;
}

.address-box code {
  flex: 1;
  font-family: 'Orbitron', monospace;
  color: var(--cyber-green);
  font-size: 0.95rem;
  word-break: break-all;
}

.copy-btn {
  padding: 0.4rem 1rem;
  background: var(--cyber-cyan);
  border: none;
  color: var(--cyber-bg);
  cursor: pointer;
  font-weight: 600;
  font-size: 0.8rem;
  transition: all 0.3s;
}

.copy-btn:hover {
  background: #fff;
}

/* Login Prompt */
.login-prompt {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 0, 64, 0.05);
  border: 1px solid rgba(255, 0, 64, 0.2);
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
}

.lock-icon {
  font-size: 1.2rem;
}

.login-prompt .btn-small {
  margin-left: auto;
  padding: 0.4rem 1rem;
  font-size: 0.8rem;
}

/* Info Section */
.info-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.info-card {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem;
  display: flex;
  gap: 1.5rem;
  position: relative;
}

.info-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.info-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.info-content h3 {
  color: var(--cyber-cyan);
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

.info-content p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.info-content ol {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  line-height: 1.8;
  padding-left: 1.2rem;
}

.info-content ol li {
  margin-bottom: 0.3rem;
}

.btn-small {
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
}

/* Provider Badge */
.provider-badge {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 600;
  margin-right: 0.5rem;
  vertical-align: middle;
}

.provider-badge.official {
  background: rgba(0, 240, 255, 0.15);
  border: 1px solid rgba(0, 240, 255, 0.4);
  color: var(--cyber-cyan);
}

.provider-badge.community {
  background: rgba(255, 0, 255, 0.15);
  border: 1px solid rgba(255, 0, 255, 0.4);
  color: var(--cyber-pink);
}

/* Community Section */
.community-section {
  border-color: rgba(255, 0, 255, 0.2);
}

.community-section::before {
  background: linear-gradient(90deg, var(--cyber-pink), var(--cyber-purple));
}

.community-section .section-tag {
  border-color: rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
}

.community-card {
  border-color: rgba(255, 0, 255, 0.2);
}

.community-card:hover {
  border-color: rgba(255, 0, 255, 0.4);
}

.community-badge {
  position: absolute;
  top: -1px;
  right: 15px;
  background: linear-gradient(90deg, var(--cyber-pink), var(--cyber-purple));
  color: #fff;
  padding: 0.25rem 0.8rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.65rem;
  font-weight: 700;
}

.community-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 0, 255, 0.1);
  margin-top: 1rem;
}

.submitter {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
}

.submitter-icon {
  font-size: 1rem;
}

.submit-date {
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.8rem;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3rem;
  color: rgba(255, 255, 255, 0.4);
}

.empty-icon {
  font-size: 4rem;
  display: block;
  margin-bottom: 1rem;
}

.empty-state p {
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .type-switch {
    flex-direction: column;
  }

  .type-btn {
    justify-content: center;
  }

  .servers-grid {
    grid-template-columns: 1fr;
  }

  .server-stats {
    flex-direction: column;
    gap: 1rem;
  }

  .login-prompt {
    flex-direction: column;
    text-align: center;
  }

  .login-prompt .btn-small {
    margin-left: 0;
    margin-top: 0.5rem;
  }
}

/* 评分统计 */
.rating-stat {
  cursor: pointer;
  transition: all 0.3s;
}

.rating-stat:hover {
  background: rgba(255, 200, 0, 0.1);
  transform: translateY(-2px);
}

.community-stats {
  margin: 1rem 0;
  justify-content: flex-start;
}

/* 评论模态框 */
.review-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 1rem;
}

.review-modal {
  width: 100%;
  max-width: 700px;
  max-height: 90vh;
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.review-modal::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
}

.modal-server-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.modal-icon {
  font-size: 2rem;
}

.modal-server-info h3 {
  font-family: 'Orbitron', sans-serif;
  font-size: 1rem;
  color: #fff;
  margin: 0;
}

.modal-game {
  color: var(--cyber-cyan);
  font-size: 0.85rem;
}

.close-btn {
  width: 36px;
  height: 36px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}

.close-btn:hover {
  border-color: var(--cyber-red);
  color: var(--cyber-red);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

/* 模态框动画 */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .review-modal,
.modal-leave-to .review-modal {
  transform: scale(0.9);
}
</style>
