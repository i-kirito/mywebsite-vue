<template>
  <div class="server-reviews">
    <!-- 评分概览 -->
    <div class="rating-overview">
      <div class="average-rating">
        <span class="rating-number">{{ averageRating.toFixed(1) }}</span>
        <div class="rating-stars">
          <span
            v-for="star in 5"
            :key="star"
            class="star"
            :class="{ filled: star <= Math.round(averageRating) }"
          >★</span>
        </div>
        <span class="review-count">{{ reviewCount }} 条评价</span>
      </div>
    </div>

    <!-- 评论表单 -->
    <div class="review-form" v-if="canReview">
      <h4>◈ 发表评价</h4>
      <div class="rating-input">
        <span class="rating-label">评分：</span>
        <div class="star-input">
          <span
            v-for="star in 5"
            :key="star"
            class="star-btn"
            :class="{ active: star <= newRating, hover: star <= hoverRating }"
            @click="newRating = star"
            @mouseenter="hoverRating = star"
            @mouseleave="hoverRating = 0"
          >★</span>
        </div>
      </div>
      <textarea
        v-model="newContent"
        placeholder="分享您对这个服务器的体验..."
        rows="3"
        maxlength="500"
      ></textarea>
      <div class="form-actions">
        <span class="char-count">{{ newContent.length }}/500</span>
        <button class="btn" @click="submitReview" :disabled="!canSubmit">
          发布评价
        </button>
      </div>
    </div>

    <div class="already-reviewed" v-else-if="userReview">
      <p>您已评价过该服务器</p>
      <button class="btn btn-outline btn-sm" @click="showEditForm = !showEditForm">
        {{ showEditForm ? '取消编辑' : '编辑评价' }}
      </button>

      <!-- 编辑表单 -->
      <div class="edit-form" v-if="showEditForm">
        <div class="rating-input">
          <span class="rating-label">评分：</span>
          <div class="star-input">
            <span
              v-for="star in 5"
              :key="star"
              class="star-btn"
              :class="{ active: star <= editRating, hover: star <= editHoverRating }"
              @click="editRating = star"
              @mouseenter="editHoverRating = star"
              @mouseleave="editHoverRating = 0"
            >★</span>
          </div>
        </div>
        <textarea
          v-model="editContent"
          rows="3"
          maxlength="500"
        ></textarea>
        <div class="form-actions">
          <button class="btn btn-outline btn-sm" @click="handleDeleteReview">删除</button>
          <button class="btn btn-sm" @click="handleUpdateReview">保存修改</button>
        </div>
      </div>
    </div>

    <div class="login-prompt" v-else-if="!isLoggedIn">
      <p>登录后可以发表评价</p>
      <router-link to="/login" class="btn btn-outline btn-sm">去登录</router-link>
    </div>

    <!-- 评论列表 -->
    <div class="reviews-list">
      <h4>◈ 用户评价 ({{ reviewCount }})</h4>

      <div v-if="reviews.length === 0" class="empty-reviews">
        <p>暂无评价，快来抢沙发吧！</p>
      </div>

      <div v-else class="review-items">
        <div
          v-for="review in reviews"
          :key="review.id"
          class="review-item"
          :class="{ 'own-review': review.username === currentUsername }"
        >
          <div class="review-header">
            <div class="reviewer-info">
              <span class="reviewer-avatar">{{ review.username.charAt(0).toUpperCase() }}</span>
              <span class="reviewer-name">{{ review.username }}</span>
              <div class="review-rating">
                <span
                  v-for="star in 5"
                  :key="star"
                  class="star small"
                  :class="{ filled: star <= review.rating }"
                >★</span>
              </div>
            </div>
            <span class="review-time">{{ formatTime(review.createdAt) }}</span>
          </div>

          <div class="review-content">{{ review.content }}</div>

          <div class="review-footer">
            <button
              class="like-btn"
              :class="{ liked: isLiked(review.id) }"
              @click="handleLike(review.id)"
            >
              <span class="like-icon">{{ isLiked(review.id) ? '❤️' : '🤍' }}</span>
              <span class="like-count">{{ review.likes || 0 }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useAuth } from '../store/auth'
import {
  getServerReviews,
  getServerRating,
  getReviewCount,
  hasUserReviewed,
  getUserReview,
  addReview,
  updateReview,
  deleteReview,
  likeReview,
  hasUserLiked,
  formatReviewTime
} from '../store/reviews'
import { showSuccess, showError, showWarning } from '../composables/useToast'

const props = defineProps({
  serverType: {
    type: String,
    required: true,
    validator: (val) => ['official', 'community'].includes(val)
  },
  serverId: {
    type: Number,
    required: true
  }
})

const auth = useAuth()
const refreshKey = ref(0)

// 表单状态
const newRating = ref(5)
const newContent = ref('')
const hoverRating = ref(0)
const showEditForm = ref(false)
const editRating = ref(5)
const editContent = ref('')
const editHoverRating = ref(0)

// 计算属性
const isLoggedIn = computed(() => auth.isLoggedIn)
const currentUsername = computed(() => auth.user?.username)

const reviews = computed(() => {
  refreshKey.value // 触发响应式
  return getServerReviews(props.serverType, props.serverId)
})

const averageRating = computed(() => {
  refreshKey.value
  return getServerRating(props.serverType, props.serverId)
})

const reviewCount = computed(() => {
  refreshKey.value
  return getReviewCount(props.serverType, props.serverId)
})

const canReview = computed(() => {
  if (!isLoggedIn.value) return false
  return !hasUserReviewed(currentUsername.value, props.serverType, props.serverId)
})

