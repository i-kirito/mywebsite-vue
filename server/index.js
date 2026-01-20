import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

// 导入路由
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import serverRoutes from './routes/servers.js'
import chatRoutes from './routes/chat.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())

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
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    configured: !!OPENAI_API_KEY
  })
})

// 获取可用模型列表 - 从 OpenAI 兼容 API 获取
app.get('/api/models', async (req, res) => {
  try {
    // 支持自定义 API 地址
    const baseUrl = req.query.baseUrl || OPENAI_BASE_URL
    const apiKey = req.query.apiKey || OPENAI_API_KEY

    if (!apiKey) {
      return res.status(400).json({
        error: { message: 'API Key 未配置', type: 'config_error' }
      })
    }

    console.log(`📤 获取模型列表: ${baseUrl}/models`)

    const response = await fetch(`${baseUrl}/models`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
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

    const data = await response.json()
    console.log(`✅ 获取到 ${data.data?.length || 0} 个模型`)

    // 返回模型列表
    res.json(data)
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
      stream = false,
      // 支持前端传入自定义 API 配置
      apiBaseUrl,
      apiKey,
      // 图像生成相关参数
      isImageGeneration = false
    } = req.body

    // 使用前端传入的配置，否则使用默认配置
    const baseUrl = apiBaseUrl ? `${apiBaseUrl}/v1` : OPENAI_BASE_URL
    const key = apiKey || OPENAI_API_KEY

    // 验证请求
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: {
          message: 'messages is required and must be an array',
          type: 'invalid_request_error'
        }
      })
    }

    // 检查 API Key 配置
    if (!key) {
      // 开发模式：返回模拟响应
      console.log('⚠️  No API key configured, returning mock response')
      return res.json({
        id: 'mock-' + Date.now(),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: model,
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: getMockResponse(messages)
            },
            finish_reason: 'stop'
          }
        ],
        usage: {
          prompt_tokens: 0,
          completion_tokens: 0,
          total_tokens: 0
        }
      })
    }

    // 调用 OpenAI 兼容 API
    console.log(`📤 Calling API: ${baseUrl}/chat/completions`)
    console.log(`📤 使用模型: ${model}`)
    console.log(`📤 图像生成模式: ${isImageGeneration}`)

    // 构建请求体
    const requestBody = {
      model,
      messages,
      max_tokens: isImageGeneration ? 4096 : max_tokens, // 图像生成需要更多 tokens
      temperature,
      stream
    }

    // 如果是图像生成请求，添加 modalities 参数（Gemini 图像生成需要）
    if (isImageGeneration) {
      requestBody.modalities = ['text', 'image']
      // 某些 API 可能需要 response_format
      // requestBody.response_format = { type: 'image' }
    }

    console.log(`📤 请求体:`, JSON.stringify(requestBody, null, 2))

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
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

    const data = await response.json()
    console.log('✅ API Response received')

    res.json(data)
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

// 模拟响应函数（用于开发测试，无需 API Key）
function getMockResponse(messages) {
  const lastMessage = messages[messages.length - 1]?.content || ''
  const query = lastMessage.toLowerCase()

  // 根据问题返回预设答案
  if (query.includes('公司') || query.includes('介绍') || query.includes('你们是')) {
    return '我们是 **MyWebsite**，一家成立于2020年的专业网页开发公司。我们专注于为客户提供高质量的网站设计和开发服务，已成功服务超过500+客户，完成100+项目。'
  }

  if (query.includes('团队') || query.includes('成员') || query.includes('谁')) {
    return '我们的核心团队包括：\n\n- **张三** - 创始人 & CEO，10年全栈开发经验\n- **李四** - 产品总监，8年产品管理经验\n- **王五** - 设计主管，资深UI/UX设计师\n- **赵六** - 技术负责人，后端架构专家'
  }

  if (query.includes('技术') || query.includes('栈') || query.includes('用什么')) {
    return '我们精通多种技术栈：\n\n**前端**: Vue.js, React, TypeScript, HTML5, CSS3\n**后端**: Node.js, Python\n**工具**: Git, Docker, AWS\n**数据库**: PostgreSQL'
  }

  if (query.includes('服务') || query.includes('做什么') || query.includes('业务')) {
    return '我们提供以下服务：\n\n1. 🎨 **网页设计** - 现代美观的UI/UX设计\n2. 💻 **前端开发** - 响应式网站开发\n3. ⚙️ **后端开发** - 高性能API服务\n4. 📱 **移动端开发** - 跨平台应用\n5. 🔧 **技术咨询** - 架构设计与优化'
  }

  if (query.includes('联系') || query.includes('电话') || query.includes('邮箱')) {
    return '您可以通过以下方式联系我们：\n\n📧 邮箱: contact@mywebsite.com\n📞 电话: +86 123-4567-8900\n📍 地址: 北京市朝阳区科技园区 888 号\n🕐 工作时间: 周一至周五 9:00 - 18:00'
  }

  if (query.includes('价格') || query.includes('费用') || query.includes('多少钱')) {
    return '我们的定价根据项目复杂度和需求而定。一般来说：\n\n- 简单企业官网：¥5,000 - ¥15,000\n- 中型电商网站：¥20,000 - ¥50,000\n- 大型定制项目：面议\n\n建议您联系我们进行详细咨询，我们会根据您的具体需求提供报价。'
  }

  return '感谢您的提问！我是 MyWebsite 的 AI 助手。您可以问我关于：\n\n- 🏢 公司介绍\n- 👥 团队成员\n- 💻 技术栈\n- 🛠️ 服务内容\n- 📞 联系方式\n- 💰 项目报价\n\n请问有什么可以帮您的吗？'
}

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     🚀 MyWebsite API Server Started        ║
╠════════════════════════════════════════════╣
║  Local:    http://localhost:${PORT}            ║
║  API:      http://localhost:${PORT}/api/chat   ║
║  Health:   http://localhost:${PORT}/api/health ║
╠════════════════════════════════════════════╣
║  API Key:  ${OPENAI_API_KEY ? '✅ Configured' : '⚠️  Not configured (mock mode)'}       ║
║  Base URL: ${OPENAI_BASE_URL.substring(0, 30)}...  ║
╚════════════════════════════════════════════╝
  `)
})
