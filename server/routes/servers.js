import express from 'express'
import { ServerModel, CommunityServerModel } from '../models/Server.js'
import { authenticateToken, requireAdmin, optionalAuth } from '../middleware/auth.js'

const router = express.Router()

// ========== 官方服务器 ==========

// 获取所有官方服务器（公开）
router.get('/official', async (req, res) => {
  try {
    const servers = await ServerModel.findAll()
    res.json(servers)
  } catch (error) {
    console.error('获取官方服务器错误:', error)
    res.status(500).json({ error: '获取服务器列表失败' })
  }
})

// 创建官方服务器（管理员）
router.post('/official', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const server = await ServerModel.create(req.body)
    res.status(201).json({ message: '服务器创建成功', server })
  } catch (error) {
    console.error('创建官方服务器错误:', error)
    res.status(500).json({ error: '创建服务器失败' })
  }
})

// 更新官方服务器（管理员）
router.put('/official/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const server = await ServerModel.update(req.params.id, req.body)
    res.json({ message: '服务器更新成功', server })
  } catch (error) {
    console.error('更新官方服务器错误:', error)
    res.status(500).json({ error: '更新服务器失败' })
  }
})

// 删除官方服务器（管理员）
router.delete('/official/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await ServerModel.delete(req.params.id)
    res.json({ message: '服务器删除成功' })
  } catch (error) {
    console.error('删除官方服务器错误:', error)
    res.status(500).json({ error: '删除服务器失败' })
  }
})

// ========== 社区服务器 ==========

// 获取所有在线的社区服务器（公开）
router.get('/community', async (req, res) => {
  try {
    const servers = await CommunityServerModel.findOnline()
    res.json(servers)
  } catch (error) {
    console.error('获取社区服务器错误:', error)
    res.status(500).json({ error: '获取服务器列表失败' })
  }
})

// 获取待审核的社区服务器（管理员）
router.get('/community/pending', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const servers = await CommunityServerModel.findPending()
    res.json(servers)
  } catch (error) {
    console.error('获取待审核服务器错误:', error)
    res.status(500).json({ error: '获取服务器列表失败' })
  }
})

// 获取用户自己的服务器
router.get('/community/my', authenticateToken, async (req, res) => {
  try {
    const servers = await CommunityServerModel.findBySubmitter(req.user.id)
    res.json(servers)
  } catch (error) {
    console.error('获取我的服务器错误:', error)
    res.status(500).json({ error: '获取服务器列表失败' })
  }
})

// 提交社区服务器（需登录）
router.post('/community', authenticateToken, async (req, res) => {
  try {
    const serverData = {
      ...req.body,
      submitterId: req.user.id,
      submitterName: req.user.username
    }
    const server = await CommunityServerModel.create(serverData)
    res.status(201).json({ message: '服务器提交成功，等待审核', server })
  } catch (error) {
    console.error('提交社区服务器错误:', error)
    res.status(500).json({ error: '提交服务器失败' })
  }
})

// 更新社区服务器（用户自己的或管理员）
router.put('/community/:id', authenticateToken, async (req, res) => {
  try {
    const server = await CommunityServerModel.findById(req.params.id)
    if (!server) {
      return res.status(404).json({ error: '服务器不存在' })
    }

    // 检查权限：只有提交者或管理员可以修改
    if (server.submitter_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权修改此服务器' })
    }

    // 如果是用户修改，状态变为待审核
    const updateData = { ...req.body }
    if (req.user.role !== 'admin') {
      updateData.status = 'pending'
    }

    const updated = await CommunityServerModel.update(req.params.id, updateData)
    res.json({
      message: req.user.role === 'admin' ? '服务器更新成功' : '服务器已更新，等待重新审核',
      server: updated
    })
  } catch (error) {
    console.error('更新社区服务器错误:', error)
    res.status(500).json({ error: '更新服务器失败' })
  }
})

// 审核通过社区服务器（管理员）
router.post('/community/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const server = await CommunityServerModel.approve(req.params.id)
    res.json({ message: '服务器审核通过', server })
  } catch (error) {
    console.error('审核服务器错误:', error)
    res.status(500).json({ error: '审核失败' })
  }
})

// 删除社区服务器（用户自己的或管理员）
router.delete('/community/:id', authenticateToken, async (req, res) => {
  try {
    const server = await CommunityServerModel.findById(req.params.id)
    if (!server) {
      return res.status(404).json({ error: '服务器不存在' })
    }

    // 检查权限
    if (server.submitter_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权删除此服务器' })
    }

    await CommunityServerModel.delete(req.params.id)
    res.json({ message: '服务器删除成功' })
  } catch (error) {
    console.error('删除社区服务器错误:', error)
    res.status(500).json({ error: '删除服务器失败' })
  }
})

export default router
