import express from 'express'
import UserModel from '../models/User.js'
import { authenticateToken, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// 获取所有用户（管理员）
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await UserModel.findAll()
    res.json(users)
  } catch (error) {
    console.error('获取用户列表错误:', error)
    res.status(500).json({ error: '获取用户列表失败' })
  }
})

// 获取待审批用户（管理员）
router.get('/pending', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await UserModel.findPending()
    res.json(users)
  } catch (error) {
    console.error('获取待审批用户错误:', error)
    res.status(500).json({ error: '获取用户列表失败' })
  }
})

// 审批通过用户（管理员）
router.post('/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await UserModel.updateStatus(req.params.id, 'active')
    res.json({ message: '用户审批通过', user })
  } catch (error) {
    console.error('审批用户错误:', error)
    res.status(500).json({ error: '审批失败' })
  }
})

// 拒绝用户（管理员）
router.post('/:id/reject', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await UserModel.updateStatus(req.params.id, 'rejected')
    res.json({ message: '用户已拒绝', user })
  } catch (error) {
    console.error('拒绝用户错误:', error)
    res.status(500).json({ error: '操作失败' })
  }
})

// 更新用户状态（管理员）
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body
    if (!['active', 'disabled', 'pending', 'rejected'].includes(status)) {
      return res.status(400).json({ error: '无效的状态值' })
    }
    const user = await UserModel.updateStatus(req.params.id, status)
    res.json({ message: '用户状态已更新', user })
  } catch (error) {
    console.error('更新用户状态错误:', error)
    res.status(500).json({ error: '更新失败' })
  }
})

// 更新用户权限（管理员）
router.put('/:id/permissions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { vipLevel, canSubmitServer, maxServerSubmit, canUseAI, canComment } = req.body
    const user = await UserModel.updatePermissions(req.params.id, {
      vipLevel: vipLevel ?? 0,
      canSubmitServer: canSubmitServer ?? true,
      maxServerSubmit: maxServerSubmit ?? 3,
      canUseAI: canUseAI ?? false,
      canComment: canComment ?? true
    })
    res.json({ message: '用户权限已更新', user })
  } catch (error) {
    console.error('更新用户权限错误:', error)
    res.status(500).json({ error: '更新失败' })
  }
})

// 删除用户（管理员）
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // 不允许删除自己
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ error: '不能删除自己的账户' })
    }
    await UserModel.delete(req.params.id)
    res.json({ message: '用户已删除' })
  } catch (error) {
    console.error('删除用户错误:', error)
    res.status(500).json({ error: '删除失败' })
  }
})

export default router
