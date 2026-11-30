import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET
const AUTH_COOKIE = process.env.AUTH_COOKIE_NAME || 'ss_token'
const COOKIE_SECURE = process.env.COOKIE_SECURE !== 'false'
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters')
}

function readCookie(req, name) {
  const header = req.headers.cookie
  if (!header) return null

  for (const part of header.split(';')) {
    const separator = part.indexOf('=')
    if (separator === -1) continue
    if (part.slice(0, separator).trim() === name) {
      return decodeURIComponent(part.slice(separator + 1).trim())
    }
  }
  return null
}

function readToken(req) {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }
  return readCookie(req, AUTH_COOKIE)
}

// 生成 JWT Token
export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

// 验证 Token 中间件
export function authenticateToken(req, res, next) {
  const token = readToken(req)

  if (!token) {
    return res.status(401).json({ error: '未登录或登录已过期' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({ error: '登录已过期，请重新登录' })
  }
}

// 验证管理员权限中间件
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' })
  }
  next()
}

// 可选认证中间件（不强制要求 Token）
export function optionalAuth(req, res, next) {
  const token = readToken(req)

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET)
      req.user = decoded
    } catch (error) {
      // Token 无效时忽略，继续执行
    }
  }
  next()
}

export function setAuthCookie(res, token) {
  const parts = [
    `${AUTH_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${COOKIE_MAX_AGE}`
  ]
  if (COOKIE_SECURE) parts.push('Secure')
  res.append('Set-Cookie', parts.join('; '))
}

export function clearAuthCookie(res) {
  const parts = [
    `${AUTH_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ]
  if (COOKIE_SECURE) parts.push('Secure')
  res.append('Set-Cookie', parts.join('; '))
}

export default {
  generateToken,
  authenticateToken,
  requireAdmin,
  optionalAuth,
  setAuthCookie,
  clearAuthCookie
}
