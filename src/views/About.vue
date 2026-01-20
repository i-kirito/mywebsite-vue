<template>
  <div class="about-page">
    <section class="page-header">
      <div class="header-bg"></div>
      <span class="section-tag">ABOUT US</span>
      <h1><span class="text-gradient">关于</span>我们</h1>
      <p>专业的游戏服务器托管团队</p>
    </section>

    <!-- AI 助手区域 (内嵌) -->
    <section class="ai-section">
      <div class="section-header">
        <span class="section-tag">AI ASSISTANT</span>
        <h2>智能客服</h2>
      </div>

      <div class="ai-chat-container">
        <div class="chat-header-inline">
          <div class="chat-title">
            <span class="chat-icon">◈</span>
            <span>小A猪崽 AI 助手</span>
            <span class="status-indicator"></span>
          </div>
        </div>

        <!-- 未登录提示 -->
        <div v-if="!auth.isLoggedIn" class="login-prompt-inline">
          <div class="lock-icon">◈</div>
          <h3>系统锁定</h3>
          <p>登录后即可使用 AI 助手功能</p>
          <router-link to="/login" class="btn">▸ 立即登录</router-link>
        </div>

        <!-- 无AI权限提示 -->
        <div v-else-if="!canUseAI" class="login-prompt-inline">
          <div class="lock-icon">🔒</div>
          <h3>权限不足</h3>
          <p>您当前没有使用AI助手的权限，请联系管理员开通</p>
        </div>

        <!-- 已登录且有权限 - 显示聊天 -->
        <template v-else>
          <div class="messages-inline" ref="messagesContainer">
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

          <div class="chat-input-inline">
            <input
              v-model="inputMessage"
              @keyup.enter="sendMessage"
              placeholder="输入您的问题..."
              :disabled="isLoading"
            />
            <button @click="sendMessage" :disabled="isLoading || !inputMessage.trim()">
              ▸ 发送
            </button>
          </div>
        </template>
      </div>
    </section>

    <!-- 留言板块 -->
    <section class="guestbook-section">
      <div class="section-header">
        <span class="section-tag">GUESTBOOK</span>
        <h2>访客留言</h2>
      </div>

      <!-- 发表留言 -->
      <div class="comment-form-container">
        <div v-if="!auth.isLoggedIn" class="login-prompt-inline">
          <div class="lock-icon">💬</div>
          <h3>登录后发表留言</h3>
          <p>登录即可参与讨论，分享您的想法</p>
          <router-link to="/login" class="btn">▸ 立即登录</router-link>
        </div>

        <div v-else-if="!canComment" class="login-prompt-inline">
          <div class="lock-icon">🔒</div>
          <h3>权限不足</h3>
          <p>您当前没有留言权限，请联系管理员开通</p>
        </div>

        <div v-else class="comment-form">
          <div class="form-header">
            <div class="user-avatar">{{ auth.user?.username?.charAt(0).toUpperCase() }}</div>
            <span class="user-name">{{ auth.user?.username }}</span>
          </div>
          <textarea
            v-model="newComment"
            placeholder="写下您的留言..."
            rows="3"
            maxlength="500"
          ></textarea>
          <div class="form-footer">
            <span class="char-count">{{ newComment.length }}/500</span>
            <button
              class="btn"
              @click="submitComment"
              :disabled="!newComment.trim() || isSubmitting"
            >
              {{ isSubmitting ? '发送中...' : '▸ 发表留言' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 留言列表 -->
      <div class="comments-list">
        <div v-if="comments.length === 0" class="empty-state">
          <div class="empty-icon">💬</div>
          <p>暂无留言，成为第一个留言的人吧！</p>
        </div>

        <div v-else class="comment-card" v-for="comment in comments" :key="comment.id">
          <div class="comment-header">
            <div class="comment-avatar" :class="{ admin: comment.isAdmin }">
              {{ comment.username.charAt(0).toUpperCase() }}
            </div>
            <div class="comment-meta">
              <span class="comment-username">{{ comment.username }}</span>
              <span v-if="comment.isAdmin" class="admin-badge">管理员</span>
              <span class="comment-time">{{ comment.createdAt }}</span>
            </div>
            <button
              v-if="auth.user?.role === 'admin' || auth.user?.username === comment.username"
              class="delete-btn"
              @click="deleteComment(comment.id)"
            >
              ✕
            </button>
          </div>
          <div class="comment-content">{{ comment.content }}</div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useAuth, checkAuth } from '../store/auth'
import { getAIConfig, getBackendChatEndpoint } from '../store/aiConfig'

const auth = useAuth()
const aiConfig = getAIConfig()

// 检查留言权限
const canComment = computed(() => {
  return auth.user?.permissions?.canComment || auth.user?.role === 'admin'
})

// 检查AI权限
const canUseAI = computed(() => {
  return auth.user?.permissions?.canUseAI || auth.user?.role === 'admin'
})

// 留言相关
const COMMENTS_KEY = 'cyberserver_guestbook'
const newComment = ref('')
const isSubmitting = ref(false)

// 从 localStorage 加载留言
function loadComments() {
  try {
    const saved = localStorage.getItem(COMMENTS_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载留言失败:', e)
  }
  return []
}

// 保存留言到 localStorage
function saveComments(data) {
  try {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存留言失败:', e)
  }
}

const comments = ref(loadComments())

// 发表留言
const submitComment = () => {
  if (!newComment.value.trim() || !auth.isLoggedIn || !canComment.value) return

  isSubmitting.value = true

  // 模拟延迟
  setTimeout(() => {
    const comment = {
      id: Date.now(),
      username: auth.user.username,
      content: newComment.value.trim(),
      createdAt: new Date().toLocaleString('zh-CN'),
      isAdmin: auth.user.role === 'admin'
    }

    comments.value.unshift(comment)
    saveComments(comments.value)
    newComment.value = ''
    isSubmitting.value = false
  }, 300)
}

// 删除留言
const deleteComment = (commentId) => {
  if (confirm('确定要删除这条留言吗？')) {
    const index = comments.value.findIndex(c => c.id === commentId)
    if (index > -1) {
      comments.value.splice(index, 1)
      saveComments(comments.value)
    }
  }
}

// AI 聊天相关 - 使用集中配置
const inputMessage = ref('')
const isLoading = ref(false)
const messagesContainer = ref(null)

const messages = ref([
  {
    role: 'assistant',
    content: aiConfig.welcomeMessage
  }
])

onMounted(() => {
  checkAuth()
})

const formatMessage = (content) => {
  return content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  if (!auth.isLoggedIn || !canUseAI.value) return

  const content = inputMessage.value.trim()
  if (!content || isLoading.value) return

  messages.value.push({ role: 'user', content })
  inputMessage.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    const assistantMessage = await sendChatRequest()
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
const sendChatRequest = async () => {
  const requestMessages = [
    { role: 'system', content: aiConfig.systemPrompt },
    ...messages.value.map(m => ({ role: m.role, content: m.content }))
  ]

  const response = await fetch(getBackendChatEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: requestMessages,
      model: aiConfig.model,
      max_tokens: aiConfig.maxTokens || 1000,
      temperature: aiConfig.temperature || 0.7,
      apiBaseUrl: aiConfig.apiBaseUrl,
      apiKey: aiConfig.apiKey
    })
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || '◈ 系统错误：无法处理您的请求。'
}
</script>

<style scoped>
.about-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* Page Header */
.page-header {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 4rem 3rem;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.page-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 0%, rgba(0, 240, 255, 0.1) 0%, transparent 50%);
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

.page-header h1 {
  font-size: 2.5rem;
  color: #fff;
  margin-bottom: 0.5rem;
}

.text-gradient {
  background: var(--gradient-cyber);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 1.1rem;
}

/* Section Header */
.section-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.section-header h2 {
  font-size: 2rem;
  color: #fff;
}

/* AI Section */
.ai-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  position: relative;
}

.ai-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.ai-chat-container {
  max-width: 800px;
  margin: 0 auto;
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.3);
  overflow: hidden;
}

