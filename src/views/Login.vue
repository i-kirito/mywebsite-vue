<template>
  <div class="auth-page">
    <div class="auth-bg">
      <div class="cyber-grid"></div>
      <div class="glow-orb orb-1"></div>
      <div class="glow-orb orb-2"></div>
    </div>

    <div class="auth-container">
      <div class="auth-header">
        <div class="logo-icon">⚡</div>
        <h1>{{ isLogin ? '系统登录' : '注册申请' }}</h1>
        <p>{{ isLogin ? '欢迎回来，输入凭证访问系统' : '创建新账户，开启游戏之旅' }}</p>
      </div>

      <div class="auth-tabs">
        <button :class="{ active: isLogin }" @click="switchToLogin">
          <span class="tab-icon">◈</span> 登录
        </button>
        <button :class="{ active: !isLogin }" @click="switchToRegister">
          <span class="tab-icon">◈</span> 注册
        </button>
      </div>

      <!-- 注册成功提示 -->
      <div v-if="registerSuccess" class="success-message">
        <div class="success-icon">✓</div>
        <h3>注册申请已提交！</h3>
        <p>请等待管理员审批后方可登录。</p>
        <p class="tips">审批通过后我们会通过您预留的联系方式通知您。</p>
        <button class="btn" @click="switchToLogin">▸ 返回登录</button>
      </div>

      <!-- 登录表单 -->
      <form v-else-if="isLogin" @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label>用户名</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="loginForm.username" type="text" placeholder="请输入用户名" required>
          </div>
        </div>
        <div class="form-group">
          <label>密码</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="loginForm.password" type="password" placeholder="请输入密码" required>
          </div>
        </div>
        <p v-if="error" class="error-msg">⚠ {{ error }}</p>
        <button type="submit" class="btn btn-full">▸ 系统登录</button>
      </form>

      <!-- 注册表单 -->
      <form v-else @submit.prevent="handleRegister" class="auth-form">
        <div class="form-group">
          <label>用户名</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="registerForm.username" type="text" placeholder="请输入用户名" required>
          </div>
        </div>
        <div class="form-group">
          <label>邮箱</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="registerForm.email" type="email" placeholder="请输入邮箱" required>
          </div>
        </div>
        <div class="form-group">
          <label>联系方式 (QQ/微信/Telegram)</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="registerForm.contact" type="text" placeholder="方便管理员联系您" required>
          </div>
        </div>
        <div class="form-group">
          <label>密码</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="registerForm.password" type="password" placeholder="请输入密码（至少6位）" required minlength="6">
          </div>
        </div>
        <div class="form-group">
          <label>确认密码</label>
          <div class="input-wrapper">
            <span class="input-icon">◉</span>
            <input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码" required>
          </div>
        </div>
        <p v-if="error" class="error-msg">⚠ {{ error }}</p>
        <p class="register-notice">◈ 注册后需要管理员审批才能登录</p>
        <button type="submit" class="btn btn-full">▸ 提交注册申请</button>
      </form>

      <div v-if="!registerSuccess" class="auth-footer">
        <p v-if="isLogin">
          还没有账户？ <a href="#" @click.prevent="switchToRegister">立即注册</a>
        </p>
        <p v-else>
          已有账户？ <a href="#" @click.prevent="switchToLogin">立即登录</a>
        </p>
      </div>

      <div v-if="!registerSuccess" class="demo-accounts">
        <h4>◈ 演示账户</h4>
        <div class="demo-item">
          <span class="demo-label">管理员</span>
          <span class="demo-value">admin / admin123</span>
        </div>
        <div class="demo-item">
          <span class="demo-label">用户</span>
          <span class="demo-value">user1 / 123456</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { login, register } from '../store/auth'

const router = useRouter()
const isLogin = ref(true)
const error = ref('')
const registerSuccess = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  email: '',
  contact: '',
  password: '',
  confirmPassword: ''
})

const switchToLogin = () => {
  isLogin.value = true
  error.value = ''
  registerSuccess.value = false
}

const switchToRegister = () => {
  isLogin.value = false
  error.value = ''
  registerSuccess.value = false
}

const handleLogin = () => {
  error.value = ''
  const result = login(loginForm.username, loginForm.password)
  if (result.success) {
    if (result.user.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/')
    }
  } else {
    error.value = result.message
  }
}

