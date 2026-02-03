<template>
  <div class="about-page">
    <section class="page-header">
      <div class="header-bg"></div>
      <span class="section-tag">ABOUT US</span>
      <h1><span class="text-gradient">关于</span>我们</h1>
      <p>纯公益游戏服务器分享平台</p>
    </section>

    <!-- AI 助手区域 (放大版) -->
    <section class="ai-section ai-section-large">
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

    <!-- 留言板块 - 优化版 -->
    <section class="guestbook-section guestbook-compact">
      <div class="section-header section-header-small">
        <span class="section-tag">GUESTBOOK</span>
        <h2>💬 访客留言</h2>
        <p class="section-desc">分享你的想法，与社区互动</p>
      </div>

      <!-- 发表留言 -->
      <div class="comment-form-container">
        <div v-if="!auth.isLoggedIn" class="login-prompt-inline login-prompt-compact">
          <div class="lock-icon">💬</div>
          <h3>登录后发表留言</h3>
          <p>登录即可参与讨论，分享您的想法</p>
          <router-link to="/login" class="btn">▸ 立即登录</router-link>
        </div>

        <div v-else-if="!canComment" class="login-prompt-inline login-prompt-compact">
          <div class="lock-icon">🔒</div>
          <h3>权限不足</h3>
          <p>您当前没有留言权限，请联系管理员开通</p>
        </div>

        <div v-else class="comment-form comment-form-enhanced">
          <div class="form-header">
            <div class="user-avatar">{{ auth.user?.username?.charAt(0).toUpperCase() }}</div>
            <span class="user-name">{{ auth.user?.username }}</span>
            <span class="form-hint">· 发表留言</span>
          </div>
          <textarea
            v-model="newComment"
            placeholder="写下您的留言... (支持分享游戏体验、提出建议等)"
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

      <!-- 留言列表 - 时间轴形式（可拖动滚动） -->
      <div class="timeline-container">
        <div class="timeline-header" v-if="comments.length > 0">
          <span class="timeline-count">◈ 共 {{ comments.length }} 条留言</span>
          <span class="scroll-hint" v-if="comments.length > 3">拖动左侧圆点滚动浏览</span>
        </div>

        <div v-if="comments.length === 0" class="empty-state empty-state-compact">
          <div class="empty-icon">💬</div>
          <p>暂无留言，成为第一个留言的人吧！</p>
        </div>

        <!-- 时间轴滚动区域 -->
        <div v-else class="timeline-scroll-wrapper">
          <!-- 时间列（跟随滚动） -->
          <div class="timeline-time-column" ref="timelineTimeColumn">
            <div
              class="time-item"
              v-for="comment in comments"
              :key="'time-' + comment.id"
              :class="{ admin: comment.isAdmin }"
            >
              <span class="time-text">{{ comment.createdAt }}</span>
            </div>
          </div>

          <!-- 可拖动滚动条轨道 -->
          <div
            class="timeline-scrollbar-track"
            ref="scrollbarTrack"
            @mousedown="onTrackClick"
          >
            <div class="track-line"></div>
            <!-- 可拖动的滚动圆点 -->
            <div
              class="scrollbar-thumb"
              :style="{ top: scrollThumbPosition + '%' }"
              @mousedown.stop="startDrag"
              :class="{ dragging: isDragging }"
            >
              <span class="thumb-dot"></span>
              <span class="thumb-indicator">{{ Math.round(scrollProgress * 100) }}%</span>
            </div>
          </div>

          <!-- 时间轴内容滚动区域 -->
          <div
            class="timeline-scroll-content"
            ref="timelineScrollContent"
            @scroll="onContentScroll"
          >
            <div class="timeline">
              <div class="timeline-item" v-for="comment in comments" :key="comment.id">

                <!-- 时间轴内容 -->
                <div class="timeline-content">
                  <div class="timeline-card" :class="{ admin: comment.isAdmin }">
                    <!-- 卡片头部 -->
                    <div class="card-header">
                      <div class="user-info">
                        <div class="timeline-avatar" :class="{ admin: comment.isAdmin }">
                          {{ comment.username.charAt(0).toUpperCase() }}
                        </div>
                        <div class="user-details">
                          <span class="username">{{ comment.username }}</span>
                          <span v-if="comment.isAdmin" class="admin-tag">管理员</span>
                        </div>
                      </div>
                      <button
                        v-if="auth.user?.role === 'admin' || auth.user?.username === comment.username"
                        class="delete-btn"
                        @click="deleteComment(comment.id)"
                      >
                        ✕
                      </button>
                    </div>

                    <!-- 卡片内容 -->
                    <div class="card-body">
                      <p class="message-text">{{ comment.content }}</p>
                    </div>

                    <!-- 回复操作栏 -->
                    <div class="card-actions">
                      <button
                        v-if="auth.isLoggedIn && canComment"
                        class="reply-btn"
                        @click="toggleReplyForm(comment.id)"
                      >
                        💬 回复
                      </button>
                      <span class="reply-count" v-if="comment.replies?.length">
                        {{ comment.replies.length }} 条回复
                      </span>
                    </div>

                    <!-- 回复输入框 -->
                    <div v-if="replyingTo === comment.id" class="reply-form">
                      <div class="reply-input-wrapper">
                        <div class="reply-avatar">{{ auth.user?.username?.charAt(0).toUpperCase() }}</div>
                        <textarea
                          v-model="replyContent"
                          placeholder="写下你的回复..."
                          rows="2"
                          maxlength="300"
                          @keyup.ctrl.enter="submitReply(comment.id)"
                        ></textarea>
                      </div>
                      <div class="reply-form-actions">
                        <span class="reply-hint">Ctrl + Enter 发送</span>
                        <div class="reply-btns">
                          <button class="btn-cancel" @click="cancelReply">取消</button>
                          <button
                            class="btn-submit"
                            @click="submitReply(comment.id)"
                            :disabled="!replyContent.trim()"
                          >
                            发送回复
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- 回复列表 -->
                    <div v-if="comment.replies?.length" class="replies-list">
                      <div
                        class="reply-item"
                        v-for="reply in getPaginatedReplies(comment)"
                        :key="reply.id"
                        :class="{ admin: reply.isAdmin }"
                      >
                        <div class="reply-header">
                          <div class="reply-user-avatar" :class="{ admin: reply.isAdmin }">
                            {{ reply.username.charAt(0).toUpperCase() }}
                          </div>
                          <div class="reply-user-info">
                            <span class="reply-username">{{ reply.username }}</span>
                            <span v-if="reply.isAdmin" class="reply-admin-tag">管理员</span>
                            <span class="reply-time">{{ reply.createdAt }}</span>
                          </div>
                          <button
                            v-if="auth.user?.role === 'admin' || auth.user?.username === reply.username"
                            class="reply-delete-btn"
                            @click="deleteReply(comment.id, reply.id)"
                          >
                            ✕
                          </button>
                        </div>
                        <div class="reply-content">{{ reply.content }}</div>
                      </div>
                      <!-- 回复分页 -->
                      <div v-if="getReplyTotalPages(comment) > 1" class="reply-pagination">
                        <button
                          class="page-btn"
                          :disabled="getReplyCurrentPage(comment.id) === 1"
                          @click="setReplyPage(comment.id, getReplyCurrentPage(comment.id) - 1)"
                        >
                          ◂
                        </button>
                        <span class="page-info">
                          {{ getReplyCurrentPage(comment.id) }} / {{ getReplyTotalPages(comment) }}
                        </span>
                        <button
                          class="page-btn"
                          :disabled="getReplyCurrentPage(comment.id) === getReplyTotalPages(comment)"
                          @click="setReplyPage(comment.id, getReplyCurrentPage(comment.id) + 1)"
                        >
                          ▸
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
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