const userReview = computed(() => {
  if (!isLoggedIn.value) return null
  return getUserReview(currentUsername.value, props.serverType, props.serverId)
})

const canSubmit = computed(() => {
  return newRating.value >= 1 && newContent.value.trim().length > 0
})

// 方法
const formatTime = (time) => formatReviewTime(time)

const isLiked = (reviewId) => {
  return hasUserLiked(currentUsername.value, props.serverType, props.serverId, reviewId)
}

const submitReview = () => {
  const result = addReview(
    currentUsername.value,
    props.serverType,
    props.serverId,
    newRating.value,
    newContent.value
  )

  if (result.success) {
    showSuccess('评价发布成功')
    newRating.value = 5
    newContent.value = ''
    refreshKey.value++
  } else {
    showError(result.message)
  }
}

const handleUpdateReview = () => {
  const result = updateReview(
    currentUsername.value,
    props.serverType,
    props.serverId,
    editRating.value,
    editContent.value
  )

  if (result.success) {
    showSuccess('评价已更新')
    showEditForm.value = false
    refreshKey.value++
  } else {
    showError(result.message)
  }
}

const handleDeleteReview = () => {
  if (!confirm('确定要删除您的评价吗？')) return

  const result = deleteReview(
    currentUsername.value,
    props.serverType,
    props.serverId
  )

  if (result.success) {
    showSuccess('评价已删除')
    showEditForm.value = false
    refreshKey.value++
  } else {
    showError(result.message)
  }
}

const handleLike = (reviewId) => {
  if (!isLoggedIn.value) {
    showWarning('请先登录')
    return
  }

  const result = likeReview(
    currentUsername.value,
    props.serverType,
    props.serverId,
    reviewId
  )

  if (result.success) {
    refreshKey.value++
  }
}

// 初始化编辑表单
watch(userReview, (review) => {
  if (review) {
    editRating.value = review.rating
    editContent.value = review.content
  }
}, { immediate: true })
</script>

<style scoped>
.server-reviews {
  margin-top: 2rem;
  padding: 1.5rem;
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.server-reviews::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

/* 评分概览 */
.rating-overview {
  text-align: center;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.average-rating {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.rating-number {
  font-family: 'Orbitron', sans-serif;
  font-size: 3rem;
  font-weight: 700;
  color: var(--cyber-yellow);
  text-shadow: 0 0 20px rgba(240, 255, 0, 0.5);
}

.rating-stars {
  display: flex;
  gap: 0.25rem;
}

.star {
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.2);
}

.star.filled {
  color: var(--cyber-yellow);
  text-shadow: 0 0 10px rgba(240, 255, 0, 0.5);
}

.star.small {
  font-size: 0.9rem;
}

.review-count {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
}

/* 评论表单 */
.review-form,
.edit-form {
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.1);
}

.review-form h4 {
  font-family: 'Orbitron', sans-serif;
  color: var(--cyber-cyan);
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.rating-input {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.rating-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

.star-input {
  display: flex;
  gap: 0.25rem;
}

.star-btn {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s;
}

.star-btn.active,
.star-btn.hover {
  color: var(--cyber-yellow);
  text-shadow: 0 0 10px rgba(240, 255, 0, 0.5);
}

.review-form textarea,
.edit-form textarea {
  width: 100%;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: #fff;
  padding: 0.8rem;
  font-family: 'Rajdhani', sans-serif;
  font-size: 0.95rem;
  resize: vertical;
  min-height: 80px;
}

.review-form textarea:focus,
.edit-form textarea:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.3);
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
}

.char-count {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

/* 已评价提示 */
.already-reviewed,
.login-prompt {
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.already-reviewed p,
.login-prompt p {
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.edit-form {
  width: 100%;
  margin-top: 1rem;
}

/* 评论列表 */
.reviews-list h4 {
  font-family: 'Orbitron', sans-serif;
  color: var(--cyber-cyan);
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.empty-reviews {
  text-align: center;
  padding: 2rem;
  color: rgba(255, 255, 255, 0.4);
}

.review-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.review-item {
  padding: 1rem 1.5rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.1);
  transition: all 0.3s;
}

.review-item:hover {
  border-color: rgba(0, 240, 255, 0.3);
}

.review-item.own-review {
  border-color: rgba(0, 240, 255, 0.3);
  background: rgba(0, 240, 255, 0.05);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
}

.reviewer-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.reviewer-avatar {
  width: 32px;
  height: 32px;
  background: rgba(0, 240, 255, 0.2);
  border: 1px solid rgba(0, 240, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  color: var(--cyber-cyan);
  font-size: 0.85rem;
}

.reviewer-name {
  font-weight: 600;
  color: #fff;
}

.review-rating {
  display: flex;
  gap: 0.1rem;
}

.review-time {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

.review-content {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  font-size: 0.95rem;
  margin-bottom: 0.8rem;
}

.review-footer {
  display: flex;
  justify-content: flex-end;
}

.like-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.3rem 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.85rem;
}

.like-btn:hover {
  border-color: var(--cyber-pink);
  color: var(--cyber-pink);
}

.like-btn.liked {
  border-color: var(--cyber-pink);
  color: var(--cyber-pink);
}

.like-icon {
  font-size: 0.9rem;
}

.btn-sm {
  padding: 0.4rem 1rem;
  font-size: 0.75rem;
}

/* 响应式 */
@media (max-width: 600px) {
  .review-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .already-reviewed,
  .login-prompt {
    flex-direction: column;
    text-align: center;
  }
}
</style>
