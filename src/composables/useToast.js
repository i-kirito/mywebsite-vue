import { ref, reactive } from 'vue'

// Toast 状态
const toastState = reactive({
  show: false,
  message: '',
  type: 'info',
  duration: 3000
})

// 显示 Toast
export function showToast(message, type = 'info', duration = 3000) {
  toastState.message = message
  toastState.type = type
  toastState.duration = duration
  toastState.show = true
}

// 快捷方法
export function showSuccess(message, duration = 3000) {
  showToast(message, 'success', duration)
}

export function showError(message, duration = 3000) {
  showToast(message, 'error', duration)
}

export function showWarning(message, duration = 3000) {
  showToast(message, 'warning', duration)
}

export function showInfo(message, duration = 3000) {
  showToast(message, 'info', duration)
}

// 隐藏 Toast
export function hideToast() {
  toastState.show = false
}

// 获取 Toast 状态（用于组件绑定）
export function useToast() {
  return toastState
}

export default {
  showToast,
  showSuccess,
  showError,
  showWarning,
  showInfo,
  hideToast,
  useToast
}
