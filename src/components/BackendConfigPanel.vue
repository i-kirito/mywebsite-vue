<template>
  <div class="backend-config">
    <!-- 配置分类标签 -->
    <div class="config-tabs">
      <button
        v-for="tab in configTabs"
        :key="tab.id"
        :class="{ active: activeConfigTab === tab.id }"
        @click="activeConfigTab = tab.id"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        {{ tab.name }}
      </button>
    </div>

    <!-- 邮件服务配置 -->
    <div v-if="activeConfigTab === 'email'" class="config-section">
      <div class="section-header">
        <h4>📧 邮件服务配置 (SMTP)</h4>
        <label class="switch-label">
          <input type="checkbox" v-model="emailConfig.enabled" @change="saveEmailConfig" />
          <span>{{ emailConfig.enabled ? '已启用' : '未启用' }}</span>
        </label>
      </div>

      <div class="config-form">
        <div class="form-group">
          <label>SMTP 服务器</label>
          <input type="text" v-model="emailConfig.smtpHost" placeholder="smtp.example.com" />
          <span class="hint">如：smtp.qq.com, smtp.163.com, smtp.gmail.com</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>端口</label>
            <input type="number" v-model="emailConfig.smtpPort" placeholder="465" />
          </div>
          <div class="form-group">
            <label>SSL/TLS</label>
            <select v-model="emailConfig.smtpSecure">
              <option :value="true">启用 SSL (推荐)</option>
              <option :value="false">不启用</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>SMTP 用户名</label>
          <input type="text" v-model="emailConfig.smtpUser" placeholder="your-email@example.com" />
        </div>

        <div class="form-group">
          <label>SMTP 密码/授权码</label>
          <input type="password" v-model="emailConfig.smtpPass" placeholder="授权码或密码" />
          <span class="hint">QQ邮箱请使用授权码，非登录密码</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>发件人邮箱</label>
            <input type="email" v-model="emailConfig.fromEmail" placeholder="noreply@example.com" />
          </div>
          <div class="form-group">
            <label>发件人名称</label>
            <input type="text" v-model="emailConfig.fromName" placeholder="小A猪崽" />
          </div>
        </div>

        <div class="form-group">
          <label>邮件模板</label>
          <div class="checkbox-group">
            <label><input type="checkbox" v-model="emailConfig.templates.welcome" /> 欢迎邮件</label>
            <label><input type="checkbox" v-model="emailConfig.templates.userApproved" /> 用户审批通过</label>
            <label><input type="checkbox" v-model="emailConfig.templates.serverApproved" /> 服务器审核通过</label>
            <label><input type="checkbox" v-model="emailConfig.templates.serverRejected" /> 服务器审核拒绝</label>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn btn-outline" @click="testSmtp" :disabled="testing">
            {{ testing ? '测试中...' : '测试连接' }}
          </button>
          <button class="btn" @click="saveEmailConfig">保存配置</button>
        </div>
      </div>
    </div>

    <!-- 双因素认证配置 -->
    <div v-if="activeConfigTab === 'twoFactor'" class="config-section">
      <div class="section-header">
        <h4>🔐 双因素认证 (2FA)</h4>
        <label class="switch-label">
          <input type="checkbox" v-model="twoFactorConfig.enabled" @change="saveTwoFactorConfig" />
          <span>{{ twoFactorConfig.enabled ? '已启用' : '未启用' }}</span>
        </label>
      </div>

      <div class="config-form">
        <div class="form-group">
          <label>应用名称</label>
          <input type="text" v-model="twoFactorConfig.issuer" placeholder="小A猪崽" />
          <span class="hint">显示在身份验证器 App 中的名称</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>验证码位数</label>
            <select v-model="twoFactorConfig.digits">
              <option :value="6">6位 (推荐)</option>
              <option :value="8">8位</option>
            </select>
          </div>
          <div class="form-group">
            <label>刷新周期 (秒)</label>
            <select v-model="twoFactorConfig.period">
              <option :value="30">30秒 (推荐)</option>
              <option :value="60">60秒</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>安全策略</label>
          <div class="checkbox-group">
            <label>
              <input type="checkbox" v-model="twoFactorConfig.requireForAdmin" />
              强制管理员开启 2FA
            </label>
            <label>
              <input type="checkbox" v-model="twoFactorConfig.allowUserEnable" />
              允许用户自行开启 2FA
            </label>
          </div>
        </div>

        <div class="info-box">
          <span class="info-icon">ℹ️</span>
          <div>
            <p><strong>后端集成说明：</strong></p>
            <p>2FA 功能需要后端支持 TOTP 协议。推荐使用以下库：</p>
            <ul>
              <li>Node.js: <code>speakeasy</code> 或 <code>otplib</code></li>
              <li>Python: <code>pyotp</code></li>
              <li>PHP: <code>pragmarx/google2fa</code></li>
            </ul>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn" @click="saveTwoFactorConfig">保存配置</button>
        </div>
      </div>
    </div>

    <!-- API 配置 -->
    <div v-if="activeConfigTab === 'api'" class="config-section">
      <div class="section-header">
        <h4>🔌 API 配置</h4>
      </div>

      <div class="config-form">
        <div class="form-group">
          <label>后端 API 地址</label>
          <input type="url" v-model="apiConfig.baseUrl" placeholder="https://api.example.com" />
          <span class="hint">后端服务的基础 URL</span>
        </div>

        <div class="form-group">
          <label>请求超时 (毫秒)</label>
          <input type="number" v-model="apiConfig.timeout" placeholder="30000" />
        </div>

        <div class="form-group">
          <label>API Key</label>
          <input type="text" v-model="apiConfig.apiKey" placeholder="your-api-key" />
        </div>

        <div class="form-group">
          <label>API Secret</label>
          <input type="password" v-model="apiConfig.apiSecret" placeholder="your-api-secret" />
          <span class="hint">用于服务器间安全通信的密钥</span>
        </div>

        <div class="form-actions">
          <button class="btn" @click="saveApiConfig">保存配置</button>
        </div>
      </div>
    </div>

    <!-- Webhook 配置 -->
    <div v-if="activeConfigTab === 'webhooks'" class="config-section">
      <div class="section-header">
        <h4>🔗 Webhook 配置</h4>
        <label class="switch-label">
          <input type="checkbox" v-model="webhookConfig.enabled" @change="saveWebhookConfig" />
          <span>{{ webhookConfig.enabled ? '已启用' : '未启用' }}</span>
        </label>
      </div>

      <div class="config-form">
        <div class="form-group">
          <label>用户注册 Webhook</label>
          <input type="url" v-model="webhookConfig.onUserRegister" placeholder="https://example.com/webhook/user-register" />
        </div>

        <div class="form-group">
          <label>用户审批通过 Webhook</label>
          <input type="url" v-model="webhookConfig.onUserApproved" placeholder="https://example.com/webhook/user-approved" />
        </div>

        <div class="form-group">
          <label>服务器提交 Webhook</label>
          <input type="url" v-model="webhookConfig.onServerSubmit" placeholder="https://example.com/webhook/server-submit" />
        </div>

        <div class="form-group">
          <label>服务器审核通过 Webhook</label>
          <input type="url" v-model="webhookConfig.onServerApproved" placeholder="https://example.com/webhook/server-approved" />
        </div>

        <div class="info-box">
          <span class="info-icon">ℹ️</span>
          <div>
            <p><strong>Webhook 说明：</strong></p>
            <p>当相应事件触发时，系统会向配置的 URL 发送 POST 请求，包含事件相关数据。</p>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn" @click="saveWebhookConfig">保存配置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  getBackendConfig,
  updateEmailConfig as saveEmail,
  updateTwoFactorConfig as saveTwoFactor,
  updateApiConfig as saveApi,
  updateWebhookConfig as saveWebhook,
  testSmtpConnection
} from '../store/backendConfig'
import { showSuccess, showError, showInfo } from '../composables/useToast'