.chat-header-inline {
  background: rgba(10, 10, 15, 0.9);
  padding: 1rem 1.5rem;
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

/* Login Prompt */
.login-prompt-inline {
  padding: 4rem 2rem;
  text-align: center;
}

.lock-icon {
  font-size: 3rem;
  color: var(--cyber-pink);
  margin-bottom: 1rem;
}

.login-prompt-inline h3 {
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
}

.login-prompt-inline p {
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 1.5rem;
}

.login-prompt-inline .btn {
  padding: 0.8rem 2rem;
}

/* Messages */
.messages-inline {
  height: 350px;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message {
  display: flex;
  gap: 0.75rem;
  max-width: 85%;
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

/* Chat Input */
.chat-input-inline {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid rgba(0, 240, 255, 0.2);
  background: rgba(10, 10, 15, 0.5);
}

.chat-input-inline input {
  flex: 1;
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.3s;
}

.chat-input-inline input:focus {
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
}

.chat-input-inline input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.chat-input-inline button {
  padding: 0.75rem 1.5rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid var(--cyber-cyan);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.chat-input-inline button:hover:not(:disabled) {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.5);
}

.chat-input-inline button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Guestbook Section */
.guestbook-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  position: relative;
}

.guestbook-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

/* Comment Form */
.comment-form-container {
  max-width: 800px;
  margin: 0 auto 2rem;
}

.comment-form {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.user-avatar {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
}

.user-name {
  color: var(--cyber-cyan);
  font-weight: 600;
}

.comment-form textarea {
  width: 100%;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.95rem;
  line-height: 1.6;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

.comment-form textarea:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
}

.comment-form textarea::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
}

.char-count {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

/* Comments List */
.comments-list {
  max-width: 800px;
  margin: 0 auto;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  background: rgba(10, 10, 15, 0.5);
  border: 1px dashed rgba(0, 240, 255, 0.2);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.5);
}

/* Comment Card */
.comment-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
  margin-bottom: 1rem;
  transition: all 0.3s;
}

.comment-card:hover {
  border-color: rgba(0, 240, 255, 0.3);
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  flex-shrink: 0;
}

.comment-avatar.admin {
  background: rgba(255, 0, 255, 0.1);
  border-color: rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
}

.comment-meta {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.comment-username {
  color: #fff;
  font-weight: 600;
}

.admin-badge {
  background: linear-gradient(90deg, var(--cyber-pink), var(--cyber-purple));
  color: #fff;
  padding: 0.15rem 0.5rem;
  font-size: 0.7rem;
  font-family: 'Orbitron', sans-serif;
}

.comment-time {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(255, 0, 64, 0.3);
  color: var(--cyber-red);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  opacity: 0;
}

.comment-card:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: var(--cyber-red);
  border-color: var(--cyber-red);
  color: #fff;
}

.comment-content {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.7;
  padding-left: 48px;
}

@media (max-width: 768px) {
  .messages-inline {
    height: 280px;
  }

  .comment-content {
    padding-left: 0;
    margin-top: 0.5rem;
  }

  .form-footer {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }

  .form-footer .btn {
    width: 100%;
    text-align: center;
  }
}
</style>
