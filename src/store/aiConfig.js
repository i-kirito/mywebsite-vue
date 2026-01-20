import { reactive, watch } from 'vue'

// localStorage 存储键
const AI_CONFIG_KEY = 'cyberserver_ai_config'

// 默认 AI 配置
const defaultAIConfig = {
  // 后端服务器地址（用于 API 代理）
  serverBaseUrl: 'http://192.168.31.216:3001',

  // API 设置 - 只需填写基础地址，自动识别协议
  apiBaseUrl: 'http://192.168.31.216:8045',
  apiKey: 'sk-8ff66c39b88144f3aa64a39a778e9268',

  // 模型设置
  model: 'gemini-3-flash',
  availableModels: [
    { id: 'gemini-3-flash', name: 'Gemini 3 Flash', description: '快速响应，适合日常对话' },
    { id: 'gemini-3-pro', name: 'Gemini 3 Pro', description: '高质量输出，适合复杂任务' },
    { id: 'gpt-4o', name: 'GPT-4o', description: 'OpenAI最新模型' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: 'GPT-4o轻量版' },
    { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: '经典模型，性价比高' },
    { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', description: 'Anthropic优质模型' },
    { id: 'claude-3-haiku', name: 'Claude 3 Haiku', description: 'Claude快速版本' },
    { id: 'deepseek-chat', name: 'DeepSeek Chat', description: '国产高性能模型' },
    { id: 'qwen-turbo', name: '通义千问 Turbo', description: '阿里云通义千问' }
  ],

  // 生成参数
  maxTokens: 1000,
  temperature: 0.7,

  // 系统提示词（人格设置）
  systemPrompt: `你是 小A猪崽 游戏服务器托管公司的 AI 客服助手。

## 公司信息
- 公司名称：小A猪崽
- 业务：游戏服务器搭建与托管服务
- 支持游戏：Minecraft、CS2、幻兽帕鲁、ARK、Rust、七日杀、Valheim等热门游戏
- 成立时间：2020年
- 服务器数量：1000+
- 在线率：99.9%
- 技术支持：24/7全天候

## 服务套餐
- 基础版：49元/月，2核CPU、4GB内存、50GB SSD、10人在线
- 标准版：99元/月，4核CPU、8GB内存、100GB SSD、30人在线
- 专业版：199元/月，8核CPU、16GB内存、200GB SSD、100人在线

## 服务特点
- DDoS防护
- 自动备份
- 一键部署
- 专属客服

## 回答风格
- 使用简洁友好的中文回答
- 风格偏向科技感和赛博朋克
- 专业但不失亲切
- 遇到技术问题时提供详细解答`,

  // 欢迎消息
  welcomeMessage: '◈ 系统已连接。我是 小A猪崽 AI 助手，有什么可以帮助您的吗？您可以询问关于游戏服务器、套餐价格、技术支持等问题。'
}

// 从 localStorage 加载 AI 配置
function loadAIConfigFromStorage() {
  try {
    const saved = localStorage.getItem(AI_CONFIG_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      // 合并默认配置，确保新增字段有默认值
      return { ...defaultAIConfig, ...parsed }
    }
  } catch (e) {
    console.error('加载 AI 配置失败:', e)
  }
  return { ...defaultAIConfig }
}

// 保存 AI 配置到 localStorage
function saveAIConfigToStorage(data) {
  try {
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存 AI 配置失败:', e)
  }
}

// AI 配置存储
const aiConfig = reactive(loadAIConfigFromStorage())

// 监听配置变化，自动保存
watch(
  aiConfig,
  (newConfig) => {
    saveAIConfigToStorage(newConfig)
  },
  { deep: true }
)

// 手动保存 AI 配置
export function saveAIConfig() {
  saveAIConfigToStorage({ ...aiConfig })
}

// 获取AI配置
export function getAIConfig() {
  return aiConfig
}

// 获取后端服务器地址
export function getServerBaseUrl() {
  return aiConfig.serverBaseUrl || 'http://192.168.31.216:3001'
}

// 获取聊天API端点（后端代理）
export function getBackendChatEndpoint() {
  return `${getServerBaseUrl()}/api/chat`
}

// 获取模型列表API端点（后端代理）
export function getBackendModelsEndpoint() {
  return `${getServerBaseUrl()}/api/models`
}

// 获取聊天API端点
export function getChatEndpoint() {
  return `${aiConfig.apiBaseUrl}/v1/chat/completions`
}

// 更新AI配置
export function updateAIConfig(updates) {
  Object.assign(aiConfig, updates)
  return { success: true }
}

// 获取可用模型列表
export function getAvailableModels() {
  return aiConfig.availableModels
}

// 添加自定义模型
export function addCustomModel(model) {
  if (!model.id || !model.name) {
    return { success: false, message: '模型ID和名称不能为空' }
  }
  if (aiConfig.availableModels.find(m => m.id === model.id)) {
    return { success: false, message: '模型ID已存在' }
  }
  aiConfig.availableModels.push({
    id: model.id,
    name: model.name,
    description: model.description || ''
  })
  return { success: true }
}

// 删除自定义模型
export function removeCustomModel(modelId) {
  const index = aiConfig.availableModels.findIndex(m => m.id === modelId)
  if (index > -1) {
    aiConfig.availableModels.splice(index, 1)
    return { success: true }
  }
  return { success: false }
}

export default aiConfig
