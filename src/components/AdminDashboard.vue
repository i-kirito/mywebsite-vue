<template>
  <div class="dashboard">
    <!-- 概览卡片 -->
    <div class="stats-overview">
      <div class="stat-card users">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.users.total }}</span>
          <span class="stat-label">总用户数</span>
        </div>
        <div class="stat-detail">
          <span class="detail-item active">{{ stats.users.active }} 活跃</span>
          <span class="detail-item pending">{{ stats.users.pending }} 待审</span>
        </div>
      </div>

      <div class="stat-card servers">
        <div class="stat-icon">🎮</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.servers.totalServers }}</span>
          <span class="stat-label">总服务器</span>
        </div>
        <div class="stat-detail">
          <span class="detail-item active">{{ stats.servers.totalOnline }} 在线</span>
          <span class="detail-item pending">{{ stats.servers.communityPending }} 待审</span>
        </div>
      </div>

      <div class="stat-card reviews">
        <div class="stat-icon">⭐</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.reviews.totalReviews }}</span>
          <span class="stat-label">总评价数</span>
        </div>
        <div class="stat-detail">
          <span class="detail-item">平均 {{ stats.reviews.averageRating }} 分</span>
        </div>
      </div>

      <div class="stat-card favorites">
        <div class="stat-icon">❤️</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.favorites.totalFavorites }}</span>
          <span class="stat-label">总收藏数</span>
        </div>
        <div class="stat-detail">
          <span class="detail-item">{{ stats.favorites.usersWithFavorites }} 用户收藏</span>
        </div>
      </div>
    </div>

    <!-- 详细统计 -->
    <div class="stats-details">
      <!-- 用户分布 -->
      <div class="detail-card">
        <h3>◈ 用户分布</h3>
        <div class="chart-bars">
          <div class="bar-item">
            <span class="bar-label">活跃用户</span>
            <div class="bar-track">
              <div class="bar-fill active" :style="{ width: getUserPercent('active') + '%' }"></div>
            </div>
            <span class="bar-value">{{ stats.users.active }}</span>
          </div>
          <div class="bar-item">
            <span class="bar-label">待审批</span>
            <div class="bar-track">
              <div class="bar-fill pending" :style="{ width: getUserPercent('pending') + '%' }"></div>
            </div>
            <span class="bar-value">{{ stats.users.pending }}</span>
          </div>
          <div class="bar-item">
            <span class="bar-label">VIP用户</span>
            <div class="bar-track">
              <div class="bar-fill vip" :style="{ width: getUserPercent('vip') + '%' }"></div>
            </div>
            <span class="bar-value">{{ stats.users.vipUsers }}</span>
          </div>
          <div class="bar-item">
            <span class="bar-label">已禁用</span>
            <div class="bar-track">
              <div class="bar-fill disabled" :style="{ width: getUserPercent('disabled') + '%' }"></div>
            </div>
            <span class="bar-value">{{ stats.users.disabled }}</span>
          </div>
        </div>
      </div>

      <!-- 游戏服务器分布 -->
      <div class="detail-card">
        <h3>◈ 游戏服务器分布</h3>
        <div class="chart-bars">
          <div
            v-for="(count, game) in stats.servers.gameDistribution"
            :key="game"
            class="bar-item"
          >
            <span class="bar-label">{{ game }}</span>
            <div class="bar-track">
              <div
                class="bar-fill game"
                :style="{ width: getGamePercent(count) + '%' }"
              ></div>
            </div>
            <span class="bar-value">{{ count }}</span>
          </div>
        </div>
      </div>

      <!-- 评分分布 -->
      <div class="detail-card">
        <h3>◈ 评分分布</h3>
        <div class="rating-distribution">
          <div
            v-for="star in [5, 4, 3, 2, 1]"
            :key="star"
            class="rating-bar"
          >
            <span class="rating-label">{{ star }}星</span>
            <div class="rating-track">
              <div
                class="rating-fill"
                :style="{ width: getRatingPercent(star) + '%' }"
              ></div>
            </div>
            <span class="rating-count">{{ stats.reviews.ratingDistribution[star] || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- 服务器统计 -->
      <div class="detail-card">
        <h3>◈ 服务器概况</h3>
        <div class="server-stats-grid">
          <div class="mini-stat">
            <span class="mini-icon">🏠</span>
            <div class="mini-info">
              <span class="mini-value">{{ stats.servers.officialTotal }}</span>
              <span class="mini-label">官方服务器</span>
            </div>
          </div>
          <div class="mini-stat">
            <span class="mini-icon">👥</span>
            <div class="mini-info">
              <span class="mini-value">{{ stats.servers.communityTotal }}</span>
              <span class="mini-label">社区服务器</span>
            </div>
          </div>
          <div class="mini-stat online">
            <span class="mini-icon">🟢</span>
            <div class="mini-info">
              <span class="mini-value">{{ stats.servers.totalOnline }}</span>
              <span class="mini-label">在线服务器</span>
            </div>
          </div>
          <div class="mini-stat pending">
            <span class="mini-icon">⏳</span>
            <div class="mini-info">
              <span class="mini-value">{{ stats.servers.communityPending }}</span>
              <span class="mini-label">待审核</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getDashboardStats } from '../store/statistics'

const stats = ref({
  users: { total: 0, active: 0, pending: 0, disabled: 0, vipUsers: 0 },
  servers: { totalServers: 0, totalOnline: 0, communityPending: 0, gameDistribution: {} },
  reviews: { totalReviews: 0, averageRating: 0, ratingDistribution: {} },
  favorites: { totalFavorites: 0, usersWithFavorites: 0 }
})

onMounted(() => {
  stats.value = getDashboardStats()
})

// 计算用户百分比
const getUserPercent = (type) => {
  const total = stats.value.users.total || 1
  switch (type) {
    case 'active': return (stats.value.users.active / total) * 100
    case 'pending': return (stats.value.users.pending / total) * 100
    case 'disabled': return (stats.value.users.disabled / total) * 100
    case 'vip': return (stats.value.users.vipUsers / total) * 100
    default: return 0
  }
}

// 计算游戏百分比
const getGamePercent = (count) => {
  const total = stats.value.servers.totalServers || 1
  return (count / total) * 100
}

// 计算评分百分比
const getRatingPercent = (star) => {
  const total = stats.value.reviews.totalReviews || 1
  const count = stats.value.reviews.ratingDistribution[star] || 0
  return (count / total) * 100
}
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* 概览卡片 */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--gradient-cyber);
}

