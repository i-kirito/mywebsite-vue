<template>
  <footer>
    <div class="footer-top-line"></div>

    <div class="footer-content">
      <div class="footer-section brand">
        <div class="footer-logo">
          <span class="logo-icon">⚡</span>
          <span class="logo-text">小A<span class="highlight">猪崽</span></span>
        </div>
        <p class="brand-desc">专业游戏服务器托管服务商，为玩家提供稳定、低延迟、高性能的赛博级游戏服务器。</p>
        <div class="tech-badge">
          <span class="badge-icon">◈</span> NEXT-GEN GAMING INFRASTRUCTURE
        </div>
      </div>

      <div class="footer-section">
        <h4><span class="section-icon">▸</span> 快速链接</h4>
        <router-link to="/">◇ 首页</router-link>
        <router-link to="/features">◇ 服务套餐</router-link>
        <router-link to="/about">◇ 关于我们</router-link>
        <router-link to="/contact">◇ 开服咨询</router-link>
      </div>

      <div class="footer-section">
        <h4><span class="section-icon">▸</span> 支持的游戏</h4>
        <p>◇ Minecraft · CS2 · 幻兽帕鲁</p>
        <p>◇ ARK · Rust · Terraria</p>
        <p>◇ 更多游戏支持中...</p>
      </div>

      <div class="footer-section">
        <h4><span class="section-icon">▸</span> 联系我们</h4>
        <div class="contact-item">
          <span class="contact-icon qq">Q</span>
          <span>QQ群: 123456789</span>
        </div>
        <div class="contact-item">
          <span class="contact-icon wechat">W</span>
          <span>微信: GameServer_Service</span>
        </div>
        <div class="contact-item">
          <span class="contact-icon tg">T</span>
          <span>TG: @小A猪崽Bot</span>
        </div>
        <div class="contact-item">
          <span class="contact-icon email">@</span>
          <span>support@xiaazz.com</span>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-bottom-content">
        <p class="copyright">
          <span class="copy-icon">©</span> {{ currentYear }} 小A猪崽. All rights reserved.
        </p>
        <div class="footer-stats">
          <span class="stat"><span class="stat-icon">◈</span> 1000+ 服务器</span>
          <span class="stat"><span class="stat-icon">◈</span> 99.9% 在线率</span>
          <span class="stat"><span class="stat-icon">◈</span> 24/7 支持</span>
        </div>
      </div>
      <div class="circuit-decoration">
        <div class="circuit-line"></div>
        <div class="circuit-dot"></div>
        <div class="circuit-line"></div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
footer {
  background: linear-gradient(180deg, rgba(10, 10, 15, 0.95), rgba(5, 5, 10, 0.98));
  color: #e0e0e0;
  padding: 0;
  margin-top: 3rem;
  position: relative;
  border-top: 1px solid rgba(0, 240, 255, 0.2);
}

.footer-top-line {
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

.footer-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 3rem 2rem;
  display: grid;
  grid-template-columns: 1.5fr repeat(3, 1fr);
  gap: 3rem;
}

.footer-section h4 {
  font-family: 'Orbitron', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 2px;
  color: var(--cyber-cyan);
  margin-bottom: 1.5rem;
  text-transform: uppercase;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-icon {
  color: var(--cyber-pink);
}

.footer-section p,
.footer-section a {
  color: rgba(255, 255, 255, 0.6);
  text-decoration: none;
  display: block;
  margin-bottom: 0.8rem;
  font-size: 0.95rem;
  transition: all 0.3s;
}

.footer-section a:hover {
  color: var(--cyber-cyan);
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
  transform: translateX(5px);
}

/* Brand Section */
.brand {
  padding-right: 2rem;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.footer-logo .logo-icon {
  font-size: 1.5rem;
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
}

.footer-logo .logo-text {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.4rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 6px;
}

.footer-logo .highlight {
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
}

.brand-desc {
  line-height: 1.6;
  margin-bottom: 1.5rem !important;
}

.tech-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  letter-spacing: 1px;
  background: rgba(0, 240, 255, 0.05);
}

.badge-icon {
  color: var(--cyber-pink);
}

/* Contact Items */
.contact-item {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.95rem;
}

.contact-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  font-weight: 700;
  border-radius: 4px;
}

.contact-icon.qq {
  background: rgba(18, 183, 245, 0.2);
  color: #12B7F5;
  border: 1px solid rgba(18, 183, 245, 0.5);
}

.contact-icon.wechat {
  background: rgba(7, 193, 96, 0.2);
  color: #07C160;
  border: 1px solid rgba(7, 193, 96, 0.5);
}

.contact-icon.tg {
  background: rgba(0, 136, 204, 0.2);
  color: #0088cc;
  border: 1px solid rgba(0, 136, 204, 0.5);
}

.contact-icon.email {
  background: rgba(255, 0, 255, 0.2);
  color: var(--cyber-pink);
  border: 1px solid rgba(255, 0, 255, 0.5);
}

/* Footer Bottom */
.footer-bottom {
  border-top: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem 2rem;
}

.footer-bottom-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.copyright {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.copy-icon {
  color: var(--cyber-cyan);
}

.footer-stats {
  display: flex;
  gap: 2rem;
}

.stat {
  color: rgba(255, 255, 255, 0.5);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.75rem;
  letter-spacing: 1px;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.stat-icon {
  color: var(--cyber-cyan);
  font-size: 0.6rem;
}

/* Circuit Decoration */
.circuit-decoration {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1rem;
  opacity: 0.3;
}

.circuit-line {
  width: 100px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--cyber-cyan), transparent);
}

.circuit-dot {
  width: 6px;
  height: 6px;
  background: var(--cyber-cyan);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--cyber-cyan);
}

@keyframes border-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@media (max-width: 900px) {
  .footer-content {
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }

  .brand {
    grid-column: 1 / -1;
    padding-right: 0;
  }
}

@media (max-width: 600px) {
  .footer-content {
    grid-template-columns: 1fr;
  }

  .footer-bottom-content {
    flex-direction: column;
    text-align: center;
  }

  .footer-stats {
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
  }
}
</style>
