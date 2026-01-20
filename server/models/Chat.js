import { query } from '../config/database.js'

// 聊天会话模型
export const ChatSessionModel = {
  // 获取用户的所有会话
  async findByUser(userId) {
    return await query(`
      SELECT cs.*,
        (SELECT COUNT(*) FROM chat_messages WHERE session_id = cs.id) as message_count
      FROM chat_sessions cs
      WHERE cs.user_id = ?
      ORDER BY cs.updated_at DESC
    `, [userId])
  },

  // 根据ID查找会话
  async findById(id) {
    const results = await query('SELECT * FROM chat_sessions WHERE id = ?', [id])
    return results[0]
  },

  // 创建新会话
  async create(userId, title = '新对话', model = 'gemini-3-flash') {
    const result = await query(`
      INSERT INTO chat_sessions (user_id, title, model) VALUES (?, ?, ?)
    `, [userId, title, model])
    return { id: result.insertId, user_id: userId, title, model }
  },

  // 更新会话标题
  async updateTitle(id, title) {
    await query('UPDATE chat_sessions SET title = ? WHERE id = ?', [title, id])
    return { id, title }
  },

  // 更新会话模型
  async updateModel(id, model) {
    await query('UPDATE chat_sessions SET model = ? WHERE id = ?', [model, id])
    return { id, model }
  },

  // 删除会话
  async delete(id) {
    await query('DELETE FROM chat_sessions WHERE id = ?', [id])
    return { id }
  },

  // 删除用户的所有会话
  async deleteAllByUser(userId) {
    await query('DELETE FROM chat_sessions WHERE user_id = ?', [userId])
    return { success: true }
  }
}

// 聊天消息模型
export const ChatMessageModel = {
  // 获取会话的所有消息
  async findBySession(sessionId) {
    return await query(`
      SELECT * FROM chat_messages
      WHERE session_id = ?
      ORDER BY created_at ASC
    `, [sessionId])
  },

  // 获取会话的最近N条消息（用于上下文）
  async findRecentBySession(sessionId, limit = 20) {
    return await query(`
      SELECT * FROM chat_messages
      WHERE session_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `, [sessionId, limit])
  },

  // 添加消息
  async create(sessionId, role, content) {
    const result = await query(`
      INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)
    `, [sessionId, role, content])

    // 更新会话的更新时间
    await query('UPDATE chat_sessions SET updated_at = NOW() WHERE id = ?', [sessionId])

    return { id: result.insertId, session_id: sessionId, role, content }
  },

  // 批量添加消息
  async createMany(sessionId, messages) {
    const values = messages.map(m => [sessionId, m.role, m.content])
    for (const [sid, role, content] of values) {
      await query(`
        INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)
      `, [sid, role, content])
    }

    // 更新会话的更新时间
    await query('UPDATE chat_sessions SET updated_at = NOW() WHERE id = ?', [sessionId])

    return { success: true, count: messages.length }
  },

  // 删除会话的所有消息
  async deleteBySession(sessionId) {
    await query('DELETE FROM chat_messages WHERE session_id = ?', [sessionId])
    return { success: true }
  }
}

export default { ChatSessionModel, ChatMessageModel }
