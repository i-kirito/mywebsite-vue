<template>
  <div class="afdian-page">
    <section class="page-header">
      <div class="header-bg"></div>
      <span class="section-tag">COMMUNITY SERVERS</span>
      <h1><span class="text-gradient">社区</span>服务器提交</h1>
      <p>自助提交你搭建的游戏服务器，审核通过后将展示在<router-link to="/features" class="link-highlight">服务器页面</router-link></p>
    </section>

    <!-- 审核中的服务器 -->
    <section class="showcase-section" v-if="pendingServers.length > 0">
      <div class="section-header">
        <span class="section-tag">PENDING</span>
        <h2>⏳ 审核中 ({{ pendingServers.length }})</h2>
      </div>

      <div class="pending-grid">
        <div class="pending-card" v-for="server in pendingServers" :key="server.id">
          <span class="pending-icon">{{ server.icon }}</span>
          <div class="pending-info">
            <span class="pending-name">{{ server.name }}</span>
            <span class="pending-game">{{ server.game }} · {{ server.submitter }}</span>
          </div>
          <span class="pending-status">待审核</span>
        </div>
      </div>
    </section>

    <!-- 自助提交表单 -->
    <section class="submit-section">
      <div class="submit-form" v-if="isLoggedIn">
        <div class="form-header">
          <span class="form-icon">◈</span>
          <h2>提交你的服务器</h2>
        </div>
        <p class="form-desc">
          填写以下信息提交你搭建的游戏服务器，审核通过后将实时展示在上方列表中。
        </p>

        <form @submit.prevent="submitServer">
          <div class="form-row">
            <div class="form-group">
              <label for="game">游戏类型 *</label>
              <select id="game" v-model="form.game" required>
                <option value="">请选择游戏</option>
                <option value="Minecraft">Minecraft</option>
                <option value="幻兽帕鲁">幻兽帕鲁</option>
                <option value="CS2">CS2</option>
                <option value="ARK">ARK</option>
                <option value="Rust">Rust</option>
                <option value="七日杀">七日杀</option>
                <option value="Valheim">Valheim</option>
                <option value="泰拉瑞亚">泰拉瑞亚</option>
                <option value="饥荒">饥荒联机版</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div class="form-group">
              <label for="name">服务器名称 *</label>
              <input
                type="text"
                id="name"
                v-model="form.name"
                placeholder="例如：MC原版生存服"
                required
                maxlength="30"
              >
            </div>
          </div>

          <div class="form-group">
            <label for="description">服务器简介 *</label>
            <textarea
              id="description"
              v-model="form.description"
              placeholder="简单描述你的服务器特点、版本、玩法等..."
              required
              maxlength="200"
            ></textarea>
            <span class="char-count">{{ form.description.length }}/200</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="address">服务器地址</label>
              <input
                type="text"
                id="address"
                v-model="form.address"
                placeholder="例如：play.example.com"
              >
            </div>
            <div class="form-group">
              <label for="port">端口</label>
              <input
                type="text"
                id="port"
                v-model="form.port"
                placeholder="例如：25565"
              >
            </div>
          </div>

          <div class="form-group">
            <label for="contact">联系方式</label>
            <input
              type="text"
              id="contact"
              v-model="form.contact"
              placeholder="QQ群/Discord/其他联系方式（选填）"
            >
          </div>

          <div class="submit-notice">
            <span class="notice-icon">💡</span>
            <span>提交后将进入审核队列，管理员会尽快审核。审核通过后服务器将展示在上方列表。</span>
          </div>

          <button type="submit" class="btn btn-full btn-submit" :disabled="isSubmitting">
            {{ isSubmitting ? '▸ 提交中...' : '▸ 提交服务器' }}
          </button>

          <p v-if="submitMessage" class="submit-message" :class="{ success: submitSuccess }">
            {{ submitMessage }}
          </p>
        </form>
      </div>

      <div class="login-prompt-box" v-else>
        <div class="prompt-icon">🔐</div>
        <div class="prompt-content">
          <h3>登录后提交服务器</h3>
          <p>登录账号后可以自助提交你的游戏服务器信息</p>
          <router-link to="/login" class="btn">立即登录</router-link>
        </div>
      </div>

      <!-- 提交说明 -->
      <div class="submit-guide">
        <div class="form-header">
          <span class="form-icon">◈</span>
          <h2>提交说明</h2>
        </div>

        <div class="guide-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h4>登录账号</h4>
              <p>使用已注册的账号登录网站</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h4>填写信息</h4>
              <p>填写游戏类型、服务器名称和简介</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h4>等待审核</h4>
              <p>管理员会在24小时内审核</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">4</div>
            <div class="step-content">
              <h4>上架展示</h4>
              <p>审核通过后实时展示给所有用户</p>
            </div>
          </div>
        </div>

        <div class="guide-rules">
          <h4>📋 提交规则</h4>
          <ul>
            <li>服务器必须真实可用，长期离线将被移除</li>
            <li>禁止提交违法违规内容</li>
            <li>每个账号最多提交 3 个服务器</li>
            <li>如需修改信息，请联系管理员</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 联系方式 -->
    <section class="contact-section">
      <div class="section-header">
        <span class="section-tag">CONTACT</span>
        <h2>联系管理员</h2>
      </div>

      <div class="contact-grid">
        <div class="contact-card" v-for="contact in contactInfo" :key="contact.title">
          <div class="contact-icon" :class="contact.class">{{ contact.icon }}</div>
          <div class="contact-info">
            <h4>{{ contact.title }}</h4>
            <p>{{ contact.content }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuth } from '../store/auth'
