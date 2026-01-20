import express from 'express'
import UserModel from '../models/User.js'
import { generateToken, authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, contact } = req.body

    // 验证必填字段
    if (!username || !email || !password) {
      return res.status(400).json({ error: '用户名、邮箱和密码为必填项' })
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
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: '请输入用户名和密码' })
    }

    // 查找用户
    const user = await UserModel.findByUsername(username)
    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    // 验证密码
    const isValid = await UserModel.verifyPassword(password, user.password)
    if (!isValid) {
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

    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
        permissions: {
          vipLevel: user.vip_level,
          canSubmitServer: user.can_submit_server,
          maxServerSubmit: user.max_server_submit,
          canUseAI: user.can_use_ai,
          canComment: user.can_comment
        }
      }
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

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      permissions: {
        vipLevel: user.vip_level,
        canSubmitServer: user.can_submit_server,
        maxServerSubmit: user.max_server_submit,
        canUseAI: user.can_use_ai,
        canComment: user.can_comment
      },
      createdAt: user.created_at
    })
  } catch (error) {
    console.error('获取用户信息错误:', error)
    res.status(500).json({ error: '获取用户信息失败' })
  }
})

// 验证 Token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user })
})

export default router
