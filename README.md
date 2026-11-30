# 小A猪崽 - 游戏服务器托管平台

一个基于 Vue 3 的赛博朋克风格游戏服务器托管管理平台。

## 功能特性

### 用户功能
- 🎮 **服务器浏览** - 查看官方和社区服务器列表
- ⭐ **服务器收藏** - 收藏感兴趣的服务器
- 💬 **评分评论** - 对服务器进行评分和评价
- 🔔 **站内通知** - 系统消息和通知提醒
- 🎨 **主题切换** - 支持赛博朋克/深色/浅色/深海蓝主题
- 🤖 **AI 助手** - 智能客服问答

### 管理功能
- 📊 **数据统计仪表盘** - 可视化数据统计
- 🔍 **服务器状态检测** - 实时检测服务器在线状态和延迟
- 👤 **用户管理** - 用户审批、权限管理
- 🎮 **服务器管理** - 官方/社区服务器管理
- 🔧 **后端配置** - SMTP邮件、2FA认证、API、Webhook配置
- 🤖 **AI 设置** - AI助手模型和提示词配置
- 🖼️ **网站设置** - 背景、头像等个性化设置

## 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **路由**: Vue Router
- **状态管理**: Reactive + localStorage
- **样式**: Scoped CSS + CSS 变量

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览生产版本
pnpm preview
```

## 项目结构

```
src/
├── components/          # 组件
│   ├── AdminDashboard.vue      # 数据统计仪表盘
│   ├── BackendConfigPanel.vue  # 后端配置面板
│   ├── NotificationDropdown.vue # 通知下拉菜单
│   ├── ServerReviews.vue       # 服务器评论
│   ├── ServerStatusChecker.vue # 服务器状态检测
│   └── ThemeSwitcher.vue       # 主题切换器
├── composables/         # 组合式函数
│   └── useToast.js             # Toast 通知
├── store/               # 状态管理
│   ├── auth.js                 # 用户认证
│   ├── backendConfig.js        # 后端配置
│   ├── favorites.js            # 收藏功能
│   ├── notifications.js        # 通知系统
│   ├── reviews.js              # 评论系统
│   ├── serverStatus.js         # 服务器状态
│   ├── servers.js              # 服务器数据
│   ├── statistics.js           # 统计数据
│   └── theme.js                # 主题管理
├── views/               # 页面视图
│   ├── Admin.vue               # 管理后台
│   ├── Features.vue            # 服务器列表
│   ├── Home.vue                # 首页
│   ├── Login.vue               # 登录页
│   └── UserCenter.vue          # 用户中心
└── App.vue              # 根组件
```

## 账号与鉴权

- 管理员账号由部署环境变量 `ADMIN_USERNAME`、`ADMIN_PASSWORD` 初始化，不再提供内置演示账号。
- 登录状态使用服务端签发的 HttpOnly、Secure、SameSite=Lax Cookie，前端不保存密码、角色或登录标记。
- `/api/auth/me` 是路由守卫的会话来源；`/admin` 还会校验服务端返回的 `role=admin`。
- 普通用户注册后状态为 `pending`，需管理员审批后才能登录。

## 许可证

MIT License