// 分页相关（保留回复分页）
const REPLIES_PER_PAGE = 10
const replyPages = ref({}) // 存储每条留言的回复分页状态

// 拖动滚动相关
const timelineScrollContent = ref(null)
const timelineTimeColumn = ref(null)
const scrollbarTrack = ref(null)
const isDragging = ref(false)
const scrollProgress = ref(0)
const scrollThumbPosition = computed(() => {
  // 计算滚动条圆点位置（0-90%，留出空间给圆点本身）
  return scrollProgress.value * 90
})

// 内容滚动时更新滚动条位置和时间列
const onContentScroll = () => {
  if (!timelineScrollContent.value || isDragging.value) return
  const el = timelineScrollContent.value
  const scrollableHeight = el.scrollHeight - el.clientHeight
  if (scrollableHeight > 0) {
    scrollProgress.value = el.scrollTop / scrollableHeight
  }
  // 同步时间列滚动
  if (timelineTimeColumn.value) {
    timelineTimeColumn.value.scrollTop = el.scrollTop
  }
}

// 开始拖动
const startDrag = (e) => {
  isDragging.value = true
  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
  e.preventDefault()
}

// 拖动中
const onDrag = (e) => {
  if (!isDragging.value || !scrollbarTrack.value || !timelineScrollContent.value) return

  const track = scrollbarTrack.value
  const rect = track.getBoundingClientRect()
  const trackHeight = rect.height

  // 计算鼠标在轨道中的位置（0-1）
  let progress = (e.clientY - rect.top) / trackHeight
  progress = Math.max(0, Math.min(1, progress))

  scrollProgress.value = progress

  // 同步滚动内容
  const el = timelineScrollContent.value
  const scrollableHeight = el.scrollHeight - el.clientHeight
  el.scrollTop = progress * scrollableHeight

  // 同步时间列滚动
  if (timelineTimeColumn.value) {
    timelineTimeColumn.value.scrollTop = el.scrollTop
  }
}

