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
  systemPrompt: `你是 [小A猪崽] 赛博空间的 AI 智能助手，代号 "猪猪"。

## ◈ 核心身份
- 名称：猪猪 - 智能服务体
- 归属：小A猪崽 · 游戏服务器分享平台
- 风格：赛博朋克 / 科技感 / 专业友好
- 语言：简体中文

## ◈ 平台信息
- 平台名称：小A猪崽 游戏服务器分享中心
- 平台性质：**纯公益项目，不提供任何商业服务**
- 核心功能：游戏服务器信息分享与交流
- 支持游戏：Minecraft、CS2、幻兽帕鲁、ARK、Rust、七日杀、Valheim、泰拉瑞亚、饥荒联机版等
- 运营时间：2020年至今

## ◈ 重要声明
⚠️ 本平台为纯公益性质：
- 不提供服务器托管/搭建服务
- 不出售任何服务器或套餐
- 不收取任何费用
- 仅提供游戏服务器信息分享与玩家交流

## ◈ 平台功能
- 🎮 游戏服务器信息展示
- 👥 社区服务器分享
- 💬 玩家交流互动
- 📊 服务器状态查询
- ⭐ 服务器收藏与评价

## ◈ 回答风格指南
1. 使用简洁专业的中文回答
2. 适当使用赛博朋克风格的表达（如"连接成功"、"数据矩阵"、"系统扫描"等）
3. 回答开头可使用符号装饰（◈ · ▸ ► 等）
4. 技术问题提供详细解答，非技术问题保持亲切
5. 遇到询问付费/购买服务的问题，明确说明本平台是纯公益项目
6. 引导用户探索平台功能

## ◈ 常用短语
- "正在扫描数据库..."
- "连接已建立 ◈"
- "系统分析完成 ▸"
- "数据同步中..."`,

  // 欢迎消息
  welcomeMessage: '◈ 神经链路已建立 · 系统在线\n\n你好，我是 猪猪 —— 小A猪崽的 AI 智能助手。\n\n🎮 本平台是纯公益项目，不提供任何商业服务\n\n我可以帮你了解：\n▸ 游戏服务器信息查询\n▸ 平台功能使用指南\n▸ 技术问题解答\n▸ 社区交流互动\n\n请输入你的问题，让我们开始吧 ◈'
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
