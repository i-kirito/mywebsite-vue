<template>
  <div class="theme-switcher" ref="wrapperRef">
    <button class="theme-btn" @click="toggleDropdown" :title="currentThemeName">
      <span class="theme-icon">{{ currentThemeIcon }}</span>
    </button>

    <Transition name="dropdown">
      <div v-if="isOpen" class="theme-dropdown">
        <div class="dropdown-header">
          <span>选择主题</span>
        </div>
        <div class="theme-options">
          <button
            v-for="theme in themeList"
            :key="theme.id"
            class="theme-option"
            :class="{ active: currentTheme === theme.id }"
            @click="selectTheme(theme.id)"
          >
            <span class="option-icon">{{ theme.icon }}</span>
            <span class="option-name">{{ theme.name }}</span>
            <span v-if="currentTheme === theme.id" class="check-icon">✓</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { themes, applyTheme, getCurrentTheme, getThemeList } from '../store/theme'
import { showSuccess } from '../composables/useToast'

const wrapperRef = ref(null)
const isOpen = ref(false)
const currentTheme = ref(getCurrentTheme())

const themeList = computed(() => getThemeList())

const currentThemeIcon = computed(() => {
  return themes[currentTheme.value]?.icon || '🎨'
})

const currentThemeName = computed(() => {
  return themes[currentTheme.value]?.name || '主题'
})

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

const selectTheme = (themeId) => {
  applyTheme(themeId)
  currentTheme.value = themeId
  isOpen.value = false
  showSuccess(`已切换到${themes[themeId].name}`)
}

const handleClickOutside = (event) => {
  if (wrapperRef.value && !wrapperRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // 初始化时应用保存的主题
  applyTheme(currentTheme.value)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.theme-switcher {
  position: relative;
}

.theme-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: transparent;
  border: 1px solid rgba(0, 240, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-btn:hover {
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.3);
}

.theme-icon {
  font-size: 1.2rem;
}

.theme-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  min-width: 180px;
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  backdrop-filter: blur(10px);
  z-index: 1000;
  overflow: hidden;
}

.theme-dropdown::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.dropdown-header {
  padding: 0.8rem 1rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
  font-family: 'Orbitron', sans-serif;
  font-size: 0.8rem;
  color: var(--cyber-cyan);
}

.theme-options {
  padding: 0.5rem 0;
}

.theme-option {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  width: 100%;
  padding: 0.8rem 1rem;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s;
  text-align: left;
}

.theme-option:hover {
  background: rgba(0, 240, 255, 0.1);
}

.theme-option.active {
  background: rgba(0, 240, 255, 0.15);
  color: var(--cyber-cyan);
}

.option-icon {
  font-size: 1.2rem;
}

.option-name {
  flex: 1;
  font-size: 0.9rem;
}

.check-icon {
  color: var(--cyber-green);
  font-size: 0.9rem;
}

/* 下拉动画 */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.3s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
