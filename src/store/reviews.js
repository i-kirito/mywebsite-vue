import { reactive } from 'vue'

// localStorage 存储键
const REVIEWS_KEY = 'cyberserver_reviews'

// 从 localStorage 加载评论数据
function loadReviewsFromStorage() {
  try {
    const saved = localStorage.getItem(REVIEWS_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载评论数据失败:', e)
  }
  return {}
}

// 保存评论数据到 localStorage
function saveReviewsToStorage(data) {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存评论数据失败:', e)
  }
}

// 评论数据结构: { "serverType_serverId": [review1, review2, ...] }
const reviewsData = reactive(loadReviewsFromStorage())

// 生成服务器键
function getServerKey(serverType, serverId) {
  return `${serverType}_${serverId}`
}

// 获取服务器的所有评论
export function getServerReviews(serverType, serverId) {
  const key = getServerKey(serverType, serverId)
  return reviewsData[key] || []
}

// 获取服务器平均评分
export function getServerRating(serverType, serverId) {
  const reviews = getServerReviews(serverType, serverId)
  if (reviews.length === 0) return 0
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return Math.round((sum / reviews.length) * 10) / 10
}

// 获取服务器评论数量
export function getReviewCount(serverType, serverId) {
  return getServerReviews(serverType, serverId).length
}

// 检查用户是否已评论过该服务器
export function hasUserReviewed(username, serverType, serverId) {
  const reviews = getServerReviews(serverType, serverId)
  return reviews.some(r => r.username === username)
}

// 获取用户对服务器的评论
export function getUserReview(username, serverType, serverId) {
  const reviews = getServerReviews(serverType, serverId)
  return reviews.find(r => r.username === username)
}

// 添加评论
export function addReview(username, serverType, serverId, rating, content) {
  if (!username) {
    return { success: false, message: '请先登录' }
  }

  if (rating < 1 || rating > 5) {
    return { success: false, message: '评分必须在1-5之间' }
  }

  if (!content.trim()) {
    return { success: false, message: '请输入评论内容' }
  }

  if (hasUserReviewed(username, serverType, serverId)) {
    return { success: false, message: '您已经评论过该服务器' }
  }

  const key = getServerKey(serverType, serverId)

  if (!reviewsData[key]) {
    reviewsData[key] = []
  }

  const newReview = {
    id: Date.now(),
    username,
    rating,
    content: content.trim(),
    createdAt: new Date().toISOString(),
    likes: 0,
    likedBy: []
  }

  reviewsData[key].unshift(newReview)
  saveReviewsToStorage({ ...reviewsData })

  return { success: true, message: '评论成功', review: newReview }
}

// 更新评论
export function updateReview(username, serverType, serverId, rating, content) {
  if (!username) {
    return { success: false, message: '请先登录' }
  }

  const key = getServerKey(serverType, serverId)
  const reviews = reviewsData[key]

  if (!reviews) {
    return { success: false, message: '未找到评论' }
  }

  const reviewIndex = reviews.findIndex(r => r.username === username)

  if (reviewIndex === -1) {
    return { success: false, message: '未找到您的评论' }
  }

  reviews[reviewIndex].rating = rating
  reviews[reviewIndex].content = content.trim()
  reviews[reviewIndex].updatedAt = new Date().toISOString()

  saveReviewsToStorage({ ...reviewsData })

  return { success: true, message: '评论已更新' }
}

// 删除评论
export function deleteReview(username, serverType, serverId, isAdmin = false) {
  const key = getServerKey(serverType, serverId)
  const reviews = reviewsData[key]

  if (!reviews) {
    return { success: false, message: '未找到评论' }
  }

  const reviewIndex = reviews.findIndex(r => r.username === username)

  if (reviewIndex === -1) {
    return { success: false, message: '未找到评论' }
  }

  reviews.splice(reviewIndex, 1)
  saveReviewsToStorage({ ...reviewsData })

  return { success: true, message: '评论已删除' }
}

// 点赞评论
export function likeReview(username, serverType, serverId, reviewId) {
  if (!username) {
    return { success: false, message: '请先登录' }
  }

  const key = getServerKey(serverType, serverId)
  const reviews = reviewsData[key]

  if (!reviews) {
    return { success: false, message: '未找到评论' }
  }

  const review = reviews.find(r => r.id === reviewId)

  if (!review) {
    return { success: false, message: '未找到评论' }
  }

  if (!review.likedBy) {
    review.likedBy = []
  }

  const likedIndex = review.likedBy.indexOf(username)

  if (likedIndex !== -1) {
    // 取消点赞
    review.likedBy.splice(likedIndex, 1)
    review.likes = Math.max(0, (review.likes || 0) - 1)
    saveReviewsToStorage({ ...reviewsData })
    return { success: true, message: '已取消点赞', liked: false }
  } else {
    // 点赞
    review.likedBy.push(username)
    review.likes = (review.likes || 0) + 1
    saveReviewsToStorage({ ...reviewsData })
    return { success: true, message: '点赞成功', liked: true }
  }
}

// 检查用户是否已点赞
export function hasUserLiked(username, serverType, serverId, reviewId) {
  const reviews = getServerReviews(serverType, serverId)
  const review = reviews.find(r => r.id === reviewId)
  return review?.likedBy?.includes(username) || false
}

// 格式化评论时间
export function formatReviewTime(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`

  return date.toLocaleDateString('zh-CN')
}

// 获取所有评论数据（管理员用）
export function getAllReviews() {
  return reviewsData
}

export default {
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
  formatReviewTime,
  getAllReviews
}
