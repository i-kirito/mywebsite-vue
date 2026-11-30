import express from 'express'
import UserModel from '../models/User.js'
import {
  generateToken,
  authenticateToken,
  setAuthCookie,
  clearAuthCookie
} from '../middleware/auth.js'

const router = express.Router()
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const LOGIN_MAX_FAILURES = 5
const loginFailures = new Map()

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    status: user.status,
    permissions: {
      vipLevel: user.vip_level,
      canSubmitServer: Boolean(user.can_submit_server),
      maxServerSubmit: user.max_server_submit,
      canUseAI: Boolean(user.can_use_ai),
      canComment: Boolean(user.can_comment)
    },
    createdAt: user.created_at
  }
}

function failureKey(req, username) {
  return `${req.ip}:${String(username).trim().toLowerCase()}`
}

function getFailure(key) {
  const entry = loginFailures.get(key)
  if (!entry) return null
  if (entry.resetAt <= Date.now()) {
    loginFailures.delete(key)
    return null
  }
  return entry
}

function recordFailure(key) {
  const current = getFailure(key)
  const next = {
    count: (current?.count || 0) + 1,
    resetAt: current?.resetAt || Date.now() + LOGIN_WINDOW_MS
  }
  loginFailures.set(key, next)
  return next
}

// 注册
router.post('/register', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    const contact = String(req.body.contact || '').trim()

    // 验证必填字段
    if (!username || !email || !password) {
      return res.status(400).json({ error: '用户名、邮箱和密码为必填项' })
    }
    if (username.length < 3 || username.length > 50) {
      return res.status(400).json({ error: '用户名长度需为 3-50 个字符' })
    }
    if (password.length < 8) {
      return res.status(400).json({ error: '密码至少需要 8 位' })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' })
    }

    // 检查用户名是否已存在
    const existingUsername = await UserModel.findByUsername(username)
    if (existingUsername) {
      return res.status(400).json({ error: '用户名已被使用' })
    }

    // 检查邮箱是否已存在
    const existingEmail = await UserModel.findByEmail(email)
    if (existingEmail) {
      return res.status(400).json({ error: '邮箱已被注册' })
    }

    // 创建用户（待审核状态）
    const user = await UserModel.create({ username, email, password, contact })

    res.status(201).json({
      message: '注册成功，请等待管理员审核',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        status: 'pending'
      }
    })
  } catch (error) {
    console.error('注册错误:', error)
    res.status(500).json({ error: '注册失败' })
  }
})

// 登录
router.post('/login', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim()
    const password = String(req.body.password || '')

    if (!username || !password) {
      return res.status(400).json({ error: '请输入用户名和密码' })
    }

    const key = failureKey(req, username)
    const failures = getFailure(key)
    if (failures?.count >= LOGIN_MAX_FAILURES) {
      const retryAfter = Math.max(1, Math.ceil((failures.resetAt - Date.now()) / 1000))
      res.set('Retry-After', String(retryAfter))
      return res.status(429).json({ error: '登录尝试次数过多，请稍后再试' })
    }

    // 查找用户
    const user = await UserModel.findByUsername(username)
    if (!user) {
      recordFailure(key)
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    // 验证密码
    const isValid = await UserModel.verifyPassword(password, user.password)
    if (!isValid) {
      recordFailure(key)
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    // 检查用户状态
    if (user.status === 'pending') {
      return res.status(403).json({ error: '账号正在审核中，请耐心等待' })
    }
    if (user.status === 'disabled') {
      return res.status(403).json({ error: '账号已被禁用' })
    }
    if (user.status === 'rejected') {
      return res.status(403).json({ error: '注册申请已被拒绝' })
    }

    // 生成 Token
    const token = generateToken(user)
    setAuthCookie(res, token)
    loginFailures.delete(key)

    res.json({
      message: '登录成功',
      user: publicUser(user)
    })
  } catch (error) {
    console.error('登录错误:', error)
    res.status(500).json({ error: '登录失败' })
  }
})

// 获取当前用户信息
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: '用户不存在' })
    }

    if (user.status !== 'active') {
      clearAuthCookie(res)
      return res.status(403).json({ error: '账户当前不可用' })
    }

    res.json(publicUser(user))
  } catch (error) {
    console.error('获取用户信息错误:', error)
    res.status(500).json({ error: '获取用户信息失败' })
  }
})

// 登出
router.post('/logout', (req, res) => {
  clearAuthCookie(res)
  res.json({ message: '已退出登录' })
})

// 验证 Token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user })
})

export default router