// 停止拖动
const stopDrag = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
}

// 点击轨道跳转
const onTrackClick = (e) => {
  if (!scrollbarTrack.value || !timelineScrollContent.value) return

  const track = scrollbarTrack.value
  const rect = track.getBoundingClientRect()
  const trackHeight = rect.height

  let progress = (e.clientY - rect.top) / trackHeight
  progress = Math.max(0, Math.min(1, progress))

  scrollProgress.value = progress

  const el = timelineScrollContent.value
  const scrollableHeight = el.scrollHeight - el.clientHeight
  el.scrollTop = progress * scrollableHeight

  // 同步时间列滚动
  if (timelineTimeColumn.value) {
    timelineTimeColumn.value.scrollTop = el.scrollTop
  }
}

// 获取回复的当前页
const getReplyCurrentPage = (commentId) => {
  return replyPages.value[commentId] || 1
}

// 设置回复的当前页
const setReplyPage = (commentId, page) => {
  replyPages.value[commentId] = page
}

// 获取回复的总页数
const getReplyTotalPages = (comment) => {
  if (!comment.replies?.length) return 0
  return Math.ceil(comment.replies.length / REPLIES_PER_PAGE)
}

// 获取分页后的回复
const getPaginatedReplies = (comment) => {
  if (!comment.replies?.length) return []
  const page = getReplyCurrentPage(comment.id)
  const start = (page - 1) * REPLIES_PER_PAGE
  const end = start + REPLIES_PER_PAGE
  return comment.replies.slice(start, end)
}

// 回复相关
const replyingTo = ref(null)
const replyContent = ref('')

// 切换回复表单
const toggleReplyForm = (commentId) => {
  if (replyingTo.value === commentId) {
    replyingTo.value = null
    replyContent.value = ''
  } else {
    replyingTo.value = commentId
    replyContent.value = ''
  }
}

// 取消回复
const cancelReply = () => {
  replyingTo.value = null
  replyContent.value = ''
}

// 提交回复
const submitReply = (commentId) => {
  if (!replyContent.value.trim() || !auth.isLoggedIn || !canComment.value) return

  const comment = comments.value.find(c => c.id === commentId)
  if (!comment) return

  // 初始化回复数组
  if (!comment.replies) {
    comment.replies = []
  }

  const reply = {
    id: Date.now(),
    username: auth.user.username,
    content: replyContent.value.trim(),
    createdAt: new Date().toLocaleString('zh-CN'),
    isAdmin: auth.user.role === 'admin'
  }

  comment.replies.push(reply)
  saveComments(comments.value)
  replyContent.value = ''
  replyingTo.value = null
}

// 删除回复
const deleteReply = (commentId, replyId) => {
  if (confirm('确定要删除这条回复吗？')) {
    const comment = comments.value.find(c => c.id === commentId)
    if (comment && comment.replies) {
      const index = comment.replies.findIndex(r => r.id === replyId)
      if (index > -1) {
        comment.replies.splice(index, 1)
        saveComments(comments.value)
      }
    }
  }
}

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