const handleRegister = () => {
  error.value = ''

  if (registerForm.password !== registerForm.confirmPassword) {
    error.value = '两次密码输入不一致'
    return
  }

  if (registerForm.password.length < 6) {
    error.value = '密码至少需要6位'
    return
  }

  const result = register(
    registerForm.username,
    registerForm.password,
    registerForm.email,
    registerForm.contact
  )

  if (result.success) {
    registerSuccess.value = true
  } else {
    error.value = result.message
  }
}
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - 200px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  position: relative;
}

.auth-bg {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
}

.cyber-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    linear-gradient(90deg, rgba(0, 240, 255, 0.03) 1px, transparent 1px),
    linear-gradient(rgba(0, 240, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: rgba(0, 240, 255, 0.1);
  top: 10%;
  right: 10%;
}

.orb-2 {
  width: 300px;
  height: 300px;
  background: rgba(255, 0, 255, 0.08);
  bottom: 10%;
  left: 10%;
}

.auth-container {
  background: rgba(18, 18, 26, 0.95);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 3rem;
  width: 100%;
  max-width: 480px;
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
}

.auth-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo-icon {
  font-size: 3rem;
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
  margin-bottom: 1rem;
  animation: pulse-glow 2s infinite;
}

@keyframes pulse-glow {
  0%, 100% { text-shadow: 0 0 10px var(--cyber-cyan), 0 0 20px var(--cyber-cyan); }
  50% { text-shadow: 0 0 30px var(--cyber-cyan), 0 0 60px var(--cyber-cyan); }
}

.auth-header h1 {
  font-size: 1.8rem;
  color: #fff;
  margin-bottom: 0.5rem;
}

.auth-header p {
  color: rgba(255, 255, 255, 0.5);
}

.auth-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.auth-tabs button {
  flex: 1;
  padding: 0.8rem;
  background: rgba(10, 10, 15, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.tab-icon {
  font-size: 0.7rem;
  opacity: 0;
  transition: opacity 0.3s;
}

.auth-tabs button:hover {
  border-color: var(--cyber-cyan);
}

.auth-tabs button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.auth-tabs button.active .tab-icon {
  opacity: 1;
}

/* Success Message */
.success-message {
  text-align: center;
  padding: 2rem 0;
}

.success-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: var(--cyber-green);
  border: 2px solid var(--cyber-green);
  box-shadow: 0 0 20px rgba(0, 255, 157, 0.3);
}

.success-message h3 {
  color: var(--cyber-green);
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
}

.success-message p {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 0.5rem;
}

.success-message .tips {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 1.5rem;
}

/* Form */
.auth-form .form-group {
  margin-bottom: 1.5rem;
}

.auth-form label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: rgba(0, 240, 255, 0.5);
  font-size: 0.8rem;
}

.auth-form input {
  width: 100%;
  padding: 1rem 1rem 1rem 2.5rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 1rem;
  transition: all 0.3s;
}

.auth-form input:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.2);
}

.auth-form input:focus + .input-icon,
.input-wrapper:focus-within .input-icon {
  color: var(--cyber-cyan);
}

.error-msg {
  color: var(--cyber-red);
  margin-bottom: 1rem;
  padding: 0.8rem;
  background: rgba(255, 0, 64, 0.1);
  border: 1px solid rgba(255, 0, 64, 0.3);
  text-align: center;
  font-size: 0.9rem;
}

.register-notice {
  color: var(--cyber-yellow);
  background: rgba(240, 255, 0, 0.1);
  border: 1px solid rgba(240, 255, 0, 0.3);
  padding: 0.8rem;
  text-align: center;
  margin-bottom: 1rem;
  font-size: 0.85rem;
}

.btn-full {
  width: 100%;
  padding: 1rem;
  font-size: 1rem;
}

.auth-footer {
  text-align: center;
  margin-top: 1.5rem;
  color: rgba(255, 255, 255, 0.5);
}

.auth-footer a {
  color: var(--cyber-cyan);
  font-weight: 600;
  text-decoration: none;
}

.auth-footer a:hover {
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.demo-accounts {
  margin-top: 2rem;
  padding: 1.5rem;
  background: rgba(10, 10, 15, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.1);
}

.demo-accounts h4 {
  font-size: 0.9rem;
  color: var(--cyber-pink);
  margin-bottom: 1rem;
}

.demo-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.demo-item:last-child {
  border-bottom: none;
}

.demo-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
}

.demo-value {
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.8rem;
}
</style>