import { getAfdianServers, submitAfdianServer } from '../store/servers'
import { gameIcons, getGameIcon } from '../store/constants'
import { showSuccess, showError, showWarning } from '../composables/useToast'

const auth = useAuth()
const isLoggedIn = computed(() => auth.isLoggedIn)

const afdianServers = ref([])

onMounted(() => {
  afdianServers.value = getAfdianServers()
})

// 审核中的服务器
const pendingServers = computed(() => {
  return afdianServers.value.filter(s => s.status === 'pending')
})

const form = reactive({
  game: '',
  name: '',
  description: '',
  address: '',
  port: '',
  contact: ''
})

const isSubmitting = ref(false)
const submitMessage = ref('')
const submitSuccess = ref(false)

const submitServer = async () => {
  if (!form.game || !form.name || !form.description) {
    submitSuccess.value = false
    showWarning('请填写必填项（游戏类型、名称、简介）')
    submitMessage.value = '请填写必填项（游戏类型、名称、简介）'
    return
  }

  isSubmitting.value = true
  submitMessage.value = ''

  await new Promise(resolve => setTimeout(resolve, 1000))

  const result = submitAfdianServer({
    submitter: auth.user?.username || '匿名用户',
    game: form.game,
    icon: getGameIcon(form.game),
    name: form.name,
    description: form.description,
    address: form.address || '',
    port: form.port || '',
    contact: form.contact || ''
  })

  if (result.success) {
    submitSuccess.value = true
    submitMessage.value = '✓ 提交成功！你的服务器已进入审核队列。'
    showSuccess('提交成功！你的服务器已进入审核队列')
    // 刷新列表
    afdianServers.value = getAfdianServers()
    // 清空表单
    Object.keys(form).forEach(key => { form[key] = '' })
  } else {
    submitSuccess.value = false
    submitMessage.value = '提交失败，请稍后重试'
    showError('提交失败，请稍后重试')
  }

  isSubmitting.value = false
}

const contactInfo = ref([
  { icon: 'Q', title: 'QQ群', content: '123456789', class: 'qq' },
  { icon: '@', title: '邮箱', content: 'admin@gameserver.com', class: 'email' },
  { icon: 'D', title: 'Discord', content: 'discord.gg/gameserver', class: 'discord' }
])
</script>

<style scoped>
.afdian-page {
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

.link-highlight {
  color: var(--cyber-cyan);
  text-decoration: none;
  border-bottom: 1px solid var(--cyber-cyan);
  transition: all 0.3s;
}

.link-highlight:hover {
  color: var(--cyber-pink);
  border-bottom-color: var(--cyber-pink);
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

/* Showcase Section */
.showcase-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  position: relative;
}

.showcase-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.showcase-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1.5rem;
}

.showcase-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
  transition: all 0.3s;
}