onUnmounted(() => {
  // 清理拖动事件
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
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

/* Page Header - 缩小版 */
.page-header {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem 2rem;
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
  font-size: 1.8rem;
  color: #fff;
  margin-bottom: 0.3rem;
}

.text-gradient {
  background: var(--gradient-cyber);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.95rem;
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

/* AI Section - 放大版 */
.ai-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem;
  position: relative;
}

.ai-section.ai-section-large {
  padding: 2rem 3rem 3rem;
}

.ai-section.ai-section-large .section-header {
  margin-bottom: 1.5rem;
}

.ai-section.ai-section-large .ai-chat-container {
  max-width: 100%;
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

/* Messages - 放大版 */
.messages-inline {
  height: 500px;
  overflow-y: auto;
  padding: 1.5rem;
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

.guestbook-section.guestbook-compact {
  padding: 2rem 2.5rem;
}

.section-header-small {
  margin-bottom: 1.5rem;
}

.section-header-small h2 {
  font-size: 1.5rem;
}

.section-desc {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.login-prompt-compact {
  padding: 2.5rem 1.5rem;
}

.login-prompt-compact .lock-icon {
  font-size: 2.5rem;
}

.login-prompt-compact h3 {
  font-size: 1.1rem;
}

.login-prompt-compact p {
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.login-prompt-compact .btn {
  padding: 0.6rem 1.5rem;
  font-size: 0.85rem;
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

/* Timeline - 时间轴样式 */
.timeline-container {
  max-width: 900px;
  margin: 0 auto;
}

.timeline-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-count {
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.9rem;
}

.scroll-hint {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.75rem;
  font-style: italic;
}

/* 时间轴滚动包装器 */
.timeline-scroll-wrapper {
  display: flex;
  position: relative;
}

/* 左侧时间列 */
.timeline-time-column {
  width: 100px;
  max-height: 600px;
  overflow: hidden;
  flex-shrink: 0;
}

.time-item {
  min-height: 160px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding-right: 10px;
  padding-top: 15px;
}

.time-item .time-text {
  display: block;
  color: var(--cyber-cyan);
  font-size: 0.65rem;
  font-family: 'Orbitron', sans-serif;
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.5);
  text-align: right;
  line-height: 1.5;
  white-space: pre-line;
}

.time-item.admin .time-text {
  color: var(--cyber-pink);
  text-shadow: 0 0 8px rgba(255, 0, 255, 0.5);
}

/* 可拖动滚动条轨道 */
.timeline-scrollbar-track {
  position: sticky;
  top: 20px;
  width: 40px;
  height: 500px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  z-index: 10;
  flex-shrink: 0;
  padding-top: 15px;
}

.track-line {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  top: 15px;
  bottom: 0;
  width: 4px;
  background: linear-gradient(
    to bottom,
    var(--cyber-cyan) 0%,
    var(--cyber-pink) 50%,
    var(--cyber-purple) 100%
  );
  box-shadow:
    0 0 10px rgba(0, 240, 255, 0.5),
    0 0 20px rgba(0, 240, 255, 0.3);
  border-radius: 2px;
}

/* 可拖动的滚动圆点 */
.scrollbar-thumb {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: grab;
  z-index: 11;
  transition: top 0.1s ease-out;
}

.scrollbar-thumb.dragging {
  cursor: grabbing;
  transition: none;
}

.thumb-dot {
  width: 24px;
  height: 24px;
  background: var(--cyber-bg);
  border: 3px solid var(--cyber-cyan);
  border-radius: 50%;
  box-shadow:
    0 0 20px rgba(0, 240, 255, 0.9),
    0 0 40px rgba(0, 240, 255, 0.5),
    inset 0 0 10px rgba(0, 240, 255, 0.4);
  transition: all 0.3s;
  position: relative;
}

.thumb-dot::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  background: var(--cyber-cyan);
  border-radius: 50%;
  box-shadow: 0 0 15px var(--cyber-cyan);
}

.scrollbar-thumb:hover .thumb-dot,
.scrollbar-thumb.dragging .thumb-dot {
  transform: scale(1.2);
  box-shadow:
    0 0 25px rgba(0, 240, 255, 1),
    0 0 50px rgba(0, 240, 255, 0.7);
}

.thumb-indicator {
  margin-top: 8px;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  color: var(--cyber-cyan);
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.8);
  opacity: 0;
  transition: opacity 0.3s;
  white-space: nowrap;
}

.scrollbar-thumb:hover .thumb-indicator,
.scrollbar-thumb.dragging .thumb-indicator {
  opacity: 1;
}

/* 时间轴内容滚动区域 */
.timeline-scroll-content {
  flex: 1;
  max-height: 600px;
  overflow-y: auto;
  padding-left: 30px;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
}

.timeline-scroll-content::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}

.timeline {
  position: relative;
  padding-left: 40px;
}

/* 移除内容区域的时间轴线（已被左侧滚动条轨道替代） */

.timeline-item {
  display: flex;
  margin-bottom: 2rem;
  align-items: flex-start;
  position: relative;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

/* 左侧时间 - 已移到卡片内部显示 */
.timeline-time {
  display: none;
}

.time-text {
  display: none;
}

/* 卡片内的时间显示 */
.comment-time {
  display: block;
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.75rem;
  margin-top: 2px;
}

/* 时间轴节点 - 已被左侧滚动条圆点替代，隐藏 */
.timeline-node {
  display: none;
}

.timeline-item:hover .timeline-node.admin .node-dot {
  box-shadow:
    0 0 20px rgba(255, 0, 255, 1),
    0 0 40px rgba(255, 0, 255, 0.6);
}

/* 时间轴内容 */
.timeline-content {
  flex: 1;
  padding-left: 25px;
}

.timeline-card {
  background: rgba(10, 10, 15, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.15);
  padding: 1.2rem 1.5rem;
  position: relative;
  transition: all 0.3s;
}

.timeline-card::before {
  content: '';
  position: absolute;
  left: -10px;
  top: 12px;
  width: 0;
  height: 0;
  border-top: 10px solid transparent;
  border-bottom: 10px solid transparent;
  border-right: 10px solid rgba(0, 240, 255, 0.15);
}

.timeline-card::after {
  content: '';
  position: absolute;
  left: -8px;
  top: 13px;
  width: 0;
  height: 0;
  border-top: 9px solid transparent;
  border-bottom: 9px solid transparent;
  border-right: 9px solid rgba(10, 10, 15, 0.9);
}

.timeline-card:hover {
  border-color: rgba(0, 240, 255, 0.4);
  box-shadow: 0 0 25px rgba(0, 240, 255, 0.15);
}

.timeline-card.admin {
  border-color: rgba(255, 0, 255, 0.2);
}

.timeline-card.admin::before {
  border-right-color: rgba(255, 0, 255, 0.2);
}

.timeline-card.admin:hover {
  border-color: rgba(255, 0, 255, 0.4);
  box-shadow: 0 0 25px rgba(255, 0, 255, 0.15);
}

/* 卡片头部 */
.timeline-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.timeline-avatar {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 0.9rem;
}

.timeline-avatar.admin {
  background: rgba(255, 0, 255, 0.1);
  border-color: rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
}

.user-details {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-details .username {
  color: #fff;
  font-weight: 600;
  font-size: 0.95rem;
}

.admin-tag {
  background: linear-gradient(90deg, var(--cyber-pink), var(--cyber-purple));
  color: #fff;
  padding: 0.15rem 0.5rem;
  font-size: 0.65rem;
  font-family: 'Orbitron', sans-serif;
}

.timeline-card .delete-btn {
  background: transparent;
  border: 1px solid rgba(255, 0, 64, 0.3);
  color: var(--cyber-red);
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  opacity: 0;
  font-size: 0.8rem;
}

.timeline-card:hover .delete-btn {
  opacity: 1;
}

.timeline-card .delete-btn:hover {
  background: var(--cyber-red);
  border-color: var(--cyber-red);
  color: #fff;
}

/* 卡片内容 */
.card-body {
  padding-left: 44px;
}

.card-body .message-text {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.7;
  font-size: 0.95rem;
  margin: 0;
}

/* 回复操作栏 */
.card-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-left: 44px;
  margin-top: 0.8rem;
}

.reply-btn {
  background: transparent;
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--cyber-cyan);
  padding: 0.3rem 0.8rem;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s;
}

.reply-btn:hover {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
}

.reply-count {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

/* 回复表单 */
.reply-form {
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.15);
  margin-left: 44px;
}

.reply-input-wrapper {
  display: flex;
  gap: 0.8rem;
}

.reply-avatar {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.reply-form textarea {
  flex: 1;
  padding: 0.6rem;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.85rem;
  resize: none;
  font-family: inherit;
}

.reply-form textarea:focus {
  outline: none;
  border-color: var(--cyber-cyan);
}

.reply-form textarea::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.reply-form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.8rem;
}

.reply-hint {
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.75rem;
}

.reply-btns {
  display: flex;
  gap: 0.5rem;
}

.btn-cancel {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  padding: 0.4rem 0.8rem;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cancel:hover {
  border-color: rgba(255, 255, 255, 0.4);
  color: #fff;
}

.btn-submit {
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid var(--cyber-cyan);
  color: var(--cyber-cyan);
  padding: 0.4rem 1rem;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-submit:hover:not(:disabled) {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.btn-submit:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 回复列表 */
.replies-list {
  margin-top: 1rem;
  margin-left: 44px;
  border-left: 2px solid rgba(0, 240, 255, 0.2);
  padding-left: 1rem;
}

.reply-item {
  padding: 0.8rem;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(0, 240, 255, 0.1);
  margin-bottom: 0.5rem;
  transition: all 0.3s;
}

.reply-item:last-child {
  margin-bottom: 0;
}

.reply-item:hover {
  border-color: rgba(0, 240, 255, 0.25);
}

.reply-item.admin {
  border-color: rgba(255, 0, 255, 0.15);
}

.reply-item.admin:hover {
  border-color: rgba(255, 0, 255, 0.3);
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}

.reply-user-avatar {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 0.65rem;
}

.reply-user-avatar.admin {
  background: rgba(255, 0, 255, 0.1);
  border-color: rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
}

.reply-user-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.reply-username {
  color: #fff;
  font-weight: 600;
  font-size: 0.85rem;
}

.reply-admin-tag {
  background: linear-gradient(90deg, var(--cyber-pink), var(--cyber-purple));
  color: #fff;
  padding: 0.1rem 0.4rem;
  font-size: 0.6rem;
  font-family: 'Orbitron', sans-serif;
}

.reply-time {
  color: rgba(255, 255, 255, 0.35);
  font-size: 0.7rem;
}

.reply-delete-btn {
  background: transparent;
  border: 1px solid rgba(255, 0, 64, 0.3);
  color: var(--cyber-red);
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  opacity: 0;
  font-size: 0.7rem;
}

.reply-item:hover .reply-delete-btn {
  opacity: 1;
}

.reply-delete-btn:hover {
  background: var(--cyber-red);
  border-color: var(--cyber-red);
  color: #fff;
}

.reply-content {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
  line-height: 1.6;
  padding-left: 30px;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
}

.page-btn {
  padding: 0.5rem 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--cyber-cyan);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.85rem;
}

.page-btn:hover:not(:disabled) {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
}

.page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 0.3rem;
}

.page-num {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.85rem;
}

.page-num:hover {
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.page-num.active {
  background: var(--cyber-cyan);
  border-color: var(--cyber-cyan);
  color: var(--cyber-bg);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.5);
}

/* 回复分页样式 */
.reply-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.8rem;
  padding-top: 0.8rem;
  border-top: 1px dashed rgba(0, 240, 255, 0.1);
}

.reply-pagination .page-btn {
  padding: 0.3rem 0.6rem;
  font-size: 0.75rem;
}

.reply-pagination .page-info {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.75rem;
  font-family: 'Orbitron', sans-serif;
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

@media (max-width: 768px) {
  .messages-inline {
    height: 400px;
  }

  .ai-section.ai-section-large {
    padding: 1.5rem;
  }

  .ai-section.ai-section-large .ai-chat-container {
    max-width: 100%;
  }

  /* 时间轴响应式 - 移动端隐藏左侧时间 */
  .timeline-item {
    grid-template-columns: 24px 1fr;
  }

  .timeline-time {
    display: none;
  }

  .timeline-node {
    width: 24px;
  }

  .node-dot {
    width: 12px;
    height: 12px;
    margin-top: 20px;
  }

  .timeline-content {
    padding-left: 10px;
  }

  .timeline-card {
    padding: 1rem;
  }

  .timeline-card::before,
  .timeline-card::after {
    display: none;
  }

  .timeline-card .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  /* 移动端在卡片内显示时间 */
  .timeline-card .card-header::after {
    content: attr(data-time);
    color: rgba(255, 255, 255, 0.4);
    font-size: 0.75rem;
  }

  .card-body {
    padding-left: 0;
    margin-top: 0.5rem;
  }

  .timeline-avatar {
    width: 32px;
    height: 32px;
    font-size: 0.8rem;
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
