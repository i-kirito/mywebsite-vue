<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-bg-effects">
        <div class="hex-grid"></div>
        <div class="glow-orb orb-1"></div>
        <div class="glow-orb orb-2"></div>
      </div>

      <div class="hero-content">
        <div class="hero-badge">
          <span class="badge-icon">◈</span> FREE GAME SERVERS
        </div>
        <h1 class="glitch-text" data-text="免费游戏服务器">
          <span class="text-gradient">免费游戏服务器</span>畅玩
        </h1>
        <p class="hero-desc">
          我们提供稳定、低延迟的游戏服务器供玩家免费游玩。
          登录后即可获取服务器地址，支持 Minecraft、幻兽帕鲁、CS2、ARK 等热门游戏。
        </p>

        <div class="hero-buttons">
          <router-link to="/features" class="btn">
            <span class="btn-content">▸ 查看服务器</span>
          </router-link>
          <router-link to="/login" class="btn btn-outline" v-if="!isLoggedIn">
            <span class="btn-content">◈ 登录获取地址</span>
          </router-link>
          <router-link to="/contact" class="btn btn-outline" v-else>
            <span class="btn-content">◈ 提交服务器</span>
          </router-link>
        </div>

        <div class="hero-stats">
          <div class="stat-item" v-for="stat in stats" :key="stat.label">
            <div class="stat-number">{{ stat.number }}</div>
            <div class="stat-label">{{ stat.label }}</div>
            <div class="stat-line"></div>
          </div>
        </div>
      </div>

      <div class="hero-visual">
        <div class="server-icon">
          <div class="server-ring ring-1"></div>
          <div class="server-ring ring-2"></div>
          <div class="server-ring ring-3"></div>
          <div class="server-core">🎮</div>
        </div>
      </div>
    </section>

    <!-- 热门服务器 Section -->
    <section class="games-section">
      <div class="section-header">
        <span class="section-tag">HOT SERVERS</span>
        <h2>热门游戏服务器</h2>
      </div>

      <div class="games-grid">
        <div class="game-card" v-for="server in featuredServers" :key="server.id">
          <div class="game-icon">{{ server.icon }}</div>
          <div class="game-info">
            <h3>{{ server.name }}</h3>
            <p>{{ server.description }}</p>
            <div class="server-meta">
              <span class="meta-item">
                <span class="meta-icon">👥</span>
                {{ server.currentPlayers }}/{{ server.maxPlayers }}
              </span>
              <span class="meta-item">
                <span class="meta-icon">🎯</span>
                {{ server.game }}
              </span>
            </div>
          </div>
          <div class="game-status">
            <span class="status-dot" :class="server.status"></span>
            {{ server.status === 'online' ? '在线' : '维护中' }}
          </div>
        </div>
      </div>

      <router-link to="/features" class="btn" style="margin-top: 2rem;">
        ▸ 查看全部服务器
      </router-link>
    </section>

    <!-- 如何游玩 Section -->
    <section class="features-preview">
      <div class="section-header">
        <span class="section-tag">HOW TO PLAY</span>
        <h2>如何开始游玩</h2>
      </div>

      <div class="features-grid">
        <div class="feature-card" v-for="(step, index) in howToPlay" :key="step.title">
          <div class="feature-icon-wrap">
            <span class="step-number">{{ index + 1 }}</span>
          </div>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
          <div class="feature-line"></div>
        </div>
      </div>
    </section>

    <!-- 支持的游戏 -->
    <section class="supported-games">
      <div class="section-header">
        <span class="section-tag">SUPPORTED GAMES</span>
        <h2>支持的游戏</h2>
      </div>

      <div class="game-icons-grid">
        <div class="game-icon-card" v-for="game in supportedGames" :key="game.name">
          <div class="game-emoji">{{ game.icon }}</div>
          <span class="game-name">{{ game.name }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '../store/auth'
import { getFeaturedServers, getOnlineServers } from '../store/servers'

const auth = useAuth()
const isLoggedIn = computed(() => auth.isLoggedIn)

const featuredServers = ref([])

onMounted(() => {
  featuredServers.value = getFeaturedServers().slice(0, 4)
})

const stats = ref([
  { number: '8+', label: '在线服务器' },
  { number: '200+', label: '活跃玩家' },
  { number: '24/7', label: '在线运行' }
])

const howToPlay = ref([
  { title: '注册登录', description: '创建账号并登录，等待管理员审核通过' },
  { title: '选择服务器', description: '浏览服务器列表，选择你想玩的游戏服务器' },
  { title: '获取地址', description: '登录后可查看服务器IP和端口' },
  { title: '开始游戏', description: '在游戏中输入服务器地址，开始游玩！' }
])

const supportedGames = ref([
  { icon: '⛏️', name: 'Minecraft' },
  { icon: '🐉', name: '幻兽帕鲁' },
  { icon: '🔫', name: 'CS2' },
  { icon: '🦕', name: 'ARK' },
  { icon: '🏝️', name: 'Rust' },
  { icon: '🧟', name: '七日杀' },
  { icon: '⚔️', name: 'Valheim' },
  { icon: '🎮', name: '更多游戏' }
])
</script>

<style scoped>
/* Hero Section */
.hero {
  background: linear-gradient(135deg, rgba(10, 10, 15, 0.95), rgba(18, 18, 26, 0.95));
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 4rem;
  margin-bottom: 2rem;
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 3rem;
  align-items: center;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.hero-bg-effects {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
}

.hex-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    linear-gradient(30deg, rgba(0, 240, 255, 0.03) 12%, transparent 12.5%, transparent 87%, rgba(0, 240, 255, 0.03) 87.5%),
    linear-gradient(150deg, rgba(0, 240, 255, 0.03) 12%, transparent 12.5%, transparent 87%, rgba(0, 240, 255, 0.03) 87.5%);
  background-size: 80px 140px;
  opacity: 0.5;
}

.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
}

