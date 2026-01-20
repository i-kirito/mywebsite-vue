import express from 'express'
import { ChatSessionModel, ChatMessageModel } from '../models/Chat.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// ========== 会话管理 ==========

// 获取用户的所有会话
router.get('/sessions', authenticateToken, async (req, res) => {
  try {
    const sessions = await ChatSessionModel.findByUser(req.user.id)
    res.json(sessions)
  } catch (error) {
    console.error('获取会话列表错误:', error)
    res.status(500).json({ error: '获取会话列表失败' })
  }
})

// 创建新会话
router.post('/sessions', authenticateToken, async (req, res) => {
  try {
    const { title, model } = req.body
    const session = await ChatSessionModel.create(req.user.id, title, model)
    res.status(201).json({ message: '会话创建成功', session })
  } catch (error) {
    console.error('创建会话错误:', error)
    res.status(500).json({ error: '创建会话失败' })
  }
})

// 更新会话标题
router.put('/sessions/:id/title', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权修改此会话' })
    }

    const { title } = req.body
    const updated = await ChatSessionModel.updateTitle(req.params.id, title)
    res.json({ message: '会话标题已更新', session: updated })
  } catch (error) {
    console.error('更新会话标题错误:', error)
    res.status(500).json({ error: '更新失败' })
  }
})

// 更新会话模型
router.put('/sessions/:id/model', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权修改此会话' })
    }

    const { model } = req.body
    const updated = await ChatSessionModel.updateModel(req.params.id, model)
    res.json({ message: '会话模型已更新', session: updated })
  } catch (error) {
    console.error('更新会话模型错误:', error)
    res.status(500).json({ error: '更新失败' })
  }
})

// 删除会话
router.delete('/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权删除此会话' })
    }

    await ChatSessionModel.delete(req.params.id)
    res.json({ message: '会话已删除' })
  } catch (error) {
    console.error('删除会话错误:', error)
    res.status(500).json({ error: '删除失败' })
  }
})

// 清空所有会话
router.delete('/sessions', authenticateToken, async (req, res) => {
  try {
    await ChatSessionModel.deleteAllByUser(req.user.id)
    res.json({ message: '所有会话已清空' })
  } catch (error) {
    console.error('清空会话错误:', error)
    res.status(500).json({ error: '清空失败' })
  }
})

// ========== 消息管理 ==========

// 获取会话的所有消息
router.get('/sessions/:id/messages', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权访问此会话' })
    }

    const messages = await ChatMessageModel.findBySession(req.params.id)
    res.json(messages)
  } catch (error) {
    console.error('获取消息错误:', error)
    res.status(500).json({ error: '获取消息失败' })
  }
})

// 获取会话的上下文消息（最近N条）
router.get('/sessions/:id/context', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权访问此会话' })
    }

    const limit = parseInt(req.query.limit) || 20
    const messages = await ChatMessageModel.findRecentBySession(req.params.id, limit)
    // 反转顺序，让最早的消息在前面
    res.json(messages.reverse())
  } catch (error) {
    console.error('获取上下文错误:', error)
    res.status(500).json({ error: '获取上下文失败' })
  }
})

// 添加消息到会话
router.post('/sessions/:id/messages', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权操作此会话' })
    }

    const { role, content } = req.body
    if (!role || !content) {
      return res.status(400).json({ error: '消息角色和内容不能为空' })
    }

    const message = await ChatMessageModel.create(req.params.id, role, content)
    res.status(201).json({ message: '消息已保存', data: message })
  } catch (error) {
    console.error('添加消息错误:', error)
    res.status(500).json({ error: '保存消息失败' })
  }
})

// 批量添加消息（用于同时保存用户消息和AI回复）
router.post('/sessions/:id/messages/batch', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权操作此会话' })
    }

    const { messages } = req.body
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: '消息列表不能为空' })
    }

    const result = await ChatMessageModel.createMany(req.params.id, messages)
    res.status(201).json({ message: '消息已保存', ...result })
  } catch (error) {
    console.error('批量添加消息错误:', error)
    res.status(500).json({ error: '保存消息失败' })
  }
})

// 清空会话消息
router.delete('/sessions/:id/messages', authenticateToken, async (req, res) => {
  try {
    const session = await ChatSessionModel.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: '会话不存在' })
    }
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权操作此会话' })
    }

    await ChatMessageModel.deleteBySession(req.params.id)
    res.json({ message: '会话消息已清空' })
  } catch (error) {
    console.error('清空消息错误:', error)
    res.status(500).json({ error: '清空失败' })
  }
})

export default router
