import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Features from '../views/Features.vue'
import About from '../views/About.vue'
import Contact from '../views/Contact.vue'
import Login from '../views/Login.vue'
import Admin from '../views/Admin.vue'
import UserCenter from '../views/UserCenter.vue'
import { checkAuth, useAuth, isAdmin } from '../store/auth'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: '首页 - 免费游戏服务器畅玩' }
  },
  {
    path: '/features',
    name: 'Features',
    component: Features,
    meta: { title: '游戏服务器 - 免费游戏服务器畅玩' }
  },
  {
    path: '/about',
    name: 'About',
    component: About,
    meta: { title: '关于我们 - 免费游戏服务器畅玩' }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: Contact,
    meta: { title: '爱发电服务器 - 免费游戏服务器畅玩' }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录 - 免费游戏服务器畅玩' }
  },
  {
    path: '/user',
    name: 'UserCenter',
    component: UserCenter,
    meta: { title: '用户中心 - 免费游戏服务器畅玩', requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
    meta: { title: '管理后台 - 游戏服务器', requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// 路由守卫：受保护页面每次都向服务端确认当前会话
router.beforeEach(async (to, from, next) => {
  document.title = to.meta.title || 'GameServer 游戏服务器托管'

  if (to.meta.requiresAuth || to.meta.requiresAdmin) {
    await checkAuth({ force: true })
  }

  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && !isAdmin()) {
    next('/login')
    return
  }

  // 检查是否需要登录
  const auth = useAuth()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    next('/login')
    return
  }

  next()
})

export default router
