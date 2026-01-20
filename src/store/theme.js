import { reactive, watch } from 'vue'

// localStorage 存储键
const THEME_KEY = 'cyberserver_theme'

// 可用主题
export const themes = {
  cyberpunk: {
    id: 'cyberpunk',
    name: '赛博朋克',
    icon: '🌃',
    colors: {
      '--cyber-bg': '#0a0a0f',
      '--cyber-bg-secondary': '#12121a',
      '--cyber-bg-card': 'rgba(18, 18, 26, 0.9)',
      '--cyber-cyan': '#00f0ff',
      '--cyber-pink': '#ff00ff',
      '--cyber-purple': '#b829dd',
      '--cyber-yellow': '#f0ff00',
      '--cyber-red': '#ff0040',
      '--cyber-green': '#00ff9d',
      '--cyber-blue': '#00a8ff',
      '--cyber-orange': '#ff6b00',
      '--text-primary': '#e0e0e0',
      '--text-secondary': 'rgba(255, 255, 255, 0.7)'
    }
  },
  dark: {
    id: 'dark',
    name: '深色模式',
    icon: '🌙',
    colors: {
      '--cyber-bg': '#1a1a2e',
      '--cyber-bg-secondary': '#16213e',
      '--cyber-bg-card': 'rgba(22, 33, 62, 0.9)',
      '--cyber-cyan': '#4fc3f7',
      '--cyber-pink': '#f48fb1',
      '--cyber-purple': '#ce93d8',
      '--cyber-yellow': '#fff59d',
      '--cyber-red': '#ef5350',
      '--cyber-green': '#81c784',
      '--cyber-blue': '#64b5f6',
      '--cyber-orange': '#ffb74d',
      '--text-primary': '#ffffff',
      '--text-secondary': 'rgba(255, 255, 255, 0.8)'
    }
  },
  light: {
    id: 'light',
    name: '浅色模式',
    icon: '☀️',
    colors: {
      '--cyber-bg': '#f5f5f5',
      '--cyber-bg-secondary': '#ffffff',
      '--cyber-bg-card': 'rgba(255, 255, 255, 0.95)',
      '--cyber-cyan': '#0097a7',
      '--cyber-pink': '#c2185b',
      '--cyber-purple': '#7b1fa2',
      '--cyber-yellow': '#f9a825',
      '--cyber-red': '#d32f2f',
      '--cyber-green': '#388e3c',
      '--cyber-blue': '#1976d2',
      '--cyber-orange': '#f57c00',
      '--text-primary': '#212121',
      '--text-secondary': 'rgba(0, 0, 0, 0.7)'
    }
  },
  ocean: {
    id: 'ocean',
    name: '深海蓝',
    icon: '🌊',
    colors: {
      '--cyber-bg': '#0d1b2a',
      '--cyber-bg-secondary': '#1b263b',
      '--cyber-bg-card': 'rgba(27, 38, 59, 0.9)',
      '--cyber-cyan': '#48cae4',
      '--cyber-pink': '#ff6b6b',
      '--cyber-purple': '#a855f7',
      '--cyber-yellow': '#ffd60a',
      '--cyber-red': '#ef4444',
      '--cyber-green': '#22c55e',
      '--cyber-blue': '#3b82f6',
      '--cyber-orange': '#fb923c',
      '--text-primary': '#e0e7ff',
      '--text-secondary': 'rgba(224, 231, 255, 0.7)'
    }
  }
}

// 当前主题状态
const themeState = reactive({
  currentTheme: 'cyberpunk'
})

// 从 localStorage 加载主题
function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved && themes[saved]) {
      themeState.currentTheme = saved
    }
  } catch (e) {
    console.error('加载主题失败:', e)
  }
}

// 保存主题到 localStorage
function saveTheme() {
  try {
    localStorage.setItem(THEME_KEY, themeState.currentTheme)
  } catch (e) {
    console.error('保存主题失败:', e)
  }
}

// 应用主题到 CSS 变量
export function applyTheme(themeId) {
  const theme = themes[themeId]
  if (!theme) return

  const root = document.documentElement

  // 设置所有 CSS 变量
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(key, value)
  })

  // 为浅色主题添加特殊样式
  if (themeId === 'light') {
    document.body.classList.add('light-theme')
    document.body.classList.remove('dark-theme')
  } else {
    document.body.classList.add('dark-theme')
    document.body.classList.remove('light-theme')
  }

  // 更新状态
  themeState.currentTheme = themeId
  saveTheme()
}

// 获取当前主题
export function getCurrentTheme() {
  return themeState.currentTheme
}

// 获取主题状态（响应式）
export function useTheme() {
  return themeState
}

// 获取所有主题列表
export function getThemeList() {
  return Object.values(themes)
}

// 切换到下一个主题
export function cycleTheme() {
  const themeIds = Object.keys(themes)
  const currentIndex = themeIds.indexOf(themeState.currentTheme)
  const nextIndex = (currentIndex + 1) % themeIds.length
  applyTheme(themeIds[nextIndex])
  return themes[themeIds[nextIndex]]
}

// 初始化
loadTheme()

export default {
  themes,
  applyTheme,
  getCurrentTheme,
  useTheme,
  getThemeList,
  cycleTheme
}
