<template>
  <canvas ref="canvas" class="particle-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { getSiteConfig } from '../store/siteConfig'

const canvas = ref(null)
const siteConfig = getSiteConfig()
let ctx = null
let particles = []
let animationId = null
let mouseX = 0
let mouseY = 0

// 从 rgba 颜色中提取 RGB 值
function extractRGB(rgbaColor) {
  const match = rgbaColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (match) {
    return { r: match[1], g: match[2], b: match[3] }
  }
  // 默认青色
  return { r: 0, g: 240, b: 255 }
}

// 粒子类
class Particle {
  constructor(canvasWidth, canvasHeight, color, size) {
    this.x = Math.random() * canvasWidth
    this.y = Math.random() * canvasHeight
    this.baseSize = size || 2
    this.size = Math.random() * this.baseSize + 1
    this.speedX = (Math.random() - 0.5) * 0.5
    this.speedY = (Math.random() - 0.5) * 0.5
    this.color = color
    this.canvasWidth = canvasWidth
    this.canvasHeight = canvasHeight
  }

  updateSize(newSize) {
    this.baseSize = newSize
    this.size = Math.random() * this.baseSize + 1
  }

  update() {
    this.x += this.speedX
    this.y += this.speedY

    // 边界检测
    if (this.x > this.canvasWidth) this.x = 0
    if (this.x < 0) this.x = this.canvasWidth
    if (this.y > this.canvasHeight) this.y = 0
    if (this.y < 0) this.y = this.canvasHeight
  }

  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.fill()
  }
}

// 当前颜色的 RGB 值
let currentRGB = { r: 0, g: 240, b: 255 }

// 初始化粒子
function initParticles() {
  if (!canvas.value) return

  const rect = canvas.value.getBoundingClientRect()
  canvas.value.width = rect.width
  canvas.value.height = rect.height

  particles = []
  const particleCount = Math.floor((rect.width * rect.height) / 15000)
  const color = siteConfig.particleColor || 'rgba(0, 240, 255, 0.5)'
  const size = siteConfig.particleSize || 2
  currentRGB = extractRGB(color)

  for (let i = 0; i < Math.min(particleCount, 150); i++) {
    particles.push(new Particle(rect.width, rect.height, color, size))
  }
}

// 绘制连线
function drawConnections() {
  const maxDistance = 150
  const { r, g, b } = currentRGB

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x
      const dy = particles[i].y - particles[j].y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance < maxDistance) {
        const opacity = 1 - (distance / maxDistance)
        ctx.beginPath()
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${opacity * 0.2})`
        ctx.lineWidth = 0.5
        ctx.moveTo(particles[i].x, particles[i].y)
        ctx.lineTo(particles[j].x, particles[j].y)
        ctx.stroke()
      }
    }

    // 鼠标交互连线
    const dx = particles[i].x - mouseX
    const dy = particles[i].y - mouseY
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < 200) {
      const opacity = 1 - (distance / 200)
      ctx.beginPath()
      ctx.strokeStyle = `rgba(255, 0, 255, ${opacity * 0.3})`
      ctx.lineWidth = 0.8
      ctx.moveTo(particles[i].x, particles[i].y)
      ctx.lineTo(mouseX, mouseY)
      ctx.stroke()
    }
  }
}

// 动画循环
function animate() {
  if (!ctx || !canvas.value) return

  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)

  // 绘制背景图片（如果有）
  if (siteConfig.backgroundImage) {
    // 背景图片由 CSS 处理
  }

  // 更新和绘制粒子
  particles.forEach(particle => {
    particle.update()
    particle.draw(ctx)
  })

  // 绘制连线
  drawConnections()

  animationId = requestAnimationFrame(animate)
}

// 处理窗口大小变化
function handleResize() {
  if (!canvas.value) return

  const rect = canvas.value.getBoundingClientRect()
  canvas.value.width = rect.width
  canvas.value.height = rect.height

  // 更新粒子边界
  particles.forEach(particle => {
    particle.canvasWidth = rect.width
    particle.canvasHeight = rect.height
  })
}

// 处理鼠标移动
function handleMouseMove(e) {
  mouseX = e.clientX
  mouseY = e.clientY
}

onMounted(() => {
  if (canvas.value) {
    ctx = canvas.value.getContext('2d')
    initParticles()
    animate()

    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMouseMove)
})

// 监听配置变化
watch(() => siteConfig.particleColor, (newColor) => {
  if (newColor) {
    currentRGB = extractRGB(newColor)
    // 更新所有粒子的颜色
    particles.forEach(particle => {
      particle.color = newColor
    })
  }
}, { immediate: true })

// 监听粒子启用状态变化
watch(() => siteConfig.particleEnabled, (enabled) => {
  if (enabled && !animationId) {
    // 重新启用时初始化粒子
    initParticles()
    animate()
  } else if (!enabled && animationId) {
    // 禁用时停止动画
    cancelAnimationFrame(animationId)
    animationId = null
    if (ctx && canvas.value) {
      ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)
    }
  }
})

// 监听粒子大小变化
watch(() => siteConfig.particleSize, (newSize) => {
  if (newSize && particles.length > 0) {
    // 实时更新所有粒子的大小
    particles.forEach(particle => {
      particle.updateSize(newSize)
    })
  }
})
</script>

<style scoped>
.particle-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}
</style>