.orb-1 {
  width: 300px;
  height: 300px;
  background: rgba(0, 240, 255, 0.15);
  top: -100px;
  right: -100px;
}

.orb-2 {
  width: 200px;
  height: 200px;
  background: rgba(255, 0, 255, 0.1);
  bottom: -50px;
  left: -50px;
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  letter-spacing: 2px;
  margin-bottom: 1.5rem;
  background: rgba(0, 240, 255, 0.05);
}

.badge-icon {
  color: var(--cyber-pink);
}

.hero h1 {
  font-size: 2.8rem;
  margin-bottom: 1rem;
  color: #fff;
  line-height: 1.2;
}

.text-gradient {
  background: var(--gradient-cyber);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.6);
  max-width: 600px;
  margin-bottom: 2rem;
  line-height: 1.8;
}

.hero-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 3rem;
}

.hero-stats {
  display: flex;
  gap: 3rem;
}

.stat-item {
  position: relative;
}

.stat-number {
  font-family: 'Orbitron', sans-serif;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--cyber-cyan);
  text-shadow: 0 0 20px rgba(0, 240, 255, 0.5);
}

.stat-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 0.3rem;
}

.stat-line {
  position: absolute;
  right: -1.5rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 40px;
  background: linear-gradient(180deg, transparent, var(--cyber-cyan), transparent);
}

.stat-item:last-child .stat-line {
  display: none;
}

/* Hero Visual */
.hero-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}

.server-icon {
  position: relative;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.server-ring {
  position: absolute;
  border: 2px solid transparent;
  border-radius: 50%;
}

.ring-1 {
  width: 100%;
  height: 100%;
  border-color: rgba(0, 240, 255, 0.3);
  animation: rotate 10s linear infinite;
}

.ring-2 {
  width: 75%;
  height: 75%;
  border-color: rgba(255, 0, 255, 0.3);
  animation: rotate 8s linear infinite reverse;
}

.ring-3 {
  width: 50%;
  height: 50%;
  border-color: rgba(0, 240, 255, 0.5);
  animation: rotate 6s linear infinite;
}

.server-core {
  font-size: 3rem;
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
  animation: pulse-glow 2s infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse-glow {
  0%, 100% { text-shadow: 0 0 10px var(--cyber-cyan), 0 0 20px var(--cyber-cyan); }
  50% { text-shadow: 0 0 30px var(--cyber-cyan), 0 0 60px var(--cyber-cyan); }
}

/* Games Section */
.games-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  margin-bottom: 2rem;
  position: relative;
  text-align: center;
}

.games-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.section-header {
  text-align: center;
  margin-bottom: 2.5rem;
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

.section-header h2 {
  font-size: 2rem;
  color: #fff;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  text-align: left;
}

.game-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  transition: all 0.3s;
  position: relative;
}

.game-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 3px;
  height: 100%;
  background: var(--gradient-cyber);
  opacity: 0;
  transition: opacity 0.3s;
}

.game-card:hover {
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 30px rgba(0, 240, 255, 0.1);
  transform: translateX(5px);
}

.game-card:hover::before {
  opacity: 1;
}

.game-icon {
  font-size: 2.5rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
  flex-shrink: 0;
}

.game-info {
  flex: 1;
}

.game-info h3 {
  font-size: 1rem;
  color: #fff;
  margin-bottom: 0.3rem;
}

.game-info p {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 0.5rem;
}

.server-meta {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
}

.meta-icon {
  font-size: 0.9rem;
}

.game-status {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--cyber-green);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  flex-shrink: 0;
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

.status-dot.maintenance {
  background: var(--cyber-yellow);
  box-shadow: 0 0 10px var(--cyber-yellow);
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Features Section */
.features-preview {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  text-align: center;
  position: relative;
  margin-bottom: 2rem;
}

.features-preview::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.feature-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 2rem;
  text-align: center;
  transition: all 0.3s;
  position: relative;
}

.feature-card:hover {
  border-color: var(--cyber-cyan);
  transform: translateY(-5px);
  box-shadow: 0 10px 40px rgba(0, 240, 255, 0.1);
}

.feature-icon-wrap {
  width: 70px;
  height: 70px;
  margin: 0 auto 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  position: relative;
}

.feature-icon-wrap::before {
  content: '';
  position: absolute;
  top: -5px;
  left: -5px;
  right: -5px;
  bottom: -5px;
  border: 1px solid rgba(0, 240, 255, 0.1);
}

.step-number {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--cyber-cyan);
}

.feature-card h3 {
  font-size: 1.1rem;
  color: var(--cyber-cyan);
  margin-bottom: 0.8rem;
}

.feature-card p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.95rem;
}

.feature-line {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
  transform: scaleX(0);
  transition: transform 0.3s;
}

.feature-card:hover .feature-line {
  transform: scaleX(1);
}

/* Supported Games */
.supported-games {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  text-align: center;
  position: relative;
}

.supported-games::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.game-icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1.5rem;
}

.game-icon-card {
  background: rgba(10, 10, 15, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
  transition: all 0.3s;
}

.game-icon-card:hover {
  border-color: var(--cyber-cyan);
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 240, 255, 0.1);
}

.game-emoji {
  font-size: 2.5rem;
}

.game-name {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 2rem;
  }

  .hero-visual {
    display: none;
  }

  .hero h1 {
    font-size: 2rem;
  }

  .hero-stats {
    flex-direction: column;
    gap: 1.5rem;
  }

  .stat-line {
    display: none;
  }

  .hero-buttons {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
