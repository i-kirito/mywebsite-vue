<template>
  <Teleport to="body">
    <Transition name="toast-fade">
      <div v-if="visible" class="toast-container" :class="type">
        <div class="toast-content">
          <span class="toast-icon">{{ icon }}</span>
          <span class="toast-message">{{ message }}</span>
        </div>
        <div class="toast-progress" :style="{ animationDuration: duration + 'ms' }"></div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'info', // 'success' | 'error' | 'warning' | 'info'
    validator: (val) => ['success', 'error', 'warning', 'info'].includes(val)
  },
  duration: {
    type: Number,
    default: 3000
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:show', 'closed'])

const visible = ref(false)

const icon = computed(() => {
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: '◈'
  }
  return icons[props.type] || '◈'
})

let timer = null

watch(() => props.show, (newVal) => {
  if (newVal) {
    visible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      visible.value = false
      emit('update:show', false)
      emit('closed')
    }, props.duration)
  } else {
    visible.value = false
  }
}, { immediate: true })
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  min-width: 280px;
  max-width: 500px;
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  backdrop-filter: blur(10px);
  overflow: hidden;
}

.toast-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem 1.5rem;
}

.toast-icon {
  font-size: 1.2rem;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid;
  flex-shrink: 0;
}

.toast-message {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.95rem;
  line-height: 1.4;
}

/* 类型样式 */
.toast-container.success .toast-icon {
  color: var(--cyber-green);
  border-color: var(--cyber-green);
  background: rgba(0, 255, 157, 0.1);
}

.toast-container.error .toast-icon {
  color: var(--cyber-red);
  border-color: var(--cyber-red);
  background: rgba(255, 0, 64, 0.1);
}

.toast-container.warning .toast-icon {
  color: var(--cyber-yellow);
  border-color: var(--cyber-yellow);
  background: rgba(240, 255, 0, 0.1);
}

.toast-container.info .toast-icon {
  color: var(--cyber-cyan);
  border-color: var(--cyber-cyan);
  background: rgba(0, 240, 255, 0.1);
}

/* 进度条 */
.toast-progress {
  height: 3px;
  background: var(--gradient-cyber);
  animation: progress-shrink linear forwards;
}

@keyframes progress-shrink {
  from { width: 100%; }
  to { width: 0%; }
}

/* 动画 */
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>
