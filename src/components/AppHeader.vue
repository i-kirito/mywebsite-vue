<template>
  <header>
    <nav>
      <router-link to="/" class="logo">
        <span class="logo-icon">⚡</span>
        <span class="logo-text">小A<span class="highlight">猪崽</span></span>
      </router-link>

      <ul class="nav-links">
        <li>
          <router-link to="/" :class="{ active: $route.path === '/' }">
            <span class="nav-icon">◈</span> 首页
          </router-link>
        </li>
        <li>
          <router-link to="/features" :class="{ active: $route.path === '/features' }">
            <span class="nav-icon">◈</span> 服务器
          </router-link>
        </li>
        <li>
          <router-link to="/about" :class="{ active: $route.path === '/about' }">
            <span class="nav-icon">◈</span> 关于
          </router-link>
        </li>
        <li>
          <router-link to="/contact" :class="{ active: $route.path === '/contact' }">
            <span class="nav-icon">♥</span> 爱发电
          </router-link>
        </li>
      </ul>

      <div class="auth-buttons">
        <!-- 主题切换器 - 所有用户可见 -->
        <ThemeSwitcher />

        <template v-if="auth.isLoggedIn">
          <!-- 通知铃铛 -->
          <NotificationDropdown />

          <router-link
            v-if="auth.user?.role === 'admin'"
            to="/admin"
            class="btn btn-admin"
          >
            <span class="btn-icon">⚙</span> 后台
          </router-link>
          <router-link
            v-else
            to="/user"
            class="btn btn-user"
          >
            <span class="btn-icon">👤</span> 用户中心
          </router-link>
          <div class="user-menu">
            <div class="nav-avatar" v-if="auth.user?.role === 'admin' && adminAvatarUrl">
              <img :src="adminAvatarUrl" alt="头像" />
            </div>
            <span class="user-name">
              {{ auth.user?.username }}
            </span>
            <button class="btn btn-outline btn-sm" @click="handleLogout">退出</button>
          </div>
        </template>
        <template v-else>
          <router-link to="/login" class="btn btn-outline btn-sm">登录</router-link>
          <router-link to="/login" class="btn btn-sm">注册</router-link>
        </template>
      </div>

      <button class="mobile-menu-btn" @click="toggleMenu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </nav>

    <!-- 移动端菜单 -->
    <div class="mobile-menu" :class="{ open: menuOpen }">
      <router-link to="/" @click="closeMenu">◈ 首页</router-link>
      <router-link to="/features" @click="closeMenu">◈ 服务器</router-link>
      <router-link to="/about" @click="closeMenu">◈ 关于</router-link>
      <router-link to="/contact" @click="closeMenu">♥ 爱发电</router-link>
      <div class="mobile-auth">
        <template v-if="auth.isLoggedIn">
          <router-link v-if="auth.user?.role === 'admin'" to="/admin" @click="closeMenu">
            ⚙ 管理后台
          </router-link>
          <router-link v-else to="/user" @click="closeMenu">
            👤 用户中心
          </router-link>
          <div class="mobile-user-info">
            <div class="nav-avatar mobile" v-if="auth.user?.role === 'admin' && adminAvatarUrl">
              <img :src="adminAvatarUrl" alt="头像" />
            </div>
            <span class="mobile-user">{{ auth.user?.username }}</span>
          </div>
          <a href="#" @click.prevent="handleLogout">退出登录</a>
        </template>
        <template v-else>
          <router-link to="/login" @click="closeMenu">登录 / 注册</router-link>
        </template>
      </div>
    </div>

    <!-- 装饰线 -->
    <div class="header-line"></div>
  </header>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth, logout, checkAuth } from '../store/auth'
import { getSiteConfig } from '../store/siteConfig'
import NotificationDropdown from './NotificationDropdown.vue'
import ThemeSwitcher from './ThemeSwitcher.vue'

const router = useRouter()
const auth = useAuth()
const menuOpen = ref(false)

// 获取管理员头像
const adminAvatarUrl = computed(() => {
  const config = getSiteConfig()
  return config.adminAvatar || ''
})

onMounted(() => {
  checkAuth()
})

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const closeMenu = () => {
  menuOpen.value = false
}

const handleLogout = async () => {
  await logout()
  closeMenu()
  router.push('/')
}
</script>

