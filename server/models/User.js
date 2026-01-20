import { query } from '../config/database.js'
import bcrypt from 'bcryptjs'

// 用户模型
export const UserModel = {
  // 获取所有用户
  async findAll() {
    return await query('SELECT id, username, email, role, status, contact, vip_level, can_submit_server, max_server_submit, can_use_ai, can_comment, created_at FROM users ORDER BY created_at DESC')
  },

  // 根据 ID 查找用户
  async findById(id) {
    const results = await query('SELECT * FROM users WHERE id = ?', [id])
    return results[0]
  },

  // 根据用户名查找
  async findByUsername(username) {
    const results = await query('SELECT * FROM users WHERE username = ?', [username])
    return results[0]
  },

  // 根据邮箱查找
  async findByEmail(email) {
    const results = await query('SELECT * FROM users WHERE email = ?', [email])
    return results[0]
  },

  // 创建用户
  async create(userData) {
    const { username, email, password, contact, role = 'user', status = 'pending' } = userData
    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await query(`
      INSERT INTO users (username, email, password, contact, role, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [username, email, hashedPassword, contact || null, role, status])

    return { id: result.insertId, username, email, role, status }
  },

  // 更新用户状态
  async updateStatus(id, status) {
    await query('UPDATE users SET status = ? WHERE id = ?', [status, id])
    return { id, status }
  },

  // 更新用户权限
  async updatePermissions(id, permissions) {
    const { vipLevel, canSubmitServer, maxServerSubmit, canUseAI, canComment } = permissions
    await query(`
      UPDATE users SET
        vip_level = ?,
        can_submit_server = ?,
        max_server_submit = ?,
        can_use_ai = ?,
        can_comment = ?
      WHERE id = ?
    `, [vipLevel, canSubmitServer, maxServerSubmit, canUseAI, canComment, id])
    return { id, ...permissions }
  },

  // 删除用户
  async delete(id) {
    await query('DELETE FROM users WHERE id = ?', [id])
    return { id }
  },

  // 验证密码
  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword)
  },

  // 获取待审批用户
  async findPending() {
    return await query('SELECT id, username, email, contact, created_at FROM users WHERE status = ? ORDER BY created_at DESC', ['pending'])
  }
}

export default UserModel
