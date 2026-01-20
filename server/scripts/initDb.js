import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'

dotenv.config()

// 数据库表结构 SQL
const createTables = `
-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  status ENUM('active', 'pending', 'disabled', 'rejected') DEFAULT 'pending',
  contact VARCHAR(100),
  vip_level INT DEFAULT 0,
  can_submit_server BOOLEAN DEFAULT TRUE,
  max_server_submit INT DEFAULT 3,
  can_use_ai BOOLEAN DEFAULT FALSE,
  can_comment BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 官方服务器表
CREATE TABLE IF NOT EXISTS servers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  game VARCHAR(50) NOT NULL,
  icon VARCHAR(10) DEFAULT '🎮',
  description TEXT,
  address VARCHAR(255),
  port VARCHAR(10),
  version VARCHAR(50),
  max_players INT DEFAULT 50,
  current_players INT DEFAULT 0,
  status ENUM('online', 'offline', 'maintenance') DEFAULT 'online',
  featured BOOLEAN DEFAULT FALSE,
  require_login BOOLEAN DEFAULT TRUE,
  tags JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_game (game),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 社区服务器表 (爱发电)
CREATE TABLE IF NOT EXISTS community_servers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  game VARCHAR(50) NOT NULL,
  icon VARCHAR(10) DEFAULT '🎮',
  description TEXT,
  address VARCHAR(255),
  port VARCHAR(10),
  contact VARCHAR(100),
  submitter_id INT,
  submitter_name VARCHAR(50),
  status ENUM('online', 'offline', 'pending') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (submitter_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_game (game),
  INDEX idx_status (status),
  INDEX idx_submitter (submitter_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 留言/评论表
CREATE TABLE IF NOT EXISTS comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  username VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 网站配置表
CREATE TABLE IF NOT EXISTS site_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  config_key VARCHAR(50) UNIQUE NOT NULL,
  config_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AI 配置表
CREATE TABLE IF NOT EXISTS ai_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  config_key VARCHAR(50) UNIQUE NOT NULL,
  config_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`

// 插入默认管理员
async function createDefaultAdmin(connection) {
  const hashedPassword = await bcrypt.hash('admin123', 10)

  try {
    await connection.execute(`
      INSERT IGNORE INTO users (username, email, password, role, status, vip_level, can_use_ai)
      VALUES (?, ?, ?, 'admin', 'active', 2, TRUE)
    `, ['admin', 'admin@xiaazz.com', hashedPassword])

    console.log('✅ 默认管理员账户已创建 (用户名: admin, 密码: admin123)')
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') {
      throw error
    }
    console.log('ℹ️  管理员账户已存在')
  }
}

// 插入默认网站配置
async function insertDefaultConfig(connection) {
  const configs = [
    ['background_type', 'particles'],
    ['particle_color', 'rgba(0, 240, 255, 0.5)'],
    ['particle_enabled', 'true'],
    ['particle_size', '2'],
    ['site_name', '小A猪崽'],
    ['site_description', '专业游戏服务器托管服务']
  ]

  for (const [key, value] of configs) {
    try {
      await connection.execute(`
        INSERT IGNORE INTO site_config (config_key, config_value)
        VALUES (?, ?)
      `, [key, value])
    } catch (error) {
      // 忽略重复键错误
    }
  }
  console.log('✅ 默认网站配置已插入')
}

// 主函数
async function initDatabase() {
  console.log('\n🚀 开始初始化数据库...\n')

  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  }

  let connection

  try {
    // 连接 MySQL (不指定数据库)
    connection = await mysql.createConnection(dbConfig)
    console.log('✅ MySQL 连接成功')

    // 创建数据库
    const dbName = process.env.DB_NAME || 'cyberserver'
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    console.log(`✅ 数据库 "${dbName}" 已创建/确认存在`)

    // 切换到目标数据库
    await connection.changeUser({ database: dbName })
    console.log(`✅ 已切换到数据库 "${dbName}"`)

    // 创建表
    const statements = createTables.split(';').filter(s => s.trim())
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement)
      }
    }
    console.log('✅ 数据表已创建')

    // 创建默认管理员
    await createDefaultAdmin(connection)

    // 插入默认配置
    await insertDefaultConfig(connection)

    console.log('\n🎉 数据库初始化完成!\n')
    console.log('╔════════════════════════════════════════════╗')
    console.log('║         数据库初始化成功!                  ║')
    console.log('╠════════════════════════════════════════════╣')
    console.log(`║  数据库: ${dbName.padEnd(32)}║`)
    console.log('║  默认管理员: admin / admin123              ║')
    console.log('╚════════════════════════════════════════════╝\n')

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message)
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

// 运行
initDatabase()
