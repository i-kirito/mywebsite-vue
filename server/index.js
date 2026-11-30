import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

// 导入路由
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import serverRoutes from './routes/servers.js'
import chatRoutes from './routes/chat.js'
import { query, testConnection } from './config/database.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001
const HOST = process.env.HOST || '127.0.0.1'
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'https://game.xazz.top'

// 中间件
app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === CORS_ORIGIN) {
      callback(null, true)
      return
    }
    callback(null, false)
  },
  credentials: true
}))
app.use(express.json({ limit: '1mb' }))

// API 路由
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/servers', serverRoutes)
app.use('/api/chat', chatRoutes)

// OpenAI 兼容 API 配置
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || ''
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || 'gpt-3.5-turbo'

// 健康检查
app.get('/api/health', async (req, res) => {
  try {
    await query('SELECT 1 AS ok')
    res.json({
      status: 'ok',
      database: 'ok',
      timestamp: new Date().toISOString(),
      configured: !!OPENAI_API_KEY
    })
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      database: 'unavailable',
      timestamp: new Date().toISOString()
    })
  }
})

// 获取可用模型列表 - 从 OpenAI 兼容 API 获取
app.get('/api/models', async (req, res) => {
  try {
    if (!OPENAI_API_KEY) {
      return res.status(503).json({
        error: { message: 'AI 服务未配置', type: 'config_error' }
      })
    }

    const response = await fetch(`${OPENAI_BASE_URL.replace(/\/$/, '')}/models`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ 获取模型列表失败:', response.status, errorData)
      return res.status(response.status).json({
        error: {
          message: errorData.error?.message || '获取模型列表失败',
          type: 'api_error',
          status: response.status
        }
      })
    }

    res.json(await response.json())
  } catch (error) {
    console.error('❌ 获取模型列表错误:', error.message)
    res.status(500).json({
      error: {
        message: error.message || '获取模型列表失败',
        type: 'server_error'
      }
    })
  }
})

// Chat API 端点 - 兼容 OpenAI Chat Completions API
app.post('/api/chat', async (req, res) => {
  try {
    const {
      messages,
      model = DEFAULT_MODEL,
      max_tokens = 1000,
      temperature = 0.7,
      isImageGeneration = false
    } = req.body

    // 验证请求
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: {
          message: 'messages is required and must be an array',
          type: 'invalid_request_error'
        }
      })
    }

    if (!OPENAI_API_KEY) {
      return res.status(503).json({
        error: { message: 'AI 服务未配置', type: 'config_error' }
      })
    }

    // 调用 OpenAI 兼容 API
    const baseUrl = OPENAI_BASE_URL.replace(/\/$/, '')

    // 构建请求体
    const requestBody = {
      model,
      messages,
      max_tokens: isImageGeneration ? 4096 : max_tokens, // 图像生成需要更多 tokens
      temperature,
      stream: false
    }

    // 如果是图像生成请求，添加 modalities 参数（Gemini 图像生成需要）
    if (isImageGeneration) {
      requestBody.modalities = ['text', 'image']
      // 某些 API 可能需要 response_format
      // requestBody.response_format = { type: 'image' }
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ API Error:', response.status, errorData)
      return res.status(response.status).json({
        error: {
          message: errorData.error?.message || 'API request failed',
          type: 'api_error',
          status: response.status
        }
      })
    }

    res.json(await response.json())
  } catch (error) {
    console.error('❌ Server Error:', error.message)
    res.status(500).json({
      error: {
        message: error.message || 'Internal server error',
        type: 'server_error'
      }
    })
  }
})

// 未匹配的 API 路径统一返回 JSON，避免被 SPA 壳接管
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API 路径不存在' })
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error)
    return
  }
  console.error('请求处理错误:', error.message)
  res.status(500).json({ error: '服务器内部错误' })
})

// 启动服务器
const databaseReady = await testConnection()
if (!databaseReady) {
  console.error('数据库不可用，API 服务停止启动')
  process.exit(1)
}

app.listen(PORT, HOST, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     🚀 MyWebsite API Server Started        ║
╠════════════════════════════════════════════╣
║  Listen:   ${HOST}:${PORT}
║  Health:   http://${HOST}:${PORT}/api/health
╠════════════════════════════════════════════╣
║  API Key:  ${OPENAI_API_KEY ? '✅ Configured' : '⚠️  Not configured (disabled)'}       ║
╚════════════════════════════════════════════╝
  `)
})
