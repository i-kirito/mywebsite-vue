import { reactive, watch } from 'vue'

// localStorage 存储键
const SITE_CONFIG_KEY = 'cyberserver_site_config'

// 默认网站配置
const defaultSiteConfig = {
  // 背景设置
  backgroundType: 'particles', // 'particles' | 'image' | 'gradient' | 'none'
  backgroundImage: '', // 背景图片 URL
  backgroundGradient: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)',
  particleColor: 'rgba(0, 240, 255, 0.5)',
  particleEnabled: true,
  particleSize: 2, // 粒子大小 1-5

  // 网站信息
  siteName: '小A猪崽',
  siteDescription: '专业游戏服务器托管服务',
  siteLogo: '',

  // 主题设置
  primaryColor: '#00f0ff',
  accentColor: '#ff00ff',

  // 用户头像设置
  avatarStyle: 'cyber', // 'cyber' | 'gradient' | 'simple'
  adminAvatar: '' // 管理员头像 URL
}

// 从 localStorage 加载配置
function loadSiteConfigFromStorage() {
  try {
    const saved = localStorage.getItem(SITE_CONFIG_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return { ...defaultSiteConfig, ...parsed }
    }
  } catch (e) {
    console.error('加载网站配置失败:', e)
  }
  return { ...defaultSiteConfig }
}

// 保存配置到 localStorage
function saveSiteConfigToStorage(data) {
  try {
    localStorage.setItem(SITE_CONFIG_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存网站配置失败:', e)
  }
}

// 网站配置存储
const siteConfig = reactive(loadSiteConfigFromStorage())

// 监听配置变化，自动保存
watch(
  siteConfig,
  (newConfig) => {
    saveSiteConfigToStorage(newConfig)
    // 应用背景样式
    applyBackgroundStyle()
  },
  { deep: true }
)

// 应用背景样式到 body
export function applyBackgroundStyle() {
  const body = document.body

  // 清除之前的背景样式
  body.style.backgroundImage = ''
  body.style.background = ''

  switch (siteConfig.backgroundType) {
    case 'image':
      if (siteConfig.backgroundImage) {
        body.style.backgroundImage = `url(${siteConfig.backgroundImage})`
        body.style.backgroundSize = 'cover'
        body.style.backgroundPosition = 'center'
        body.style.backgroundAttachment = 'fixed'
        body.style.backgroundRepeat = 'no-repeat'
      }
      break
    case 'gradient':
      body.style.background = siteConfig.backgroundGradient
      break
    case 'particles':
    case 'none':
    default:
      body.style.background = 'var(--cyber-bg)'
      break
  }
}

// 获取网站配置
export function getSiteConfig() {
  return siteConfig
}

// 更新网站配置
export function updateSiteConfig(updates) {
  Object.assign(siteConfig, updates)
  return { success: true }
}

// 重置为默认配置
export function resetSiteConfig() {
  Object.assign(siteConfig, defaultSiteConfig)
  return { success: true }
}

// 手动保存配置
export function saveSiteConfig() {
  saveSiteConfigToStorage({ ...siteConfig })
}

// 初始化时应用背景
applyBackgroundStyle()

export default siteConfig