.showcase-card:hover {
  border-color: var(--cyber-cyan);
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(0, 240, 255, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.server-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
  flex-shrink: 0;
}

.server-info {
  flex: 1;
}

.server-info h3 {
  font-size: 1.1rem;
  color: #fff;
  margin-bottom: 0.2rem;
}

.server-game {
  font-size: 0.8rem;
  color: var(--cyber-cyan);
}

.server-status {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
}

.server-status.online {
  color: var(--cyber-green);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--cyber-green);
  box-shadow: 0 0 10px var(--cyber-green);
  animation: blink 2s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.server-desc {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
}

.submitter {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
}

.submitter-icon {
  font-size: 1rem;
}

.submit-date {
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.8rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: rgba(255, 255, 255, 0.4);
}

.empty-icon {
  font-size: 4rem;
  display: block;
  margin-bottom: 1rem;
}

/* Pending Section */
.pending-section {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
}

.pending-title {
  color: var(--cyber-yellow);
  font-size: 1rem;
  margin-bottom: 1rem;
}

.pending-grid {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.pending-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(240, 255, 0, 0.05);
  border: 1px solid rgba(240, 255, 0, 0.2);
}

.pending-icon {
  font-size: 1.5rem;
}

.pending-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.pending-name {
  color: #fff;
  font-weight: 600;
}

.pending-game {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

.pending-status {
  color: var(--cyber-yellow);
  font-size: 0.75rem;
  font-family: 'Orbitron', sans-serif;
}

/* Submit Section */
.submit-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.submit-form,
.submit-guide,
.login-prompt-box {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2.5rem;
  position: relative;
}

.submit-form::before,
.submit-guide::before,
.login-prompt-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.form-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-icon {
  color: var(--cyber-pink);
  font-size: 1.2rem;
}

.form-header h2 {
  font-size: 1.5rem;
  color: var(--cyber-cyan);
}

.form-desc {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 2rem;
  line-height: 1.6;
}

/* Form Styles */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  margin-bottom: 1.5rem;
  position: relative;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  font-size: 0.9rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 1rem;
  transition: all 0.3s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.2);
}

.form-group textarea {
  min-height: 100px;
  resize: vertical;
}

.char-count {
  position: absolute;
  bottom: 0.5rem;
  right: 0.8rem;
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.75rem;
}

.submit-notice {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  padding: 1rem;
  background: rgba(0, 240, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.2);
  margin-bottom: 1.5rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  line-height: 1.5;
}

.notice-icon {
  font-size: 1.2rem;
  flex-shrink: 0;
}

.btn-full {
  width: 100%;
}

.btn-submit {
  font-size: 1.1rem;
  padding: 1rem;
}

.submit-message {
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(255, 0, 64, 0.2);
  border: 1px solid rgba(255, 0, 64, 0.3);
  color: var(--cyber-red);
  text-align: center;
}

.submit-message.success {
  background: rgba(0, 255, 157, 0.1);
  border-color: rgba(0, 255, 157, 0.3);
  color: var(--cyber-green);
}

/* Login Prompt Box */
.login-prompt-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 1.5rem;
  min-height: 300px;
}

.prompt-icon {
  font-size: 4rem;
}

.prompt-content h3 {
  color: var(--cyber-cyan);
  margin-bottom: 0.5rem;
  font-size: 1.3rem;
}

.prompt-content p {
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 1.5rem;
}

/* Submit Guide */
.guide-steps {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.step {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.step-number {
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

.step-content h4 {
  color: #fff;
  margin-bottom: 0.3rem;
  font-size: 0.95rem;
}

.step-content p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
}

.guide-rules {
  background: rgba(10, 10, 15, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
}

.guide-rules h4 {
  color: var(--cyber-cyan);
  margin-bottom: 1rem;
}

.guide-rules ul {
  list-style: none;
  padding: 0;
}

.guide-rules li {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
}

.guide-rules li::before {
  content: '▸';
  position: absolute;
  left: 0;
  color: var(--cyber-pink);
}

/* Contact Section */
.contact-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  position: relative;
}

.contact-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.contact-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(10, 10, 15, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.1);
  transition: all 0.3s;
}

.contact-card:hover {
  border-color: rgba(0, 240, 255, 0.3);
  transform: translateX(5px);
}

.contact-icon {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.contact-icon.qq {
  background: rgba(18, 183, 245, 0.2);
  color: #12B7F5;
  border: 1px solid rgba(18, 183, 245, 0.5);
}

.contact-icon.email {
  background: rgba(255, 0, 255, 0.2);
  color: var(--cyber-pink);
  border: 1px solid rgba(255, 0, 255, 0.5);
}

.contact-icon.discord {
  background: rgba(88, 101, 242, 0.2);
  color: #5865F2;
  border: 1px solid rgba(88, 101, 242, 0.5);
}

.contact-info h4 {
  color: #fff;
  font-size: 0.95rem;
  margin-bottom: 0.2rem;
}

.contact-info p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .submit-section {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .guide-steps {
    grid-template-columns: 1fr;
  }
}
</style>