<style scoped>
header {
  background: rgba(10, 10, 15, 0.95);
  padding: 0;
  position: sticky;
  top: 0;
  z-index: 1000;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
  backdrop-filter: blur(10px);
}

nav {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
}

.logo-icon {
  font-size: 1.8rem;
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
  animation: pulse-glow 2s infinite;
}

.logo-text {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.6rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 6px;
  text-transform: uppercase;
}

.logo-text .highlight {
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
}

.nav-links {
  display: flex;
  gap: 0.3rem;
  list-style: none;
}

.nav-links a {
  text-decoration: none;
  color: rgba(255, 255, 255, 0.7);
  font-family: 'Orbitron', sans-serif;
  font-weight: 500;
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  position: relative;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.nav-icon {
  font-size: 0.7rem;
  opacity: 0;
  transition: all 0.3s;
  color: var(--cyber-cyan);
}

.nav-links a:hover .nav-icon,
.nav-links a.active .nav-icon {
  opacity: 1;
}

.nav-links a:hover {
  color: var(--cyber-cyan);
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.nav-links a.active {
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
}

.nav-links a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: var(--gradient-cyber);
  transition: all 0.3s;
  transform: translateX(-50%);
}

.nav-links a:hover::after,
.nav-links a.active::after {
  width: 80%;
}

.auth-buttons {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.user-name {
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 500;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

/* 导航栏头像 */
.nav-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
  flex-shrink: 0;
}

.nav-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.nav-avatar.default {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.15);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 0.75rem;
}

.nav-avatar.mobile {
  width: 32px;
  height: 32px;
  font-size: 0.85rem;
}

.mobile-user-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.5rem 0;
}

.btn-sm {
  padding: 0.4rem 1rem;
  font-size: 0.75rem;
}

.btn-admin {
  background: transparent;
  border: 2px solid var(--cyber-yellow);
  color: var(--cyber-yellow);
  padding: 0.4rem 1rem;
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  text-decoration: none;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.btn-admin:hover {
  background: var(--cyber-yellow);
  color: var(--cyber-bg);
  box-shadow: 0 0 20px rgba(240, 255, 0, 0.5);
}

.btn-user {
  background: transparent;
  border: 2px solid var(--cyber-cyan);
  color: var(--cyber-cyan);
  padding: 0.4rem 1rem;
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  text-decoration: none;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.btn-user:hover {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.5);
}

.btn-icon {
  font-size: 0.9rem;
}

.mobile-menu-btn {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
}

.mobile-menu-btn span {
  width: 25px;
  height: 2px;
  background: var(--cyber-cyan);
  box-shadow: 0 0 5px var(--cyber-cyan);
  transition: 0.3s;
}

.mobile-menu {
  display: none;
  flex-direction: column;
  gap: 0;
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
  background: rgba(10, 10, 15, 0.98);
  border-top: 1px solid rgba(0, 240, 255, 0.1);
}

.mobile-menu.open {
  max-height: 500px;
}

.mobile-menu a {
  text-decoration: none;
  color: rgba(255, 255, 255, 0.7);
  font-family: 'Orbitron', sans-serif;
  font-weight: 500;
  padding: 1rem 2rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
  transition: all 0.3s;
}

.mobile-menu a:hover {
  color: var(--cyber-cyan);
  background: rgba(0, 240, 255, 0.05);
}

.mobile-auth {
  padding: 1rem 2rem;
  border-top: 1px solid rgba(0, 240, 255, 0.2);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.mobile-user {
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
}

.header-line {
  height: 2px;
  background: linear-gradient(90deg,
    transparent,
    var(--cyber-cyan) 20%,
    var(--cyber-pink) 50%,
    var(--cyber-cyan) 80%,
    transparent
  );
  animation: border-flow 3s linear infinite;
  background-size: 200% auto;
}

@keyframes pulse-glow {
  0%, 100% {
    text-shadow: 0 0 5px var(--cyber-cyan), 0 0 10px var(--cyber-cyan);
  }
  50% {
    text-shadow: 0 0 20px var(--cyber-cyan), 0 0 40px var(--cyber-cyan);
  }
}

@keyframes border-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@media (max-width: 900px) {
  .nav-links {
    display: none;
  }

  .auth-buttons {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }

  .mobile-menu {
    display: flex;
  }
}
</style>
