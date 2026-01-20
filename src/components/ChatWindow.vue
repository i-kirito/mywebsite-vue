<template>
  <div class="chat-window" :class="{ minimized: isMinimized }">
    <div class="chat-header" @click="toggleMinimize">
      <div class="chat-title">
        <span class="chat-icon">◈</span>
        <span>AI 助手</span>
        <span class="status-indicator"></span>
      </div>
      <div class="chat-controls">
        <button class="control-btn" @click.stop="toggleMinimize">
          {{ isMinimized ? '▲' : '▼' }}
        </button>
      </div>
    </div>

    <div class="chat-body" v-show="!isMinimized">
      <!-- 未登录提示 -->
      <div v-if="!auth.isLoggedIn" class="login-prompt">
        <div class="lock-icon">◈</div>
        <h3>系统锁定</h3>
        <p>登录后即可使用 AI 助手功能</p>
        <router-link to="/login" class="btn">▸ 立即登录</router-link>
      </div>

      <!-- 已登录 - 显示聊天 -->
      <template v-else>
        <div class="messages" ref="messagesContainer">
          <div
            v-for="(msg, index) in messages"
            :key="index"
            class="message"
            :class="msg.role"
          >
            <div class="message-avatar">
              {{ msg.role === 'user' ? '◉' : '◈' }}
            </div>
            <div class="message-content">
              <div class="message-text" v-html="formatMessage(msg.content)"></div>
            </div>
          </div>
          <div v-if="isLoading" class="message assistant">
            <div class="message-avatar">◈</div>
            <div class="message-content">
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <input
            v-model="inputMessage"
            @keyup.enter="sendMessage"
            placeholder="输入您的问题..."
            :disabled="isLoading"
          />
          <button @click="sendMessage" :disabled="isLoading || !inputMessage.trim()">
            ▸
          </button>
        </div>
      </template>
    </div>

    <div class="chat-footer-line"></div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { useAuth, checkAuth } from '../store/auth'
import { getAIConfig, isImageRequest, getBackendChatEndpoint } from '../store/aiConfig'

const props = defineProps({
  apiEndpoint: {
    type: String,
    default: '' // 将使用 getBackendChatEndpoint()
  },
  systemPrompt: {
    type: String,
    default: '你是一个友好的 AI 助手，负责回答关于我们公司和服务的问题。请用简洁、专业的中文回答。风格偏向科技感和赛博朋克。'
  }
})

const auth = useAuth()
const isMinimized = ref(false)
const inputMessage = ref('')
const isLoading = ref(false)
const messagesContainer = ref(null)

// 获取 AI 配置
const aiConfig = getAIConfig()

const messages = ref([
  {
    role: 'assistant',
    content: aiConfig.welcomeMessage || '◈ 系统已连接。我是 小A猪崽 AI 助手，有什么可以帮助您的吗？您可以询问关于游戏服务器、套餐价格、技术支持等问题。'
  }
])

onMounted(() => {
  checkAuth()
  scrollToBottom()
})

const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
}

const formatMessage = (content) => {
  // 检测是否包含图片 URL（以 http 开头且包含图片扩展名或 base64 图片）
  const imageUrlRegex = /(https?:\/\/[^\s]+\.(jpg|jpeg|png|gif|webp|bmp)(\?[^\s]*)?)/gi
  const base64Regex = /(data:image\/[^;]+;base64,[^\s]+)/gi

  let formatted = content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')

  // 将图片 URL 转换为 img 标签
  formatted = formatted.replace(imageUrlRegex, '<img src="$1" alt="生成的图片" class="ai-generated-image" />')
  formatted = formatted.replace(base64Regex, '<img src="$1" alt="生成的图片" class="ai-generated-image" />')

  return formatted
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  if (!auth.isLoggedIn) return

  const content = inputMessage.value.trim()
  if (!content || isLoading.value) return

  messages.value.push({ role: 'user', content })
  inputMessage.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    const config = getAIConfig()
    const isImage = isImageRequest(content)

    let assistantMessage
    if (isImage) {
      assistantMessage = await sendImageRequest(content, config)
    } else {
      assistantMessage = await sendChatRequest(config)
    }

    messages.value.push({ role: 'assistant', content: assistantMessage })
  } catch (error) {
    console.error('Request error:', error)
    const errorMsg = error.message?.includes('429')
      ? '◈ 请求过于频繁，请稍后再试。'
      : '◈ 连接异常：请检查后端服务是否正常运行。'
    messages.value.push({ role: 'assistant', content: errorMsg })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

// 发送聊天请求
const sendChatRequest = async (config) => {
  const requestMessages = [
    { role: 'system', content: config.systemPrompt || props.systemPrompt },
    ...messages.value.map(m => ({ role: m.role, content: m.content }))
  ]

  const response = await fetch(props.apiEndpoint || getBackendChatEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: requestMessages,
      model: config.model,
      max_tokens: config.maxTokens || 1000,
      temperature: config.temperature || 0.7,
      apiBaseUrl: config.apiBaseUrl,
      apiKey: config.apiKey,
      isImageGeneration: false
    })
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || '◈ 系统错误：无法处理您的请求。'
}