const configTabs = [
  { id: 'email', name: '邮件服务', icon: '📧' },
  { id: 'twoFactor', name: '双因素认证', icon: '🔐' },
  { id: 'api', name: 'API配置', icon: '🔌' },
  { id: 'webhooks', name: 'Webhooks', icon: '🔗' }
]

const activeConfigTab = ref('email')
const testing = ref(false)

// 获取配置
const config = getBackendConfig()
const emailConfig = reactive({ ...config.email })
const twoFactorConfig = reactive({ ...config.twoFactor })
const apiConfig = reactive({ ...config.api })
const webhookConfig = reactive({ ...config.webhooks })

// 保存邮件配置
const saveEmailConfig = () => {
  saveEmail(emailConfig)
  showSuccess('邮件配置已保存')
}

// 保存双因素认证配置
const saveTwoFactorConfig = () => {
  saveTwoFactor(twoFactorConfig)
  showSuccess('双因素认证配置已保存')
}

// 保存 API 配置
const saveApiConfig = () => {
  saveApi(apiConfig)
  showSuccess('API 配置已保存')
}

// 保存 Webhook 配置
const saveWebhookConfig = () => {
  saveWebhook(webhookConfig)
  showSuccess('Webhook 配置已保存')
}

// 测试 SMTP
const testSmtp = async () => {
  testing.value = true
  const result = await testSmtpConnection()
  testing.value = false

  if (result.success) {
    showSuccess(result.message)
  } else {
    showError(result.message)
  }
}
</script>

<style scoped>
.backend-config {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.config-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.config-tabs button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.85rem;
}

.config-tabs button:hover {
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.config-tabs button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.tab-icon {
  font-size: 1rem;
}

.config-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
  position: relative;
}

.config-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
}

.section-header h4 {
  font-family: 'Orbitron', sans-serif;
  color: var(--cyber-cyan);
  font-size: 1rem;
  margin: 0;
}

.switch-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.switch-label input {
  width: 18px;
  height: 18px;
  accent-color: var(--cyber-cyan);
}

.switch-label span {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
}

.config-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.form-group input,
.form-group select {
  padding: 0.8rem 1rem;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #fff;
  font-size: 0.9rem;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
}

.form-group .hint {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.checkbox-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: normal;
  cursor: pointer;
}

.checkbox-group input {
  width: 16px;
  height: 16px;
  accent-color: var(--cyber-cyan);
}

.info-box {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: rgba(0, 240, 255, 0.05);
  border: 1px solid rgba(0, 240, 255, 0.2);
  margin-top: 0.5rem;
}

.info-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.info-box p {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.8);
}

.info-box ul {
  margin: 0;
  padding-left: 1.2rem;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
}

.info-box code {
  background: rgba(0, 0, 0, 0.3);
  padding: 0.1rem 0.4rem;
  color: var(--cyber-cyan);
  font-size: 0.8rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

@media (max-width: 600px) {
  .config-tabs {
    flex-direction: column;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions .btn {
    width: 100%;
  }
}
</style>
