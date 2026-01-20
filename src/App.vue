<template>
  <div id="app">
    <!-- 粒子背景 -->
    <ParticleBackground v-if="showParticles" />

    <!-- 扫描线效果 -->
    <div class="scanlines"></div>
    <div class="noise"></div>

    <!-- 全局 Toast 提示 -->
    <Toast
      :message="toast.message"
      :type="toast.type"
      :duration="toast.duration"
      v-model:show="toast.show"
    />

    <AppHeader />
    <main>
      <router-view v-slot="{ Component }">
        <transition name="glitch" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <AppFooter />
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ParticleBackground from './components/ParticleBackground.vue'
import Toast from './components/Toast.vue'
import { getSiteConfig, applyBackgroundStyle } from './store/siteConfig'
import { useToast } from './composables/useToast'

const siteConfig = getSiteConfig()
const toast = useToast()

// 只有在背景类型为粒子且粒子效果启用时才显示粒子背景
const showParticles = computed(() => {
  return siteConfig.backgroundType === 'particles' && siteConfig.particleEnabled
})

onMounted(() => {
  applyBackgroundStyle()
})
</script>

<style>
/* 赛博朋克全局样式 */
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');

:root {
  /* 赛博朋克配色 */
  --cyber-bg: #0a0a0f;
  --cyber-bg-secondary: #12121a;
  --cyber-bg-card: rgba(18, 18, 26, 0.9);
  --cyber-cyan: #00f0ff;
  --cyber-pink: #ff00ff;
  --cyber-purple: #b829dd;
  --cyber-yellow: #f0ff00;
  --cyber-red: #ff0040;
  --cyber-green: #00ff9d;
  --cyber-blue: #00a8ff;
  --cyber-orange: #ff6b00;

  /* 发光效果 */
  --glow-cyan: 0 0 10px #00f0ff, 0 0 20px #00f0ff, 0 0 40px #00f0ff;
  --glow-pink: 0 0 10px #ff00ff, 0 0 20px #ff00ff, 0 0 40px #ff00ff;
  --glow-purple: 0 0 10px #b829dd, 0 0 20px #b829dd;

  /* 渐变 */
  --gradient-cyber: linear-gradient(135deg, #00f0ff, #ff00ff);
  --gradient-neon: linear-gradient(135deg, #00f0ff 0%, #b829dd 50%, #ff00ff 100%);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Rajdhani', 'Microsoft YaHei', sans-serif;
  background: var(--cyber-bg);
  color: #e0e0e0;
  min-height: 100vh;
  overflow-x: hidden;
}

/* 背景网格效果 */
body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    linear-gradient(90deg, rgba(0, 240, 255, 0.03) 1px, transparent 1px),
    linear-gradient(rgba(0, 240, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
  z-index: 0;
}

#app {
  position: relative;
  z-index: 1;
}

main {
  max-width: 1600px;
  margin: 0 auto;
  padding: 2rem;
  min-height: calc(100vh - 200px);
}

/* 扫描线效果 */
.scanlines {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.1) 2px,
    rgba(0, 0, 0, 0.1) 4px
  );
  pointer-events: none;
  z-index: 9999;
  opacity: 0.3;
}

/* 噪点效果 */
.noise {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)' opacity='0.05'/%3E%3C/svg%3E");
  pointer-events: none;
  z-index: 9998;
  opacity: 0.4;
}

/* 按钮样式 */
.btn {
  display: inline-block;
  padding: 0.8rem 2rem;
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.9rem;
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--cyber-cyan);
  background: transparent;
  border: 2px solid var(--cyber-cyan);
  border-radius: 0;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: var(--gradient-cyber);
  transition: left 0.3s ease;
  z-index: -1;
}

.btn:hover {
  color: var(--cyber-bg);
  text-shadow: none;
  box-shadow: var(--glow-cyan);
}

.btn:hover::before {
  left: 0;
}

.btn-outline {
  background: transparent;
  border-color: var(--cyber-pink);
  color: var(--cyber-pink);
}

.btn-outline:hover {
  box-shadow: var(--glow-pink);
}

.btn-outline::before {
  background: linear-gradient(135deg, #ff00ff, #b829dd);
}

/* 标题样式 */
h1, h2, h3, h4 {
  font-family: 'Orbitron', sans-serif;
  text-transform: uppercase;
  letter-spacing: 2px;
}

/* 霓虹文字 */
.neon-text {
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
}

.neon-text-pink {
  color: var(--cyber-pink);
  text-shadow: var(--glow-pink);
}

/* 故障动画 */
.glitch-enter-active,
.glitch-leave-active {
  transition: all 0.3s ease;
}

.glitch-enter-from {
  opacity: 0;
  transform: translateX(-20px);
  filter: blur(5px);
}

.glitch-leave-to {
  opacity: 0;
  transform: translateX(20px);
  filter: blur(5px);
}

/* 卡片基础样式 */
.cyber-card {
  background: var(--cyber-bg-card);
  border: 1px solid rgba(0, 240, 255, 0.2);
  position: relative;
  backdrop-filter: blur(10px);
}

.cyber-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--cyber-bg);
}

::-webkit-scrollbar-thumb {
  background: var(--cyber-cyan);
  border-radius: 0;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--cyber-pink);
}

/* 链接样式 */
a {
  color: var(--cyber-cyan);
  text-decoration: none;
  transition: all 0.3s;
}

a:hover {
  color: var(--cyber-pink);
  text-shadow: var(--glow-pink);
}

/* 输入框样式 */
input, textarea, select {
  font-family: 'Rajdhani', sans-serif;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #e0e0e0;
  padding: 0.8rem 1rem;
  transition: all 0.3s;
}

input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.3);
}

/* 选择框样式 */
select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%2300f0ff' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  padding-right: 2.5rem;
}

/* 动画关键帧 */
@keyframes flicker {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 5px var(--cyber-cyan), 0 0 10px var(--cyber-cyan);
  }
  50% {
    box-shadow: 0 0 20px var(--cyber-cyan), 0 0 40px var(--cyber-cyan);
  }
}

@keyframes border-flow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes glitch-anim {
  0% { clip-path: inset(40% 0 61% 0); transform: translate(-2px, 2px); }
  20% { clip-path: inset(92% 0 1% 0); transform: translate(1px, -1px); }
  40% { clip-path: inset(43% 0 1% 0); transform: translate(-1px, 2px); }
  60% { clip-path: inset(25% 0 58% 0); transform: translate(2px, 1px); }
  80% { clip-path: inset(54% 0 7% 0); transform: translate(-2px, -1px); }
  100% { clip-path: inset(58% 0 43% 0); transform: translate(1px, 2px); }
}
</style>
