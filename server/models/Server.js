import { query } from '../config/database.js'

// 官方服务器模型
export const ServerModel = {
  // 获取所有官方服务器
  async findAll() {
    return await query('SELECT * FROM servers ORDER BY featured DESC, created_at DESC')
  },

  // 根据 ID 查找
  async findById(id) {
    const results = await query('SELECT * FROM servers WHERE id = ?', [id])
    return results[0]
  },

  // 创建服务器
  async create(serverData) {
    const { name, game, icon, description, address, port, version, maxPlayers, status, featured, requireLogin, tags } = serverData
    const result = await query(`
      INSERT INTO servers (name, game, icon, description, address, port, version, max_players, status, featured, require_login, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, game, icon || '🎮', description, address, port, version, maxPlayers || 50, status || 'online', featured || false, requireLogin !== false, JSON.stringify(tags || [])])
    return { id: result.insertId, ...serverData }
  },

  // 更新服务器
  async update(id, serverData) {
    const { name, game, icon, description, address, port, version, maxPlayers, status, featured, tags } = serverData
    await query(`
      UPDATE servers SET
        name = COALESCE(?, name),
        game = COALESCE(?, game),
        icon = COALESCE(?, icon),
        description = COALESCE(?, description),
        address = COALESCE(?, address),
        port = COALESCE(?, port),
        version = COALESCE(?, version),
        max_players = COALESCE(?, max_players),
        status = COALESCE(?, status),
        featured = COALESCE(?, featured),
        tags = COALESCE(?, tags)
      WHERE id = ?
    `, [name, game, icon, description, address, port, version, maxPlayers, status, featured, tags ? JSON.stringify(tags) : null, id])
    return { id, ...serverData }
  },

  // 删除服务器
  async delete(id) {
    await query('DELETE FROM servers WHERE id = ?', [id])
    return { id }
  }
}

// 社区服务器模型
export const CommunityServerModel = {
  // 获取所有社区服务器
  async findAll() {
    return await query('SELECT * FROM community_servers ORDER BY created_at DESC')
  },

  // 获取在线的社区服务器
  async findOnline() {
    return await query('SELECT * FROM community_servers WHERE status = ? ORDER BY created_at DESC', ['online'])
  },

  // 获取待审核的服务器
  async findPending() {
    return await query('SELECT * FROM community_servers WHERE status = ? ORDER BY created_at DESC', ['pending'])
  },

  // 根据用户 ID 查找
  async findBySubmitter(submitterId) {
    return await query('SELECT * FROM community_servers WHERE submitter_id = ? ORDER BY created_at DESC', [submitterId])
  },

  // 根据 ID 查找
  async findById(id) {
    const results = await query('SELECT * FROM community_servers WHERE id = ?', [id])
    return results[0]
  },

  // 创建服务器
  async create(serverData) {
    const { name, game, icon, description, address, port, contact, submitterId, submitterName } = serverData
    const result = await query(`
      INSERT INTO community_servers (name, game, icon, description, address, port, contact, submitter_id, submitter_name, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `, [name, game, icon || '🎮', description, address, port, contact, submitterId, submitterName])
    return { id: result.insertId, ...serverData, status: 'pending' }
  },

  // 更新服务器
  async update(id, serverData) {
    const { name, game, icon, description, address, port, contact, status } = serverData
    await query(`
      UPDATE community_servers SET
        name = COALESCE(?, name),
        game = COALESCE(?, game),
        icon = COALESCE(?, icon),
        description = COALESCE(?, description),
        address = COALESCE(?, address),
        port = COALESCE(?, port),
        contact = COALESCE(?, contact),
        status = COALESCE(?, status)
      WHERE id = ?
    `, [name, game, icon, description, address, port, contact, status, id])
    return { id, ...serverData }
  },

  // 审核通过
  async approve(id) {
    await query('UPDATE community_servers SET status = ? WHERE id = ?', ['online', id])
    return { id, status: 'online' }
  },

  // 删除服务器
  async delete(id) {
    await query('DELETE FROM community_servers WHERE id = ?', [id])
    return { id }
  }
}

export default { ServerModel, CommunityServerModel }
