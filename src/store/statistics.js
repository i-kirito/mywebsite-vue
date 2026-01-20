// 统计数据计算工具
import { getUsers, getBills } from './auth'
import { gameServers, afdianServers } from './servers'
import { getAllReviews } from './reviews'
import { getAllFavorites } from './favorites'

// 获取用户统计数据
export function getUserStats() {
  const users = getUsers()

  const total = users.length
  const active = users.filter(u => u.status === 'active').length
  const pending = users.filter(u => u.status === 'pending').length
  const disabled = users.filter(u => u.status === 'disabled').length
  const admins = users.filter(u => u.role === 'admin').length
  const vipUsers = users.filter(u => (u.permissions?.vipLevel || 0) > 0).length

  return {
    total,
    active,
    pending,
    disabled,
    admins,
    regularUsers: total - admins,
    vipUsers
  }
}

// 获取服务器统计数据
export function getServerStats() {
  const official = [...gameServers]
  const community = [...afdianServers]

  const officialOnline = official.filter(s => s.status === 'online').length
  const communityOnline = community.filter(s => s.status === 'online').length
  const communityPending = community.filter(s => s.status === 'pending').length

  // 按游戏分类统计
  const gameDistribution = {}
  official.forEach(s => {
    gameDistribution[s.game] = (gameDistribution[s.game] || 0) + 1
  })
  community.forEach(s => {
    gameDistribution[s.game] = (gameDistribution[s.game] || 0) + 1
  })

  return {
    officialTotal: official.length,
    officialOnline,
    communityTotal: community.length,
    communityOnline,
    communityPending,
    totalServers: official.length + community.length,
    totalOnline: officialOnline + communityOnline,
    gameDistribution
  }
}

// 获取评论统计数据
export function getReviewStats() {
  const allReviews = getAllReviews()

  let totalReviews = 0
  let totalRating = 0
  let fiveStarCount = 0
  let oneStarCount = 0

  Object.values(allReviews).forEach(reviews => {
    reviews.forEach(review => {
      totalReviews++
      totalRating += review.rating
      if (review.rating === 5) fiveStarCount++
      if (review.rating === 1) oneStarCount++
    })
  })

  const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0

  // 评分分布
  const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  Object.values(allReviews).forEach(reviews => {
    reviews.forEach(review => {
      ratingDistribution[review.rating]++
    })
  })

  return {
    totalReviews,
    averageRating: Math.round(averageRating * 10) / 10,
    fiveStarCount,
    oneStarCount,
    ratingDistribution,
    serversWithReviews: Object.keys(allReviews).length
  }
}

// 获取收藏统计数据
export function getFavoriteStats() {
  const allFavorites = getAllFavorites()

  let totalFavorites = 0
  let usersWithFavorites = 0

  Object.values(allFavorites).forEach(favorites => {
    if (favorites.length > 0) {
      usersWithFavorites++
      totalFavorites += favorites.length
    }
  })

  // 统计最受欢迎的服务器
  const serverFavoriteCount = {}
  Object.values(allFavorites).forEach(favorites => {
    favorites.forEach(key => {
      serverFavoriteCount[key] = (serverFavoriteCount[key] || 0) + 1
    })
  })

  // 排序获取前5
  const topFavorites = Object.entries(serverFavoriteCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([key, count]) => ({ key, count }))

  return {
    totalFavorites,
    usersWithFavorites,
    averageFavoritesPerUser: usersWithFavorites > 0
      ? Math.round((totalFavorites / usersWithFavorites) * 10) / 10
      : 0,
    topFavorites
  }
}

// 获取账单统计数据
export function getBillStats() {
  const bills = getBills()

  const total = bills.length
  const paid = bills.filter(b => b.status === 'paid').length
  const pending = bills.filter(b => b.status === 'pending').length

  const totalRevenue = bills
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0)

  // 按套餐统计
  const planDistribution = {}
  bills.forEach(b => {
    planDistribution[b.plan] = (planDistribution[b.plan] || 0) + 1
  })

  return {
    total,
    paid,
    pending,
    totalRevenue,
    planDistribution
  }
}

// 获取所有统计数据汇总
export function getDashboardStats() {
  return {
    users: getUserStats(),
    servers: getServerStats(),
    reviews: getReviewStats(),
    favorites: getFavoriteStats(),
    bills: getBillStats()
  }
}

export default {
  getUserStats,
  getServerStats,
  getReviewStats,
  getFavoriteStats,
  getBillStats,
  getDashboardStats
}