.stat-card.users::before { background: var(--cyber-cyan); }
.stat-card.servers::before { background: var(--cyber-green); }
.stat-card.reviews::before { background: var(--cyber-yellow); }
.stat-card.favorites::before { background: var(--cyber-pink); }

.stat-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-family: 'Orbitron', sans-serif;
  font-size: 2.5rem;
  font-weight: 700;
  color: #fff;
  line-height: 1;
}

.stat-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  margin-top: 0.3rem;
}

.stat-detail {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-item {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
}

.detail-item.active { color: var(--cyber-green); }
.detail-item.pending { color: var(--cyber-yellow); }

/* 详细统计 */
.stats-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.detail-card {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
  position: relative;
}

.detail-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.detail-card h3 {
  font-family: 'Orbitron', sans-serif;
  font-size: 0.9rem;
  color: var(--cyber-cyan);
  margin-bottom: 1.5rem;
}

/* 条形图 */
.chart-bars {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.bar-item {
  display: grid;
  grid-template-columns: 80px 1fr 40px;
  align-items: center;
  gap: 0.8rem;
}

.bar-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.7);
  text-align: right;
}

.bar-track {
  height: 20px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  transition: width 0.5s ease;
}

.bar-fill.active { background: var(--cyber-green); box-shadow: 0 0 10px var(--cyber-green); }
.bar-fill.pending { background: var(--cyber-yellow); box-shadow: 0 0 10px var(--cyber-yellow); }
.bar-fill.vip { background: var(--cyber-pink); box-shadow: 0 0 10px var(--cyber-pink); }
.bar-fill.disabled { background: var(--cyber-red); box-shadow: 0 0 10px var(--cyber-red); }
.bar-fill.game { background: var(--cyber-cyan); box-shadow: 0 0 10px var(--cyber-cyan); }

.bar-value {
  font-family: 'Orbitron', sans-serif;
  font-size: 0.85rem;
  color: #fff;
  text-align: right;
}

/* 评分分布 */
.rating-distribution {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.rating-bar {
  display: grid;
  grid-template-columns: 50px 1fr 40px;
  align-items: center;
  gap: 0.8rem;
}

.rating-label {
  font-size: 0.85rem;
  color: var(--cyber-yellow);
}

.rating-track {
  height: 16px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 200, 0, 0.2);
}

.rating-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--cyber-yellow), var(--cyber-orange));
  transition: width 0.5s ease;
}

.rating-count {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  text-align: right;
}

/* 服务器统计网格 */
.server-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.mini-stat {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.mini-stat.online { border-color: rgba(0, 255, 157, 0.3); }
.mini-stat.pending { border-color: rgba(240, 255, 0, 0.3); }

.mini-icon {
  font-size: 1.5rem;
}

.mini-info {
  display: flex;
  flex-direction: column;
}

.mini-value {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
}

.mini-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

/* 响应式 */
@media (max-width: 768px) {
  .stats-overview {
    grid-template-columns: 1fr;
  }

  .stats-details {
    grid-template-columns: 1fr;
  }

  .bar-item {
    grid-template-columns: 60px 1fr 35px;
  }
}
</style>