// 发送画图请求
const sendImageRequest = async (prompt, config) => {
  console.log(`🎨 画图请求: ${prompt}, 模型: ${config.imageModel}`)

  const response = await fetch(props.apiEndpoint || getBackendChatEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: prompt }],
      model: config.imageModel || config.model,
      max_tokens: 4096,
      temperature: 0.7,
      apiBaseUrl: config.apiBaseUrl,
      apiKey: config.apiKey,
      isImageGeneration: true
    })
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || '◈ 图片生成失败，请重试。'
}
</script>

<style scoped>
.chat-window {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  max-height: 550px;
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  overflow: hidden;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.chat-window::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.chat-window.minimized {
  max-height: 60px;
}

.chat-header {
  background: rgba(10, 10, 15, 0.9);
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
}

.chat-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--cyber-cyan);
}

.chat-icon {
  color: var(--cyber-pink);
}

.status-indicator {
  width: 8px;
  height: 8px;
  background: var(--cyber-green);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--cyber-green);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.chat-controls {
  display: flex;
  gap: 0.5rem;
}

.control-btn {
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  font-size: 0.8rem;
}

.control-btn:hover {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.chat-body {
  display: flex;
  flex-direction: column;
  height: 440px;
}

/* 登录提示 */
.login-prompt {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

.lock-icon {
  font-size: 3rem;
  color: var(--cyber-pink);
  margin-bottom: 1rem;
}

.login-prompt h3 {
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
}

.login-prompt p {
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 1.5rem;
}

.login-prompt .btn {
  padding: 0.8rem 2rem;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message {
  display: flex;
  gap: 0.75rem;
  max-width: 90%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.assistant {
  align-self: flex-start;
}

.message-avatar {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
  border: 1px solid;
}

.message.assistant .message-avatar {
  background: rgba(0, 240, 255, 0.1);
  border-color: rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
}

.message.user .message-avatar {
  background: rgba(255, 0, 255, 0.1);
  border-color: rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
}

.message-content {
  padding: 0.75rem 1rem;
  font-size: 0.9rem;
  line-height: 1.5;
  border: 1px solid;
}

.message.assistant .message-content {
  background: rgba(10, 10, 15, 0.8);
  border-color: rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
}

.message.user .message-content {
  background: rgba(0, 240, 255, 0.1);
  border-color: rgba(0, 240, 255, 0.3);
  color: #fff;
}

.message-text code {
  background: rgba(0, 240, 255, 0.2);
  padding: 0.1rem 0.3rem;
  font-family: 'Orbitron', monospace;
  font-size: 0.85rem;
  color: var(--cyber-cyan);
}

/* AI 生成的图片样式 */
.message-text :deep(.ai-generated-image) {
  max-width: 100%;
  max-height: 300px;
  margin: 0.5rem 0;
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 4px;
  display: block;
  object-fit: contain;
  background: rgba(0, 0, 0, 0.3);
}

.message-text :deep(.ai-generated-image):hover {
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 0.5rem 0;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  background: var(--cyber-cyan);
  animation: typing 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(1) { animation-delay: 0s; }
.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typing {
  0%, 100% { transform: translateY(0); opacity: 0.5; }
  50% { transform: translateY(-5px); opacity: 1; }
}

.chat-input-area {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid rgba(0, 240, 255, 0.2);
  background: rgba(10, 10, 15, 0.5);
}

.chat-input-area input {
  flex: 1;
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.3s;
}

.chat-input-area input:focus {
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
}

.chat-input-area input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.chat-input-area button {
  padding: 0.75rem 1.2rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid var(--cyber-cyan);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.chat-input-area button:hover:not(:disabled) {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.5);
}

.chat-input-area button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chat-footer-line {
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

@keyframes border-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@media (max-width: 768px) {
  .chat-window {
    width: calc(100% - 40px);
    right: 20px;
    left: 20px;
  }
}
</style>
