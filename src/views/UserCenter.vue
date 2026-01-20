<template>
  <div class="user-center">
    <div class="user-header">
      <div class="header-content">
        <div class="header-left">
          <div class="user-avatar" :class="avatarStyle">
            {{ auth.user?.username?.charAt(0).toUpperCase() }}
          </div>
          <div>
            <h1>用户中心</h1>
            <p>欢迎, <span class="highlight">{{ auth.user?.username }}</span></p>
          </div>
        </div>
        <div class="header-stats">
          <div class="mini-stat">
            <span class="mini-stat-value">{{ myServers.length }}</span>
            <span class="mini-stat-label">我的服务器</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-value">{{ pendingCount }}</span>
            <span class="mini-stat-label">待审核</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-value">{{ onlineCount }}</span>
            <span class="mini-stat-label">已上线</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-value">{{ favoriteCount }}</span>
            <span class="mini-stat-label">收藏</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 标签切换 -->
    <div class="user-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span>{{ tab.name }}</span>
      </button>
    </div>

    <!-- 我的服务器 -->
    <section v-if="activeTab === 'servers'" class="user-section">
      <div class="section-header">
        <h2>◈ 我的服务器</h2>
        <button class="btn" @click="showAddServer = true" v-if="canSubmitMore">
          + 提交新服务器
        </button>
        <span v-else class="limit-tip">已达上限 ({{ myServers.length }}/{{ maxServerSubmit }})</span>
      </div>

      <div v-if="myServers.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <p>您还没有提交过服务器</p>
        <button class="btn" @click="showAddServer = true" v-if="canSubmitMore">提交第一个服务器</button>
      </div>

      <div v-else class="servers-grid">
        <div
          class="server-card"
          v-for="server in myServers"
          :key="server.id"
          :class="{ 'pending': server.status === 'pending', 'offline': server.status === 'offline' }"
        >
          <div class="server-status-badge" :class="server.status">
            {{ getStatusText(server.status) }}
          </div>

          <div class="server-header">
            <span class="server-icon-large">{{ server.icon }}</span>
            <div class="server-main-info">
              <h3>{{ server.name }}</h3>
              <span class="server-game">{{ server.game }}</span>
            </div>
          </div>

          <div class="server-desc">{{ server.description }}</div>

          <div class="server-details">
            <div class="detail-row" v-if="server.address">
              <span class="detail-label">地址</span>
              <span class="detail-value">{{ server.address }}{{ server.port ? ':' + server.port : '' }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">提交时间</span>
              <span class="detail-value">{{ server.createdAt }}</span>
            </div>
          </div>

          <div class="server-actions">
            <button class="action-btn edit" @click="openEditModal(server)">
              编辑
            </button>
            <button class="action-btn danger" @click="handleDeleteServer(server.id)">
              删除
            </button>
          </div>

          <div class="review-tip" v-if="server.status === 'pending'">
            <span class="tip-icon">⏳</span>
            服务器正在等待管理员审核
          </div>
        </div>
      </div>
    </section>

    <!-- 我的收藏 -->
    <section v-if="activeTab === 'favorites'" class="user-section">
      <div class="section-header">
        <h2>◈ 我的收藏</h2>
        <router-link to="/features" class="btn btn-outline">浏览更多服务器</router-link>
      </div>

      <div v-if="myFavorites.length === 0" class="empty-state">
        <div class="empty-icon">⭐</div>
        <p>您还没有收藏任何服务器</p>
        <router-link to="/features" class="btn">去收藏服务器</router-link>
      </div>

      <div v-else class="servers-grid">
        <div
          class="server-card favorite-card"
          v-for="server in myFavorites"
          :key="server.serverType + '-' + server.id"
        >
          <div class="favorite-type-badge" :class="server.serverType">
            {{ server.serverType === 'official' ? '官方' : '社区' }}
          </div>

          <div class="server-header">
            <span class="server-icon-large">{{ server.icon }}</span>
            <div class="server-main-info">
              <h3>{{ server.name }}</h3>
              <span class="server-game">{{ server.game }}</span>
            </div>
          </div>

          <div class="server-desc">{{ server.description }}</div>

          <div class="server-details" v-if="server.serverType === 'official'">
            <div class="detail-row">
              <span class="detail-label">玩家</span>
              <span class="detail-value">{{ server.currentPlayers }}/{{ server.maxPlayers }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">版本</span>
              <span class="detail-value">{{ server.version }}</span>
            </div>
          </div>

          <div class="server-actions">
            <router-link to="/features" class="action-btn view">
              查看详情
            </router-link>
            <button class="action-btn danger" @click="handleRemoveFavorite(server.id, server.serverType)">
              取消收藏
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 账户设置 -->
    <section v-if="activeTab === 'account'" class="user-section">
      <div class="section-header">
        <h2>◈ 账户信息</h2>
      </div>

      <div class="account-info">
        <div class="info-card">
          <h3>基本信息</h3>
          <div class="info-item">
            <span class="info-label">用户名</span>
            <span class="info-value">{{ auth.user?.username }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">邮箱</span>
            <span class="info-value">{{ auth.user?.email }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">注册时间</span>
            <span class="info-value">{{ auth.user?.createdAt || '未知' }}</span>
          </div>
        </div>

        <div class="info-card">
          <h3>权限信息</h3>
          <div class="info-item">
            <span class="info-label">VIP等级</span>
            <span class="info-value vip" :class="'vip-' + (auth.user?.permissions?.vipLevel || 0)">
              {{ getVipText(auth.user?.permissions?.vipLevel) }}
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">服务器上限</span>
            <span class="info-value">{{ maxServerSubmit }} 个</span>
          </div>
          <div class="info-item">
            <span class="info-label">AI助手</span>
            <span class="info-value" :class="auth.user?.permissions?.canUseAI ? 'enabled' : 'disabled'">
              {{ auth.user?.permissions?.canUseAI ? '已启用' : '未启用' }}
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">留言权限</span>
            <span class="info-value" :class="auth.user?.permissions?.canComment ? 'enabled' : 'disabled'">
              {{ auth.user?.permissions?.canComment ? '已启用' : '未启用' }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- 添加/编辑服务器弹窗 -->
    <div class="modal" v-if="showAddServer || showEditServer" @click.self="closeModal">
      <div class="modal-content">
        <h3>◈ {{ showEditServer ? '编辑服务器' : '提交新服务器' }}</h3>

        <div v-if="showEditServer" class="edit-warning">
          <span class="warning-icon">⚠️</span>
          修改后需要重新审核，服务器将暂时下线
        </div>

        <div class="form-group">
          <label>游戏类型 *</label>
          <select v-model="serverForm.game">
            <option value="Minecraft">Minecraft</option>
            <option value="幻兽帕鲁">幻兽帕鲁</option>
            <option value="CS2">CS2</option>
            <option value="ARK">ARK</option>
            <option value="Rust">Rust</option>
            <option value="七日杀">七日杀</option>
            <option value="Valheim">Valheim</option>
            <option value="泰拉瑞亚">泰拉瑞亚</option>
            <option value="饥荒">饥荒联机版</option>
            <option value="其他">其他</option>
          </select>
        </div>
        <div class="form-group">
          <label>服务器名称 *</label>
          <input v-model="serverForm.name" placeholder="如：我的生存服">
        </div>
        <div class="form-group">
          <label>服务器简介 *</label>
          <textarea v-model="serverForm.description" placeholder="描述你的服务器特点..."></textarea>
        </div>
        <div class="form-row">
          <div class="form-group half">
            <label>服务器地址</label>
            <input v-model="serverForm.address" placeholder="play.example.com">
          </div>
          <div class="form-group half">
            <label>端口</label>
            <input v-model="serverForm.port" placeholder="25565">
          </div>
        </div>
        <div class="form-group">
          <label>联系方式</label>
          <input v-model="serverForm.contact" placeholder="QQ群号、Discord等">
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" @click="closeModal">取消</button>
          <button class="btn" @click="handleSubmit">
            {{ showEditServer ? '保存修改' : '提交审核' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../store/auth'
import { afdianServers, saveAfdianServers, deleteAfdianServer } from '../store/servers'
import { getSiteConfig } from '../store/siteConfig'
import { gameIcons, getGameIcon, getServerStatusText, getVipLevelText } from '../store/constants'
import { showSuccess, showError, showWarning } from '../composables/useToast'
import { getUserFavorites, removeFavorite } from '../store/favorites'
import { getServers, getAfdianServers as getAllAfdianServers } from '../store/servers'

const router = useRouter()
const auth = useAuth()
const siteConfig = getSiteConfig()

// 检查登录状态
onMounted(() => {
  if (!auth.isLoggedIn) {
    router.push('/login')
  }
})

const tabs = [
  { id: 'servers', name: '我的服务器', icon: '🎮' },
  { id: 'favorites', name: '我的收藏', icon: '⭐' },
  { id: 'account', name: '账户设置', icon: '👤' }
]

const activeTab = ref('servers')
const showAddServer = ref(false)
const showEditServer = ref(false)
const editingServerId = ref(null)
const favoriteRefresh = ref(0)

// 头像样式
const avatarStyle = computed(() => siteConfig.avatarStyle || 'cyber')

// 用户权限
const maxServerSubmit = computed(() => auth.user?.permissions?.maxServerSubmit || 3)

// 获取用户自己的服务器
const myServers = computed(() => {
  return afdianServers.filter(s => s.submitter === auth.user?.username)
})

// 获取收藏的服务器
const myFavorites = computed(() => {
  favoriteRefresh.value // 触发响应式更新
  const favorites = getUserFavorites(auth.user?.username)
  const officialServers = getServers()
  const communityServers = getAllAfdianServers().filter(s => s.status === 'online')

  return favorites.map(key => {
    const [type, id] = key.split('_')
    const serverId = parseInt(id)

    if (type === 'official') {
      const server = officialServers.find(s => s.id === serverId)
      return server ? { ...server, serverType: 'official' } : null
    } else {
      const server = communityServers.find(s => s.id === serverId)
      return server ? { ...server, serverType: 'community' } : null
    }
  }).filter(Boolean)
})

const pendingCount = computed(() => myServers.value.filter(s => s.status === 'pending').length)
const onlineCount = computed(() => myServers.value.filter(s => s.status === 'online').length)
const favoriteCount = computed(() => myFavorites.value.length)

// 是否还能提交更多服务器
const canSubmitMore = computed(() => {
  return myServers.value.length < maxServerSubmit.value
})

// 服务器表单
const serverForm = reactive({
  game: 'Minecraft',
  name: '',
  description: '',
  address: '',
  port: '',
  contact: ''
})

const getStatusText = getServerStatusText
const getVipText = getVipLevelText

// 打开编辑弹窗
const openEditModal = (server) => {
  editingServerId.value = server.id
  serverForm.game = server.game
  serverForm.name = server.name
  serverForm.description = server.description
  serverForm.address = server.address || ''
  serverForm.port = server.port || ''
  serverForm.contact = server.contact || ''
  showEditServer.value = true
}

// 关闭弹窗
const closeModal = () => {
  showAddServer.value = false
  showEditServer.value = false
  editingServerId.value = null
  // 重置表单
  serverForm.game = 'Minecraft'
  serverForm.name = ''
  serverForm.description = ''
  serverForm.address = ''
  serverForm.port = ''
  serverForm.contact = ''
}

// 提交表单
const handleSubmit = () => {
  if (!serverForm.name.trim()) {
    showWarning('请输入服务器名称')
    return
  }
  if (!serverForm.description.trim()) {
    showWarning('请输入服务器简介')
    return
  }

  if (showEditServer.value) {
    // 编辑模式 - 更新服务器并设为待审核
    const server = afdianServers.find(s => s.id === editingServerId.value)
    if (server) {
      server.game = serverForm.game
      server.icon = getGameIcon(serverForm.game)
      server.name = serverForm.name
      server.description = serverForm.description
      server.address = serverForm.address
      server.port = serverForm.port
      server.contact = serverForm.contact
      server.status = 'pending' // 修改后重新审核
      server.updatedAt = new Date().toLocaleString('zh-CN')
      saveAfdianServers()
      showSuccess('服务器信息已更新，等待管理员重新审核')
    }
  } else {
    // 新增模式
    const newServer = {
      id: Date.now(),
      game: serverForm.game,
      icon: getGameIcon(serverForm.game),
      name: serverForm.name,
      description: serverForm.description,
      address: serverForm.address,
      port: serverForm.port,
      contact: serverForm.contact,
      submitter: auth.user?.username,
      status: 'pending',
      createdAt: new Date().toLocaleString('zh-CN')
    }
    afdianServers.push(newServer)
    saveAfdianServers()
    showSuccess('服务器已提交，等待管理员审核')
  }

  closeModal()
}

// 删除服务器
const handleDeleteServer = (serverId) => {
  if (confirm('确定要删除这个服务器吗？')) {
    deleteAfdianServer(serverId)
  }
}

// 取消收藏
const handleRemoveFavorite = (serverId, serverType) => {
  const result = removeFavorite(auth.user?.username, serverId, serverType)
  if (result.success) {
    favoriteRefresh.value++
    showSuccess('已取消收藏')
  }
}
</script>

<style scoped>
.user-center {
  max-width: 1200px;
  margin: 0 auto;
}

.user-header {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem;
  margin-bottom: 2rem;
  position: relative;
}

.user-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-avatar {
  width: 70px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Orbitron', sans-serif;
  font-size: 1.8rem;
  font-weight: 700;
}

.user-avatar.cyber {
  background: rgba(0, 240, 255, 0.1);
  border: 2px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
}

.user-avatar.gradient {
  background: linear-gradient(135deg, var(--cyber-cyan), var(--cyber-pink));
  color: #fff;
}

.user-avatar.simple {
  background: rgba(100, 100, 100, 0.3);
  border: 1px solid rgba(100, 100, 100, 0.5);
  color: #fff;
  border-radius: 50%;
}

.user-header h1 {
  font-size: 1.8rem;
  color: #fff;
  margin-bottom: 0.3rem;
}

.user-header p {
  color: rgba(255, 255, 255, 0.5);
}

.user-header .highlight {
  color: var(--cyber-cyan);
}

.header-stats {
  display: flex;
  gap: 1.5rem;
}

.mini-stat {
  text-align: center;
  padding: 0.5rem 1rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.mini-stat-value {
  display: block;
  font-family: 'Orbitron', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--cyber-cyan);
}

.mini-stat-label {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.5);
}

.user-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.user-tabs button {
  padding: 1rem 1.5rem;
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-tabs button:hover {
  border-color: var(--cyber-cyan);
}

.user-tabs button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.tab-icon {
  font-size: 1rem;
}

.user-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem;
  position: relative;
}

.user-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  font-size: 1.3rem;
  color: var(--cyber-cyan);
}

.limit-tip {
  color: var(--cyber-yellow);
  font-size: 0.9rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 1.5rem;
}

.servers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.server-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
  position: relative;
}

.server-card.pending {
  border-color: rgba(240, 255, 0, 0.3);
}

.server-card.offline {
  border-color: rgba(255, 0, 64, 0.3);
  opacity: 0.7;
}

.server-status-badge {
  position: absolute;
  top: 0;
  right: 15px;
  padding: 0.25rem 0.8rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.65rem;
  font-weight: 700;
}

.server-status-badge.online {
  background: var(--cyber-green);
  color: #000;
}

.server-status-badge.pending {
  background: var(--cyber-yellow);
  color: #000;
}

.server-status-badge.offline {
  background: var(--cyber-red);
  color: #fff;
}

.server-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.server-icon-large {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.server-main-info h3 {
  color: #fff;
  font-size: 1.1rem;
  margin-bottom: 0.2rem;
}

.server-game {
  color: var(--cyber-cyan);
  font-size: 0.85rem;
}

.server-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.server-details {
  margin-bottom: 1rem;
  padding: 0.8rem;
  background: rgba(0, 0, 0, 0.3);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 0.3rem 0;
}

.detail-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.8rem;
}

.detail-value {
  color: var(--cyber-cyan);
  font-size: 0.8rem;
}

.server-actions {
  display: flex;
  gap: 0.8rem;
}

.action-btn {
  flex: 1;
  padding: 0.6rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.3s;
}

.action-btn:hover {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.action-btn.danger {
  border-color: var(--cyber-red);
  color: var(--cyber-red);
}

.action-btn.danger:hover {
  background: var(--cyber-red);
  color: #fff;
}

.action-btn.view {
  text-decoration: none;
  text-align: center;
}

/* 收藏卡片样式 */
.favorite-card {
  border-color: rgba(255, 200, 0, 0.2);
}

.favorite-card:hover {
  border-color: rgba(255, 200, 0, 0.4);
}

.favorite-type-badge {
  position: absolute;
  top: 0;
  right: 15px;
  padding: 0.25rem 0.8rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.65rem;
  font-weight: 700;
}

.favorite-type-badge.official {
  background: var(--cyber-cyan);
  color: #000;
}

.favorite-type-badge.community {
  background: var(--cyber-pink);
  color: #fff;
}

.review-tip {
  margin-top: 1rem;
  padding: 0.8rem;
  background: rgba(240, 255, 0, 0.1);
  border: 1px solid rgba(240, 255, 0, 0.2);
  color: var(--cyber-yellow);
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* 账户信息 */
.account-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.info-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
}

.info-card h3 {
  color: var(--cyber-cyan);
  font-size: 1rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.6rem 0;
  border-bottom: 1px solid rgba(0, 240, 255, 0.05);
}

.info-label {
  color: rgba(255, 255, 255, 0.5);
}

.info-value {
  color: #fff;
}

.info-value.vip-0 {
  color: rgba(255, 255, 255, 0.5);
}

.info-value.vip-1 {
  color: #ffd700;
}

.info-value.vip-2 {
  color: var(--cyber-pink);
}

.info-value.enabled {
  color: var(--cyber-green);
}

.info-value.disabled {
  color: var(--cyber-red);
}

/* 弹窗 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  padding: 2rem;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
}

.modal-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.modal-content h3 {
  font-size: 1.3rem;
  color: var(--cyber-cyan);
  margin-bottom: 1.5rem;
}

.edit-warning {
  background: rgba(240, 255, 0, 0.1);
  border: 1px solid rgba(240, 255, 0, 0.3);
  color: var(--cyber-yellow);
  padding: 0.8rem 1rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
  font-size: 0.9rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.8rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
}

.form-group textarea {
  min-height: 80px;
  resize: vertical;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-group.half {
  flex: 1;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1.5rem;
    text-align: center;
  }

  .header-left {
    flex-direction: column;
  }

  .header-stats {
    flex-wrap: wrap;
    justify-content: center;
  }

  .user-tabs {
    flex-direction: column;
  }

  .servers-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    flex-direction: column;
  }
}
</style>
