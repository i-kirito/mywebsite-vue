<template>
  <div class="admin-page">
    <div class="admin-header">
      <div class="header-content">
        <div class="header-left">
          <span class="header-icon">⚡</span>
          <div>
            <h1>管理后台</h1>
            <div class="welcome-info">
              <div class="user-avatar-small" v-if="adminAvatarUrl">
                <img :src="adminAvatarUrl" alt="头像" />
              </div>
              <p>欢迎, <span class="highlight">{{ auth.user?.username }}</span> (管理员)</p>
            </div>
          </div>
        </div>
        <div class="header-stats">
          <div class="mini-stat">
            <span class="mini-stat-value">{{ pendingUsers.length }}</span>
            <span class="mini-stat-label">待审批用户</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-value">{{ pendingServers.length }}</span>
            <span class="mini-stat-label">待审核服务器</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-value">{{ servers.length }}</span>
            <span class="mini-stat-label">官方服务器</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-value">{{ onlineCommunityServers.length }}</span>
            <span class="mini-stat-label">社区服务器</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 标签切换 -->
    <div class="admin-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span>{{ tab.name }}</span>
        <span v-if="tab.id === 'pending' && pendingUsers.length" class="tab-badge">{{ pendingUsers.length }}</span>
        <span v-if="tab.id === 'serverPending' && pendingServers.length" class="tab-badge">{{ pendingServers.length }}</span>
      </button>
    </div>

    <!-- 数据统计仪表盘 -->
    <section v-if="activeTab === 'dashboard'" class="admin-section">
      <div class="section-header">
        <h2>◈ 数据统计</h2>
      </div>
      <AdminDashboard />
    </section>

    <!-- 服务器状态检测 -->
    <section v-if="activeTab === 'status'" class="admin-section">
      <div class="section-header">
        <h2>◈ 服务器状态检测</h2>
      </div>
      <ServerStatusChecker />
    </section>

    <!-- 注册审批 -->
    <section v-if="activeTab === 'pending'" class="admin-section">
      <div class="section-header">
        <h2>◈ 注册审批</h2>
        <span class="badge">{{ pendingUsers.length }} 待审批</span>
      </div>

      <div v-if="pendingUsers.length === 0" class="empty-state">
        <div class="empty-icon">✓</div>
        <p>暂无待审批的注册申请</p>
      </div>

      <div v-else class="pending-grid">
        <div class="pending-card" v-for="user in pendingUsers" :key="user.id">
          <div class="pending-header">
            <div class="pending-avatar">{{ user.username.charAt(0).toUpperCase() }}</div>
            <div class="pending-info">
              <h4>{{ user.username }}</h4>
              <p class="pending-time">申请时间: {{ user.createdAt }}</p>
            </div>
          </div>
          <div class="pending-details">
            <div class="detail-item">
              <span class="detail-label">邮箱</span>
              <span class="detail-value">{{ user.email }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">联系方式</span>
              <span class="detail-value">{{ user.contact || '未填写' }}</span>
            </div>
          </div>
          <div class="pending-actions">
            <button class="action-btn approve" @click="handleApprove(user.id)">
              ✓ 通过
            </button>
            <button class="action-btn reject" @click="handleReject(user.id)">
              ✕ 拒绝
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 服务器审批 -->
    <section v-if="activeTab === 'serverPending'" class="admin-section">
      <div class="section-header">
        <h2>◈ 服务器审批</h2>
        <span class="badge">{{ pendingServers.length }} 待审核</span>
      </div>

      <div v-if="pendingServers.length === 0" class="empty-state">
        <div class="empty-icon">✓</div>
        <p>暂无待审核的服务器提交</p>
      </div>

      <div v-else class="pending-grid">
        <div class="pending-card server-pending-card" v-for="server in pendingServers" :key="server.id">
          <div class="pending-header">
            <div class="pending-avatar server-avatar">{{ server.icon }}</div>
            <div class="pending-info">
              <h4>{{ server.name }}</h4>
              <p class="pending-time">{{ server.game }} · 提交者: {{ server.submitter }}</p>
            </div>
          </div>
          <div class="pending-details">
            <div class="detail-item">
              <span class="detail-label">简介</span>
              <span class="detail-value desc-value">{{ server.description }}</span>
            </div>
            <div class="detail-item" v-if="server.address">
              <span class="detail-label">地址</span>
              <span class="detail-value">{{ server.address }}{{ server.port ? ':' + server.port : '' }}</span>
            </div>
            <div class="detail-item" v-if="server.contact">
              <span class="detail-label">联系方式</span>
              <span class="detail-value">{{ server.contact }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">提交时间</span>
              <span class="detail-value">{{ server.createdAt }}</span>
            </div>
          </div>
          <div class="pending-actions">
            <button class="action-btn approve" @click="handleApproveServer(server.id)">
              ✓ 通过审核
            </button>
            <button class="action-btn reject" @click="handleRejectServer(server.id)">
              ✕ 拒绝
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 用户管理 -->
    <section v-if="activeTab === 'users'" class="admin-section">
      <div class="section-header">
        <h2>◈ 用户管理</h2>
        <span class="badge">{{ users.length }} 个用户</span>
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>用户名</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>权限</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td><code>{{ user.id }}</code></td>
              <td><strong>{{ user.username }}</strong></td>
              <td>{{ user.email }}</td>
              <td>
                <span class="role-badge" :class="user.role">
                  {{ user.role === 'admin' ? '管理员' : '用户' }}
                </span>
              </td>
              <td>
                <div class="permission-badges" v-if="user.role !== 'admin'">
                  <span class="perm-badge vip" :class="'vip-' + (user.permissions?.vipLevel || 0)">
                    {{ getVipText(user.permissions?.vipLevel) }}
                  </span>
                  <span class="perm-badge" :class="{ active: user.permissions?.canSubmitServer }">
                    上架:{{ user.permissions?.maxServerSubmit || 3 }}
                  </span>
                  <span class="perm-badge" :class="{ active: user.permissions?.canUseAI }">AI</span>
                  <span class="perm-badge" :class="{ active: user.permissions?.canComment }">留言</span>
                </div>
                <span v-else class="text-muted">全部权限</span>
              </td>
              <td>
                <span class="status-badge" :class="user.status">
                  {{ getStatusText(user.status) }}
                </span>
              </td>
              <td>
                <button
                  v-if="user.role !== 'admin'"
                  class="action-btn perm-btn"
                  @click="openPermissionModal(user)"
                >
                  权限
                </button>
                <button
                  v-if="user.role !== 'admin' && user.status !== 'pending'"
                  class="action-btn"
                  @click="toggleUserStatus(user)"
                >
                  {{ user.status === 'active' ? '禁用' : '启用' }}
                </button>
                <button
                  v-if="user.role !== 'admin'"
                  class="action-btn danger"
                  @click="handleDeleteUser(user.id)"
                >
                  删除
                </button>
                <span v-if="user.role === 'admin'" class="text-muted">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 权限编辑弹窗 -->
      <div class="modal" v-if="showPermissionModal" @click.self="showPermissionModal = false">
        <div class="modal-content permission-modal">
          <h3>◈ 编辑用户权限</h3>
          <p class="modal-user">用户: <strong>{{ editingUser?.username }}</strong></p>

          <div class="permission-form">
            <div class="perm-group">
              <label>VIP等级</label>
              <div class="vip-select">
                <button
                  v-for="level in [0, 1, 2]"
                  :key="level"
                  :class="{ active: editingPermissions.vipLevel === level }"
                  @click="editingPermissions.vipLevel = level"
                >
                  {{ getVipText(level) }}
                </button>
              </div>
            </div>

            <div class="perm-group">
              <label class="perm-toggle">
                <input type="checkbox" v-model="editingPermissions.canSubmitServer">
                <span class="toggle-slider"></span>
                <span class="toggle-label">允许上架服务器</span>
              </label>
            </div>

            <div class="perm-group" v-if="editingPermissions.canSubmitServer">
              <label>最大上架数量</label>
              <div class="number-input">
                <button @click="editingPermissions.maxServerSubmit = Math.max(0, editingPermissions.maxServerSubmit - 1)">-</button>
                <input type="number" v-model.number="editingPermissions.maxServerSubmit" min="0" max="99">
                <button @click="editingPermissions.maxServerSubmit = Math.min(99, editingPermissions.maxServerSubmit + 1)">+</button>
              </div>
            </div>

            <div class="perm-group">
              <label class="perm-toggle">
                <input type="checkbox" v-model="editingPermissions.canUseAI">
                <span class="toggle-slider"></span>
                <span class="toggle-label">允许使用AI功能</span>
              </label>
            </div>

            <div class="perm-group">
              <label class="perm-toggle">
                <input type="checkbox" v-model="editingPermissions.canComment">
                <span class="toggle-slider"></span>
                <span class="toggle-label">允许留言评论</span>
              </label>
            </div>
          </div>

          <div class="modal-actions">
            <button class="btn btn-outline" @click="showPermissionModal = false">取消</button>
            <button class="btn" @click="savePermissions">保存权限</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 服务器管理 -->
    <section v-if="activeTab === 'servers'" class="admin-section">
      <div class="section-header">
        <h2>◈ 服务器管理</h2>
        <div class="header-actions">
          <button class="btn" @click="showAddServer = true">+ 添加官方服务器</button>
        </div>
      </div>

      <!-- 服务器类型筛选 -->
      <div class="server-filter">
        <button
          class="filter-tab"
          :class="{ active: serverFilter === 'all' }"
          @click="serverFilter = 'all'"
        >
          全部 ({{ servers.length + onlineCommunityServers.length }})
        </button>
        <button
          class="filter-tab"
          :class="{ active: serverFilter === 'official' }"
          @click="serverFilter = 'official'"
        >
          🏠 官方服务器 ({{ servers.length }})
        </button>
        <button
          class="filter-tab"
          :class="{ active: serverFilter === 'community' }"
          @click="serverFilter = 'community'"
        >
          👥 社区服务器 ({{ onlineCommunityServers.length }})
        </button>
      </div>

      <!-- 游戏类型筛选 -->
      <div class="game-filter">
        <span class="filter-label">游戏筛选:</span>
        <button
          class="game-filter-btn"
          :class="{ active: gameFilter === 'all' }"
          @click="gameFilter = 'all'"
        >
          全部
        </button>
        <button
          v-for="game in allGameTypes"
          :key="game"
          class="game-filter-btn"
          :class="{ active: gameFilter === game }"
          @click="gameFilter = game"
        >
          {{ game }}
        </button>
      </div>

      <!-- 官方服务器列表 -->
      <div v-if="serverFilter === 'all' || serverFilter === 'official'">
        <h3 class="subsection-title">🏠 官方服务器 ({{ filteredOfficialServers.length }})</h3>
        <div class="servers-grid" v-if="filteredOfficialServers.length > 0">
        <div class="server-card" v-for="server in filteredOfficialServers" :key="server.id" :class="{ featured: server.featured }">
          <div class="server-header">
            <span class="server-icon-large">{{ server.icon }}</span>
            <div class="server-main-info">
              <input
                v-model="server.name"
                class="server-name-input"
                @blur="saveServer(server)"
              >
              <select v-model="server.game" class="game-select" @change="saveServer(server)">
                <option value="Minecraft">Minecraft</option>
                <option value="幻兽帕鲁">幻兽帕鲁</option>
                <option value="CS2">CS2</option>
                <option value="ARK">ARK</option>
                <option value="Rust">Rust</option>
                <option value="七日杀">七日杀</option>
                <option value="Valheim">Valheim</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <span class="featured-badge" v-if="server.featured">推荐</span>
          </div>

          <div class="server-field">
            <label>简介</label>
            <textarea
              v-model="server.description"
              class="desc-input"
              @blur="saveServer(server)"
            ></textarea>
          </div>

          <div class="server-row">
            <div class="server-field half">
              <label>地址</label>
              <input v-model="server.address" class="field-input" @blur="saveServer(server)">
            </div>
            <div class="server-field half">
              <label>端口</label>
              <input v-model="server.port" class="field-input" @blur="saveServer(server)">
            </div>
          </div>

          <div class="server-row">
            <div class="server-field half">
              <label>版本</label>
              <input v-model="server.version" class="field-input" @blur="saveServer(server)">
            </div>
            <div class="server-field half">
              <label>最大人数</label>
              <input type="number" v-model.number="server.maxPlayers" class="field-input" @blur="saveServer(server)">
            </div>
          </div>

          <div class="server-tags-edit">
            <label>标签</label>
            <div class="tags-container">
              <span class="edit-tag" v-for="(tag, index) in server.tags" :key="index">
                {{ tag }}
                <button class="remove-tag" @click="removeTag(server, index)">×</button>
              </span>
              <input
                class="add-tag-input"
                placeholder="添加标签"
                @keyup.enter="addTag(server, $event)"
              >
            </div>
          </div>

          <div class="server-card-actions">
            <label class="featured-toggle">
              <input
                type="checkbox"
                v-model="server.featured"
                @change="saveServer(server)"
              >
              设为推荐
            </label>
            <select v-model="server.status" class="status-select" @change="saveServer(server)">
              <option value="online">在线</option>
              <option value="offline">离线</option>
              <option value="maintenance">维护中</option>
            </select>
            <button class="action-btn danger" @click="handleDeleteServer(server.id)">删除</button>
          </div>
        </div>
      </div>
        <div class="empty-state" v-else>
          <p>暂无匹配的官方服务器</p>
        </div>
      </div>

      <!-- 社区服务器列表 -->
      <div v-if="serverFilter === 'all' || serverFilter === 'community'">
        <h3 class="subsection-title community-title">👥 社区服务器 ({{ filteredCommunityServers.length }})</h3>
        <div class="servers-grid" v-if="filteredCommunityServers.length > 0">
          <div class="server-card community-server-card" v-for="server in filteredCommunityServers" :key="'community-' + server.id">
            <div class="community-type-badge">社区</div>
            <div class="server-header">
              <span class="server-icon-large">{{ server.icon }}</span>
              <div class="server-main-info">
                <input
                  v-model="server.name"
                  class="server-name-input"
                  @blur="saveCommunityServer(server)"
                >
                <select v-model="server.game" class="game-select" @change="saveCommunityServer(server)">
                  <option value="Minecraft">Minecraft</option>
                  <option value="幻兽帕鲁">幻兽帕鲁</option>
                  <option value="CS2">CS2</option>
                  <option value="ARK">ARK</option>
                  <option value="Rust">Rust</option>
                  <option value="七日杀">七日杀</option>
                  <option value="Valheim">Valheim</option>
                  <option value="泰拉瑞亚">泰拉瑞亚</option>
                  <option value="饥荒">饥荒联机版</option>
                  <option value="其他">其他</option>
                </select>
              </div>
            </div>

            <div class="server-field">
              <label>简介</label>
              <textarea
                v-model="server.description"
                class="desc-input"
                @blur="saveCommunityServer(server)"
              ></textarea>
            </div>

            <div class="server-row">
              <div class="server-field half">
                <label>提交者</label>
                <input v-model="server.submitter" class="field-input" @blur="saveCommunityServer(server)">
              </div>
              <div class="server-field half">
                <label>提交时间</label>
                <input v-model="server.createdAt" class="field-input" readonly>
              </div>
            </div>

            <div class="server-row" v-if="server.address">
              <div class="server-field half">
                <label>地址</label>
                <input v-model="server.address" class="field-input" @blur="saveCommunityServer(server)">
              </div>
              <div class="server-field half">
                <label>端口</label>
                <input v-model="server.port" class="field-input" @blur="saveCommunityServer(server)">
              </div>
            </div>

            <div class="server-field" v-if="server.contact">
              <label>联系方式</label>
              <input v-model="server.contact" class="field-input" @blur="saveCommunityServer(server)">
            </div>

            <div class="server-card-actions">
              <span class="server-type-label">社区提交</span>
              <select v-model="server.status" class="status-select" @change="saveCommunityServer(server)">
                <option value="online">在线</option>
                <option value="offline">离线</option>
                <option value="pending">待审核</option>
              </select>
              <button class="action-btn danger" @click="handleDeleteCommunityServer(server.id)">删除</button>
            </div>
          </div>
        </div>
        <div class="empty-state" v-else>
          <p>暂无匹配的社区服务器</p>
        </div>
      </div>

      <!-- 添加服务器弹窗 -->
      <div class="modal" v-if="showAddServer" @click.self="showAddServer = false">
        <div class="modal-content">
          <h3>◈ 添加新服务器</h3>
          <div class="form-group">
            <label>游戏类型</label>
            <select v-model="newServer.game">
              <option value="Minecraft">Minecraft</option>
              <option value="幻兽帕鲁">幻兽帕鲁</option>
              <option value="CS2">CS2</option>
              <option value="ARK">ARK</option>
              <option value="Rust">Rust</option>
              <option value="七日杀">七日杀</option>
              <option value="Valheim">Valheim</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div class="form-group">
            <label>服务器名称</label>
            <input v-model="newServer.name" placeholder="如：MC生存服">
          </div>
          <div class="form-group">
            <label>简介</label>
            <textarea v-model="newServer.description" placeholder="服务器特点描述..."></textarea>
          </div>
          <div class="form-row">
            <div class="form-group half">
              <label>地址</label>
              <input v-model="newServer.address" placeholder="play.example.com">
            </div>
            <div class="form-group half">
              <label>端口</label>
              <input v-model="newServer.port" placeholder="25565">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group half">
              <label>版本</label>
              <input v-model="newServer.version" placeholder="1.20.4">
            </div>
            <div class="form-group half">
              <label>最大人数</label>
              <input type="number" v-model.number="newServer.maxPlayers" placeholder="50">
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-outline" @click="showAddServer = false">取消</button>
            <button class="btn" @click="handleAddServer">添加</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 后端配置 -->
    <section v-if="activeTab === 'backend'" class="admin-section">
      <div class="section-header">
        <h2>◈ 后端配置</h2>
        <span class="badge">配置后端对接信息</span>
      </div>
      <BackendConfigPanel />
    </section>

    <!-- AI 设置 -->
    <section v-if="activeTab === 'ai'" class="admin-section">
      <div class="section-header">
        <h2>◈ AI 助手设置</h2>
        <button class="btn" @click="saveAISettings">保存设置</button>
      </div>

      <div class="ai-settings-grid">
        <!-- API 设置 -->
        <div class="settings-card">
          <h3 class="settings-title">🔗 API 接口设置</h3>
          <div class="form-group">
            <label>后端服务器地址</label>
            <input
              v-model="aiSettings.serverBaseUrl"
              placeholder="http://192.168.31.216:3001"
              class="full-input"
            />
            <span class="form-hint">用于前端连接后端 API 的地址（局域网可用 IP）</span>
          </div>
          <div class="form-group">
            <label>API 基础地址</label>
            <input
              v-model="aiSettings.apiBaseUrl"
              placeholder="http://192.168.31.216:8045"
              class="full-input"
            />
            <span class="form-hint">AI 模型服务的基础地址，系统自动识别接口路径</span>
          </div>
          <div class="form-group">
            <label>API Key (可选)</label>
            <div class="password-input">
              <input
                :type="showApiKey ? 'text' : 'password'"
                v-model="aiSettings.apiKey"
                placeholder="sk-xxxx..."
                class="full-input"
              />
              <button class="toggle-btn" @click="showApiKey = !showApiKey">
                {{ showApiKey ? '隐藏' : '显示' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 模型设置 -->
        <div class="settings-card">
          <h3 class="settings-title">🤖 模型设置</h3>
          <div class="form-group">
            <label>
              聊天模型
              <button class="refresh-btn" @click="fetchModels" :disabled="loadingModels">
                {{ loadingModels ? '加载中...' : '🔄 刷新模型' }}
              </button>
            </label>
            <select v-model="aiSettings.model" class="full-input">
              <!-- 如果模型列表为空但有保存的值，显示当前值 -->
              <option v-if="remoteModels.length === 0 && aiSettings.model" :value="aiSettings.model">
                {{ aiSettings.model }} (已保存)
              </option>
              <option v-if="remoteModels.length === 0 && !aiSettings.model" value="">
                -- 点击刷新获取模型列表 --
              </option>
              <option v-for="model in remoteModels" :key="model.id" :value="model.id">
                {{ model.id }}
              </option>
            </select>
            <span class="form-hint" v-if="remoteModels.length > 0">已获取 {{ remoteModels.length }} 个可用模型</span>
            <span class="form-hint" v-else-if="aiSettings.model && !loadingModels">当前模型: {{ aiSettings.model }}</span>
            <span class="form-hint error" v-if="modelError">{{ modelError }}</span>
          </div>
          <div class="form-row">
            <div class="form-group half">
              <label>最大Token数</label>
              <input type="number" v-model.number="aiSettings.maxTokens" min="100" max="8000" />
            </div>
            <div class="form-group half">
              <label>温度 (创造性)</label>
              <div class="slider-group">
                <input type="range" v-model.number="aiSettings.temperature" min="0" max="2" step="0.1" />
                <span class="slider-value">{{ aiSettings.temperature }}</span>
              </div>
            </div>
          </div>

          <!-- 添加自定义模型 -->
          <div class="add-model-section">
            <h4>添加自定义模型</h4>
            <div class="form-row">
              <div class="form-group" style="flex: 1;">
                <input v-model="newModel.id" placeholder="模型ID (如: gpt-4)" />
              </div>
              <div class="form-group" style="flex: 1;">
                <input v-model="newModel.name" placeholder="显示名称" />
              </div>
              <div class="form-group" style="flex: 0.8;">
                <select v-model="newModel.type" class="full-input">
                  <option value="chat">聊天</option>
                  <option value="image">画图</option>
                </select>
              </div>
              <button class="btn btn-small" @click="handleAddModel">添加</button>
            </div>
          </div>
        </div>

        <!-- 系统提示词 -->
        <div class="settings-card full-width">
          <h3 class="settings-title">💬 系统提示词 (人格设置)</h3>
          <div class="form-group">
            <label>AI助手人格与知识设定</label>
            <textarea
              v-model="aiSettings.systemPrompt"
              class="large-textarea"
              placeholder="设定AI助手的身份、知识范围、回答风格等..."
            ></textarea>
            <span class="form-hint">此提示词会在每次对话开始时发送给AI，定义助手的行为方式</span>
          </div>
        </div>

        <!-- 欢迎消息 -->
        <div class="settings-card full-width">
          <h3 class="settings-title">👋 欢迎消息</h3>
          <div class="form-group">
            <label>用户打开AI助手时的首条消息</label>
            <textarea
              v-model="aiSettings.welcomeMessage"
              class="medium-textarea"
              placeholder="AI助手的欢迎语..."
            ></textarea>
          </div>
        </div>

      </div>

      <div class="settings-actions">
        <button class="btn btn-outline" @click="resetAISettings">重置为默认</button>
        <button class="btn" @click="saveAISettings">保存设置</button>
      </div>
    </section>

    <!-- 网站设置 -->
    <section v-if="activeTab === 'site'" class="admin-section">
      <div class="section-header">
        <h2>◈ 网站设置</h2>
        <button class="btn" @click="saveSiteSettings">保存设置</button>
      </div>

      <div class="site-settings-grid">
        <!-- 背景设置 -->
        <div class="settings-card">
          <h3 class="settings-title">🖼️ 背景设置</h3>
          <div class="form-group">
            <label>背景类型</label>
            <div class="bg-type-select">
              <button
                v-for="type in bgTypes"
                :key="type.id"
                :class="{ active: siteSettings.backgroundType === type.id }"
                @click="onBgTypeChange(type.id)"
              >
                {{ type.icon }} {{ type.name }}
              </button>
            </div>
          </div>

          <div class="form-group" v-if="siteSettings.backgroundType === 'particles'">
            <label class="perm-toggle">
              <input type="checkbox" v-model="siteSettings.particleEnabled" @change="onParticleToggle">
              <span class="toggle-slider"></span>
              <span class="toggle-label">启用粒子动效</span>
            </label>
          </div>

          <div class="form-group" v-if="siteSettings.backgroundType === 'particles'">
            <label>粒子颜色</label>
            <div class="color-presets">
              <button
                v-for="color in particleColors"
                :key="color.value"
                class="color-btn"
                :class="{ active: siteSettings.particleColor === color.value }"
                :style="{ background: color.preview }"
                @click="onParticleColorChange(color.value)"
              >
                {{ color.name }}
              </button>
            </div>
          </div>

          <div class="form-group" v-if="siteSettings.backgroundType === 'particles'">
            <label>粒子大小</label>
            <div class="slider-group">
              <input
                type="range"
                v-model.number="siteSettings.particleSize"
                min="1"
                max="5"
                step="0.5"
                @input="onParticleSizeChange"
              />
              <span class="slider-value">{{ siteSettings.particleSize }}</span>
            </div>
          </div>

          <div class="form-group" v-if="siteSettings.backgroundType === 'image'">
            <label>背景图片</label>
            <div class="upload-section">
              <div class="upload-methods">
                <div class="upload-method">
                  <label class="upload-btn">
                    <input
                      type="file"
                      accept="image/*"
                      @change="handleBackgroundUpload"
                      style="display: none"
                    />
                    📁 选择本地图片
                  </label>
                </div>
                <span class="upload-or">或</span>
                <div class="upload-method url-input">
                  <input
                    v-model="siteSettings.backgroundImage"
                    placeholder="输入图片URL"
                    class="full-input"
                    @blur="onBackgroundUrlChange"
                  />
                </div>
              </div>
              <span class="form-hint">支持 jpg、png、webp 格式，建议使用高分辨率图片（本地图片将转为 base64 存储）</span>
            </div>
            <!-- 背景图片预览 -->
            <div class="bg-image-preview" v-if="siteSettings.backgroundImage">
              <img :src="siteSettings.backgroundImage" alt="背景预览" @error="handleBgImageError" />
              <button class="remove-image-btn" @click="removeBackgroundImage">✕ 移除图片</button>
            </div>
          </div>
        </div>

        <!-- 用户头像管理 -->
        <div class="settings-card">
          <h3 class="settings-title">👤 管理员头像</h3>
          <div class="form-group">
            <label>上传头像</label>
            <div class="upload-section">
              <div class="upload-methods">
                <div class="upload-method">
                  <label class="upload-btn">
                    <input
                      type="file"
                      accept="image/*"
                      @change="handleAvatarUpload"
                      style="display: none"
                    />
                    📁 选择图片
                  </label>
                </div>
                <span class="upload-or">或</span>
                <div class="upload-method url-input">
                  <input
                    v-model="adminAvatarUrl"
                    placeholder="输入图片URL"
                    class="full-input"
                  />
                </div>
              </div>
              <button class="btn btn-small" @click="saveAdminAvatar" style="margin-top: 0.5rem;">保存头像</button>
            </div>
          </div>
          <div class="avatar-preview-large" v-if="adminAvatarUrl">
            <img :src="adminAvatarUrl" alt="头像预览" @error="handleAvatarError" />
            <button class="remove-avatar-btn" @click="removeAdminAvatar">✕</button>
          </div>
        </div>
      </div>

      <div class="settings-actions">
        <button class="btn btn-outline" @click="resetSiteSettings">重置为默认</button>
        <button class="btn" @click="saveSiteSettings">保存设置</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  useAuth,
  isAdmin,
  getUsers,
  updateUserStatus,
  deleteUser,
  getPendingUsers,
  approveUser,
  rejectUser,
  updateUserPermissions
} from '../store/auth'
import {
  gameServers,
  afdianServers,
  getServers,
  addServer,
  updateServer,
  deleteServer,
  approveAfdianServer,
  rejectAfdianServer,
  saveAfdianServers,
  saveGameServers,
  deleteAfdianServer
} from '../store/servers'
import {
  getAIConfig,
  updateAIConfig,
  getAvailableModels,
  addCustomModel,
  getBackendModelsEndpoint
} from '../store/aiConfig'
import {
  getSiteConfig,
  updateSiteConfig,
  resetSiteConfig,
  applyBackgroundStyle
} from '../store/siteConfig'
import { gameIcons, getGameIcon, getUserStatusText, getVipLevelText } from '../store/constants'
import { showSuccess, showError, showWarning, showInfo } from '../composables/useToast'
import AdminDashboard from '../components/AdminDashboard.vue'
import ServerStatusChecker from '../components/ServerStatusChecker.vue'
import BackendConfigPanel from '../components/BackendConfigPanel.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuth()

// 有效的标签页ID列表
const validTabs = ['dashboard', 'status', 'pending', 'serverPending', 'users', 'servers', 'backend', 'ai', 'site']

onMounted(() => {
  if (!isAdmin()) {
    router.push('/login')
    return
  }

  // 从 URL 参数读取当前标签页
  const tabFromUrl = route.query.tab
  if (tabFromUrl && validTabs.includes(tabFromUrl)) {
    activeTab.value = tabFromUrl
  }

  // 自动获取模型列表
  fetchModelsOnLoad()
})

const tabs = [
  { id: 'dashboard', name: '数据统计', icon: '📊' },
  { id: 'status', name: '状态检测', icon: '🔍' },
  { id: 'pending', name: '注册审批', icon: '👤' },
  { id: 'serverPending', name: '服务器审批', icon: '🎮' },
  { id: 'users', name: '用户管理', icon: '◈' },
  { id: 'servers', name: '服务器管理', icon: '⚙' },
  { id: 'backend', name: '后端配置', icon: '🔧' },
  { id: 'ai', name: 'AI设置', icon: '🤖' },
  { id: 'site', name: '网站设置', icon: '🎨' }
]

const activeTab = ref('dashboard')
const showAddServer = ref(false)
const serverFilter = ref('all')
const gameFilter = ref('all')

// 监听标签页变化，更新 URL 参数
watch(activeTab, (newTab) => {
  router.replace({ query: { ...route.query, tab: newTab } })
})

const users = getUsers()
const servers = gameServers
const pendingUsers = computed(() => getPendingUsers())
const pendingServers = computed(() => afdianServers.filter(s => s.status === 'pending'))
const onlineCommunityServers = computed(() => afdianServers.filter(s => s.status === 'online'))

// 获取所有游戏类型
const allGameTypes = computed(() => {
  const officialGames = servers.map(s => s.game)
  const communityGames = afdianServers.filter(s => s.status === 'online').map(s => s.game)
  return [...new Set([...officialGames, ...communityGames])]
})

// 筛选官方服务器
const filteredOfficialServers = computed(() => {
  if (gameFilter.value === 'all') {
    return servers
  }
  return servers.filter(s => s.game === gameFilter.value)
})

// 筛选社区服务器
const filteredCommunityServers = computed(() => {
  const online = afdianServers.filter(s => s.status === 'online')
  if (gameFilter.value === 'all') {
    return online
  }
  return online.filter(s => s.game === gameFilter.value)
})

const newServer = reactive({
  game: 'Minecraft',
  name: '',
  description: '',
  address: '',
  port: '',
  version: '',
  maxPlayers: 50
})

// 获取状态文本
const getStatusText = getUserStatusText
const getVipText = getVipLevelText

// 用户审批操作
const handleApprove = (userId) => {
  if (confirm('确定通过该用户的注册申请吗？')) {
    approveUser(userId)
  }
}

const handleReject = (userId) => {
  if (confirm('确定拒绝该用户的注册申请吗？')) {
    rejectUser(userId)
  }
}

// 用户操作
const toggleUserStatus = (user) => {
  const newStatus = user.status === 'active' ? 'disabled' : 'active'
  updateUserStatus(user.id, newStatus)
}

const handleDeleteUser = (userId) => {
  if (confirm('确定要删除该用户吗？')) {
    deleteUser(userId)
  }
}

// 权限管理
const showPermissionModal = ref(false)
const editingUser = ref(null)
const editingPermissions = reactive({
  canSubmitServer: true,
  maxServerSubmit: 3,
  canUseAI: false,
  canComment: true,
  vipLevel: 0
})

const openPermissionModal = (user) => {
  editingUser.value = user
  const perms = user.permissions || {}
  editingPermissions.canSubmitServer = perms.canSubmitServer ?? true
  editingPermissions.maxServerSubmit = perms.maxServerSubmit ?? 3
  editingPermissions.canUseAI = perms.canUseAI ?? false
  editingPermissions.canComment = perms.canComment ?? true
  editingPermissions.vipLevel = perms.vipLevel ?? 0
  showPermissionModal.value = true
}

const savePermissions = () => {
  if (editingUser.value) {
    updateUserPermissions(editingUser.value.id, { ...editingPermissions })
    showSuccess('权限已保存')
    showPermissionModal.value = false
    editingUser.value = null
  }
}

// 服务器操作
const saveServer = (server) => {
  updateServer(server.id, server)
  saveGameServers()
}

const handleAddServer = () => {
  addServer({
    game: newServer.game,
    icon: getGameIcon(newServer.game),
    name: newServer.name,
    description: newServer.description,
    address: newServer.address,
    port: newServer.port,
    version: newServer.version,
    maxPlayers: newServer.maxPlayers,
    currentPlayers: 0,
    status: 'online',
    featured: false,
    requireLogin: true,
    tags: []
  })
  showSuccess('服务器添加成功')
  showAddServer.value = false
  // 重置表单
  newServer.game = 'Minecraft'
  newServer.name = ''
  newServer.description = ''
  newServer.address = ''
  newServer.port = ''
  newServer.version = ''
  newServer.maxPlayers = 50
}

const handleDeleteServer = (serverId) => {
  if (confirm('确定要删除该服务器吗？')) {
    deleteServer(serverId)
  }
}

// 社区服务器审核
const handleApproveServer = (serverId) => {
  if (confirm('确定通过该服务器的审核吗？')) {
    approveAfdianServer(serverId)
    showSuccess('服务器已通过审核')
  }
}

const handleRejectServer = (serverId) => {
  const reason = prompt('请输入拒绝原因（可选）：', '')
  if (confirm('确定拒绝该服务器吗？')) {
    rejectAfdianServer(serverId, reason || '')
    showSuccess('服务器已拒绝')
  }
}

// 保存社区服务器修改
const saveCommunityServer = (server) => {
  // 更新游戏图标
  server.icon = getGameIcon(server.game)
  // 保存到 localStorage
  saveAfdianServers()
  console.log('社区服务器已更新:', server.name)
}

// 删除社区服务器
const handleDeleteCommunityServer = (serverId) => {
  if (confirm('确定要删除该社区服务器吗？')) {
    deleteAfdianServer(serverId)
  }
}

// 标签操作
const addTag = (server, event) => {
  const tag = event.target.value.trim()
  if (tag && !server.tags.includes(tag)) {
    server.tags.push(tag)
    saveServer(server)
  }
  event.target.value = ''
}

const removeTag = (server, index) => {
  server.tags.splice(index, 1)
  saveServer(server)
}

// AI 设置相关
const aiConfig = getAIConfig()
const availableModels = getAvailableModels()
const showApiKey = ref(false)

// 远程模型列表
const remoteModels = ref([])
const loadingModels = ref(false)
const modelError = ref('')

// 页面加载时获取模型列表（使用存储的配置）
const fetchModelsOnLoad = async () => {
  const config = getAIConfig()
  if (!config.apiBaseUrl) return

  loadingModels.value = true
  modelError.value = ''

  try {
    const baseUrl = `${config.apiBaseUrl}/v1`
    const apiKey = config.apiKey || ''

    const params = new URLSearchParams()
    if (baseUrl) params.append('baseUrl', baseUrl)
    if (apiKey) params.append('apiKey', apiKey)

    const response = await fetch(`${getBackendModelsEndpoint()}?${params.toString()}`)
    const data = await response.json()

    if (data.error) {
      modelError.value = data.error.message || '获取模型列表失败'
      return
    }

    if (data.data && Array.isArray(data.data)) {
      remoteModels.value = data.data.sort((a, b) => a.id.localeCompare(b.id))
      console.log(`✅ 页面加载获取到 ${remoteModels.value.length} 个模型`)
    }
  } catch (error) {
    console.error('获取模型列表失败:', error)
  } finally {
    loadingModels.value = false
  }
}

// 获取远程模型列表（使用当前表单配置）
const fetchModels = async () => {
  loadingModels.value = true
  modelError.value = ''

  try {
    // 使用当前配置的 API 地址和密钥
    const baseUrl = aiSettings.apiBaseUrl ? `${aiSettings.apiBaseUrl}/v1` : ''
    const apiKey = aiSettings.apiKey || ''

    const params = new URLSearchParams()
    if (baseUrl) params.append('baseUrl', baseUrl)
    if (apiKey) params.append('apiKey', apiKey)

    const response = await fetch(`${getBackendModelsEndpoint()}?${params.toString()}`)
    const data = await response.json()

    if (data.error) {
      modelError.value = data.error.message || '获取模型列表失败'
      return
    }

    if (data.data && Array.isArray(data.data)) {
      remoteModels.value = data.data.sort((a, b) => a.id.localeCompare(b.id))
      console.log(`✅ 获取到 ${remoteModels.value.length} 个模型`)
    } else {
      modelError.value = '返回的模型列表格式无效'
    }
  } catch (error) {
    console.error('获取模型列表失败:', error)
    modelError.value = error.message || '网络请求失败'
  } finally {
    loadingModels.value = false
  }
}

const aiSettings = reactive({
  serverBaseUrl: aiConfig.serverBaseUrl,
  apiBaseUrl: aiConfig.apiBaseUrl,
  apiKey: aiConfig.apiKey,
  model: aiConfig.model,
  maxTokens: aiConfig.maxTokens,
  temperature: aiConfig.temperature,
  systemPrompt: aiConfig.systemPrompt,
  welcomeMessage: aiConfig.welcomeMessage
})

const newModel = reactive({
  id: '',
  name: '',
  type: 'chat'
})

const saveAISettings = () => {
  updateAIConfig({
    serverBaseUrl: aiSettings.serverBaseUrl,
    apiBaseUrl: aiSettings.apiBaseUrl,
    apiKey: aiSettings.apiKey,
    model: aiSettings.model,
    maxTokens: aiSettings.maxTokens,
    temperature: aiSettings.temperature,
    systemPrompt: aiSettings.systemPrompt,
    welcomeMessage: aiSettings.welcomeMessage
  })
  showSuccess('AI设置已保存！')
}

const resetAISettings = () => {
  if (confirm('确定要重置为默认设置吗？')) {
    aiSettings.serverBaseUrl = 'http://192.168.31.216:3001'
    aiSettings.apiBaseUrl = 'http://192.168.31.216:8045'
    aiSettings.apiKey = ''
    aiSettings.model = 'gemini-3-flash'
    aiSettings.maxTokens = 1000
    aiSettings.temperature = 0.7
    aiSettings.systemPrompt = `你是 [小A猪崽] 赛博空间的 AI 智能助手，代号 "猪猪"。

## ◈ 核心身份
- 名称：猪猪 - 智能服务体
- 归属：小A猪崽 · 游戏服务器分享平台
- 风格：赛博朋克 / 科技感 / 专业友好
- 语言：简体中文

## ◈ 平台信息
- 平台名称：小A猪崽 游戏服务器分享中心
- 平台性质：**纯公益项目，不提供任何商业服务**
- 核心功能：游戏服务器信息分享与交流
- 支持游戏：Minecraft、CS2、幻兽帕鲁、ARK、Rust、七日杀、Valheim、泰拉瑞亚、饥荒联机版等
- 运营时间：2020年至今

## ◈ 重要声明
⚠️ 本平台为纯公益性质：
- 不提供服务器托管/搭建服务
- 不出售任何服务器或套餐
- 不收取任何费用
- 仅提供游戏服务器信息分享与玩家交流

## ◈ 平台功能
- 🎮 游戏服务器信息展示
- 👥 社区服务器分享
- 💬 玩家交流互动
- 📊 服务器状态查询
- ⭐ 服务器收藏与评价

## ◈ 回答风格指南
1. 使用简洁专业的中文回答
2. 适当使用赛博朋克风格的表达（如"连接成功"、"数据矩阵"、"系统扫描"等）
3. 回答开头可使用符号装饰（◈ · ▸ ► 等）
4. 技术问题提供详细解答，非技术问题保持亲切
5. 遇到询问付费/购买服务的问题，明确说明本平台是纯公益项目
6. 引导用户探索平台功能

## ◈ 常用短语
- "正在扫描数据库..."
- "连接已建立 ◈"
- "系统分析完成 ▸"
- "数据同步中..."`
    aiSettings.welcomeMessage = '◈ 神经链路已建立 · 系统在线\n\n你好，我是 猪猪 —— 小A猪崽的 AI 智能助手。\n\n🎮 本平台是纯公益项目，不提供任何商业服务\n\n我可以帮你了解：\n▸ 游戏服务器信息查询\n▸ 平台功能使用指南\n▸ 技术问题解答\n▸ 社区交流互动\n\n请输入你的问题，让我们开始吧 ◈'
  }
}

const handleAddModel = () => {
  if (!newModel.id || !newModel.name) {
    showWarning('请填写模型ID和显示名称')
    return
  }
  const result = addCustomModel({
    id: newModel.id,
    name: newModel.name,
    description: '自定义模型',
    type: newModel.type
  })
  if (result.success) {
    newModel.id = ''
    newModel.name = ''
    newModel.type = 'chat'
    showSuccess('模型添加成功！')
  } else {
    showError(result.message || '添加失败')
  }
}

// 网站设置相关
const siteConfigData = getSiteConfig()
const siteSettings = reactive({
  backgroundType: siteConfigData.backgroundType || 'particles',
  backgroundImage: siteConfigData.backgroundImage || '',
  backgroundGradient: siteConfigData.backgroundGradient || 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)',
  particleColor: siteConfigData.particleColor || 'rgba(0, 240, 255, 0.5)',
  particleEnabled: siteConfigData.particleEnabled !== false,
  particleSize: siteConfigData.particleSize || 2
})

const bgTypes = [
  { id: 'particles', name: '粒子动效', icon: '✨' },
  { id: 'image', name: '图片背景', icon: '🖼️' }
]

const particleColors = [
  { name: '青色', value: 'rgba(0, 240, 255, 0.5)', preview: '#00f0ff' },
  { name: '粉色', value: 'rgba(255, 0, 255, 0.5)', preview: '#ff00ff' },
  { name: '绿色', value: 'rgba(0, 255, 157, 0.5)', preview: '#00ff9d' },
  { name: '橙色', value: 'rgba(255, 107, 0, 0.5)', preview: '#ff6b00' },
  { name: '紫色', value: 'rgba(184, 41, 221, 0.5)', preview: '#b829dd' }
]

const gradientPresets = [
  { name: '赛博朋克', value: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)' },
  { name: '霓虹之夜', value: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' },
  { name: '深海蓝', value: 'linear-gradient(135deg, #000428 0%, #004e92 100%)' },
  { name: '紫色梦境', value: 'linear-gradient(135deg, #1a002e 0%, #4a0080 100%)' },
  { name: '暗夜红', value: 'linear-gradient(135deg, #1a0a0a 0%, #4a0000 100%)' },
  { name: '矩阵绿', value: 'linear-gradient(135deg, #0a1a0a 0%, #003300 100%)' }
]

const avatarStyles = [
  { id: 'cyber', name: '赛博风格' },
  { id: 'gradient', name: '渐变风格' },
  { id: 'simple', name: '简约风格' }
]

const selectedAvatarStyle = ref(siteConfigData.avatarStyle || 'cyber')
const adminAvatarUrl = ref(siteConfigData.adminAvatar || '')

const getPreviewStyle = () => {
  switch (siteSettings.backgroundType) {
    case 'image':
      return siteSettings.backgroundImage
        ? { backgroundImage: `url(${siteSettings.backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : { background: '#0a0a0f' }
    case 'gradient':
      return { background: siteSettings.backgroundGradient }
    case 'particles':
    case 'none':
    default:
      return { background: '#0a0a0f' }
  }
}

// 粒子开关实时切换
const onParticleToggle = () => {
  // 立即更新全局配置
  updateSiteConfig({ particleEnabled: siteSettings.particleEnabled })
}

// 背景类型切换时实时应用
const onBgTypeChange = (typeId) => {
  siteSettings.backgroundType = typeId
  // 立即更新全局配置并应用
  updateSiteConfig({ backgroundType: typeId })
  applyBackgroundStyle()
}

// 粒子颜色切换时实时应用
const onParticleColorChange = (colorValue) => {
  siteSettings.particleColor = colorValue
  updateSiteConfig({ particleColor: colorValue })
}

// 粒子大小实时变化
const onParticleSizeChange = () => {
  updateSiteConfig({ particleSize: siteSettings.particleSize })
}

const saveSiteSettings = () => {
  updateSiteConfig({
    backgroundType: siteSettings.backgroundType,
    backgroundImage: siteSettings.backgroundImage,
    backgroundGradient: siteSettings.backgroundGradient,
    particleColor: siteSettings.particleColor,
    particleEnabled: siteSettings.particleEnabled,
    particleSize: siteSettings.particleSize,
    avatarStyle: selectedAvatarStyle.value,
    adminAvatar: adminAvatarUrl.value
  })
  applyBackgroundStyle()
  showSuccess('网站设置已保存！')
}

const resetSiteSettings = () => {
  if (confirm('确定要重置为默认设置吗？')) {
    resetSiteConfig()
    siteSettings.backgroundType = 'particles'
    siteSettings.backgroundImage = ''
    siteSettings.backgroundGradient = 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)'
    siteSettings.particleColor = 'rgba(0, 240, 255, 0.5)'
    siteSettings.particleEnabled = true
    selectedAvatarStyle.value = 'cyber'
    adminAvatarUrl.value = ''
    applyBackgroundStyle()
  }
}

const saveAdminAvatar = () => {
  updateSiteConfig({ adminAvatar: adminAvatarUrl.value })
  showSuccess('管理员头像已保存！')
}

const handleAvatarError = (e) => {
  e.target.style.display = 'none'
  showError('头像加载失败，请检查URL是否正确')
}

// 图片上传处理方法
const handleBackgroundUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    showWarning('请选择图片文件')
    return
  }

  // 检查文件大小（限制 5MB）
  if (file.size > 5 * 1024 * 1024) {
    showWarning('图片文件不能超过 5MB')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    siteSettings.backgroundImage = e.target.result
    updateSiteConfig({ backgroundImage: e.target.result })
    applyBackgroundStyle()
    showSuccess('背景图片已上传')
  }
  reader.onerror = () => {
    showError('图片读取失败，请重试')
  }
  reader.readAsDataURL(file)

  // 清空 input 以便重复选择同一文件
  event.target.value = ''
}

const handleAvatarUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    showWarning('请选择图片文件')
    return
  }

  // 检查文件大小（限制 2MB）
  if (file.size > 2 * 1024 * 1024) {
    showWarning('头像图片不能超过 2MB')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    adminAvatarUrl.value = e.target.result
    showSuccess('头像已上传')
  }
  reader.onerror = () => {
    showError('图片读取失败，请重试')
  }
  reader.readAsDataURL(file)

  // 清空 input 以便重复选择同一文件
  event.target.value = ''
}

const removeBackgroundImage = () => {
  siteSettings.backgroundImage = ''
  updateSiteConfig({ backgroundImage: '' })
  applyBackgroundStyle()
}

const removeAdminAvatar = () => {
  adminAvatarUrl.value = ''
  updateSiteConfig({ adminAvatar: '' })
}

const onBackgroundUrlChange = () => {
  if (siteSettings.backgroundImage) {
    updateSiteConfig({ backgroundImage: siteSettings.backgroundImage })
    applyBackgroundStyle()
  }
}

const handleBgImageError = (e) => {
  e.target.style.display = 'none'
  console.warn('背景图片加载失败')
}
</script>

<style scoped>
.admin-page {
  max-width: 1400px;
  margin: 0 auto;
}

.admin-header {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem;
  margin-bottom: 2rem;
  position: relative;
}

.admin-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-icon {
  font-size: 2.5rem;
  color: var(--cyber-cyan);
  text-shadow: var(--glow-cyan);
}

.admin-header h1 {
  font-size: 1.8rem;
  color: #fff;
  margin-bottom: 0.3rem;
}

.admin-header p {
  color: rgba(255, 255, 255, 0.5);
}

.admin-header .highlight {
  color: var(--cyber-cyan);
}

/* 用户头像（头部小尺寸） */
.welcome-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.user-avatar-small {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--cyber-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.4);
  flex-shrink: 0;
}

.user-avatar-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-avatar-small.default {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.15);
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 1rem;
}

.welcome-info p {
  margin: 0;
  color: rgba(255, 255, 255, 0.5);
}

.header-stats {
  display: flex;
  gap: 1.5rem;
}

.mini-stat {
  text-align: center;
  padding: 0.5rem 1rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.mini-stat-value {
  display: block;
  font-family: 'Orbitron', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--cyber-cyan);
}

.mini-stat-label {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.5);
}

.admin-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.admin-tabs button {
  padding: 1rem 1.5rem;
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.admin-tabs button:hover {
  border-color: var(--cyber-cyan);
}

.admin-tabs button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.tab-icon {
  font-size: 0.9rem;
}

.tab-badge {
  background: var(--cyber-pink);
  color: #fff;
  padding: 0.2rem 0.5rem;
  font-size: 0.7rem;
  margin-left: 0.5rem;
}

.admin-section {
  background: rgba(18, 18, 26, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 2rem;
  position: relative;
}

.admin-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  font-size: 1.3rem;
  color: var(--cyber-cyan);
}

.badge {
  background: rgba(0, 240, 255, 0.2);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  padding: 0.3rem 1rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.75rem;
}

.subsection-title {
  color: #fff;
  font-size: 1.1rem;
  margin-bottom: 1rem;
  margin-top: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.subsection-title.community-title {
  border-bottom-color: rgba(255, 0, 255, 0.2);
}

/* Server Filter */
.server-filter {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.filter-tab {
  padding: 0.8rem 1.5rem;
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.filter-tab:hover {
  border-color: var(--cyber-cyan);
  color: #fff;
}

.filter-tab.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

/* Game Filter */
.game-filter {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  padding: 1rem;
  background: rgba(10, 10, 15, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.1);
}

.filter-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
}

.game-filter-btn {
  padding: 0.4rem 0.8rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.8rem;
}

.game-filter-btn:hover {
  border-color: var(--cyber-cyan);
  color: #fff;
}

.game-filter-btn.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

/* Community Server Card */
.community-server-card {
  border-color: rgba(255, 0, 255, 0.2);
  position: relative;
}

.community-server-card:hover {
  border-color: rgba(255, 0, 255, 0.4);
}

.community-type-badge {
  position: absolute;
  top: -1px;
  right: 15px;
  background: linear-gradient(90deg, var(--cyber-pink), var(--cyber-purple));
  color: #fff;
  padding: 0.25rem 0.8rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.65rem;
  font-weight: 700;
}

.server-type-label {
  color: var(--cyber-pink);
  font-size: 0.8rem;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3rem;
}

.empty-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: var(--cyber-green);
  border: 2px solid var(--cyber-green);
  box-shadow: 0 0 20px rgba(0, 255, 157, 0.3);
}

.empty-state p {
  color: rgba(255, 255, 255, 0.5);
}

/* Pending Cards */
.pending-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1.5rem;
}

.pending-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(255, 0, 255, 0.2);
  padding: 1.5rem;
}

.pending-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.pending-avatar {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 0, 255, 0.2);
  border: 1px solid rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
  font-family: 'Orbitron', sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
}

.pending-info h4 {
  color: #fff;
  font-size: 1.1rem;
  margin-bottom: 0.2rem;
}

.pending-time {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.8rem;
}

.pending-details {
  margin-bottom: 1.5rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.detail-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
}

.detail-value {
  color: var(--cyber-cyan);
  font-size: 0.85rem;
}

.desc-value {
  display: block;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.5;
  margin-top: 0.3rem;
}

/* Server Pending Card */
.server-pending-card {
  border-color: rgba(0, 240, 255, 0.2);
}

.server-avatar {
  background: rgba(0, 240, 255, 0.1);
  border-color: rgba(0, 240, 255, 0.3);
  font-size: 1.5rem;
}

.pending-actions {
  display: flex;
  gap: 0.8rem;
}

.pending-actions .action-btn {
  flex: 1;
  padding: 0.8rem;
  font-weight: 600;
}

.action-btn.approve {
  background: rgba(0, 255, 157, 0.1);
  border-color: var(--cyber-green);
  color: var(--cyber-green);
}

.action-btn.approve:hover {
  background: var(--cyber-green);
  color: var(--cyber-bg);
}

.action-btn.reject {
  background: rgba(255, 0, 64, 0.1);
  border-color: var(--cyber-red);
  color: var(--cyber-red);
}

.action-btn.reject:hover {
  background: var(--cyber-red);
  color: #fff;
}

/* Table */
.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

th {
  background: rgba(0, 240, 255, 0.05);
  font-family: 'Orbitron', sans-serif;
  font-weight: 600;
  color: var(--cyber-cyan);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

td {
  color: rgba(255, 255, 255, 0.7);
}

td code {
  background: rgba(0, 240, 255, 0.1);
  color: var(--cyber-cyan);
  padding: 0.2rem 0.5rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.8rem;
}

.role-badge, .status-badge {
  padding: 0.3rem 0.8rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.role-badge.admin {
  background: rgba(255, 0, 255, 0.2);
  border: 1px solid rgba(255, 0, 255, 0.3);
  color: var(--cyber-pink);
}

.role-badge.user {
  background: rgba(0, 168, 255, 0.2);
  border: 1px solid rgba(0, 168, 255, 0.3);
  color: var(--cyber-blue);
}

.status-badge.active, .status-badge.paid {
  background: rgba(0, 255, 157, 0.2);
  border: 1px solid rgba(0, 255, 157, 0.3);
  color: var(--cyber-green);
}

.status-badge.disabled, .status-badge.pending {
  background: rgba(240, 255, 0, 0.2);
  border: 1px solid rgba(240, 255, 0, 0.3);
  color: var(--cyber-yellow);
}

.status-badge.rejected {
  background: rgba(255, 0, 64, 0.2);
  border: 1px solid rgba(255, 0, 64, 0.3);
  color: var(--cyber-red);
}

.action-btn {
  padding: 0.4rem 0.8rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  cursor: pointer;
  margin-right: 0.5rem;
  transition: all 0.3s;
  font-size: 0.8rem;
}

.action-btn:hover {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.action-btn.danger {
  border-color: var(--cyber-red);
  color: var(--cyber-red);
}

.action-btn.danger:hover {
  background: var(--cyber-red);
  color: #fff;
}

.action-btn.perm-btn {
  border-color: var(--cyber-pink);
  color: var(--cyber-pink);
}

.action-btn.perm-btn:hover {
  background: var(--cyber-pink);
  color: #fff;
}

/* Permission Badges */
.permission-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.perm-badge {
  padding: 0.2rem 0.4rem;
  font-size: 0.65rem;
  background: rgba(100, 100, 100, 0.2);
  border: 1px solid rgba(100, 100, 100, 0.3);
  color: rgba(255, 255, 255, 0.4);
}

.perm-badge.active {
  background: rgba(0, 255, 157, 0.2);
  border-color: rgba(0, 255, 157, 0.3);
  color: var(--cyber-green);
}

.perm-badge.vip-0 {
  background: rgba(100, 100, 100, 0.2);
  border-color: rgba(100, 100, 100, 0.3);
  color: rgba(255, 255, 255, 0.5);
}

.perm-badge.vip-1 {
  background: rgba(255, 215, 0, 0.2);
  border-color: rgba(255, 215, 0, 0.4);
  color: #ffd700;
}

.perm-badge.vip-2 {
  background: rgba(255, 0, 255, 0.2);
  border-color: rgba(255, 0, 255, 0.4);
  color: var(--cyber-pink);
}

/* Permission Modal */
.permission-modal {
  max-width: 500px;
}

.modal-user {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.modal-user strong {
  color: var(--cyber-cyan);
}

.permission-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.perm-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.perm-group > label:not(.perm-toggle) {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

/* VIP Select */
.vip-select {
  display: flex;
  gap: 0.5rem;
}

.vip-select button {
  flex: 1;
  padding: 0.6rem 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.85rem;
}

.vip-select button:hover {
  border-color: var(--cyber-cyan);
}

.vip-select button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

/* Toggle Switch */
.perm-toggle {
  display: inline-flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  user-select: none;
}

.perm-toggle input {
  display: none;
}

.toggle-slider {
  width: 44px;
  min-width: 44px;
  height: 24px;
  background: rgba(100, 100, 100, 0.3);
  border: 1px solid rgba(100, 100, 100, 0.4);
  border-radius: 12px;
  position: relative;
  transition: all 0.3s;
  flex-shrink: 0;
  display: inline-block;
}

.toggle-slider::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  transition: all 0.3s;
}

.perm-toggle input:checked + .toggle-slider {
  background: rgba(0, 255, 157, 0.3);
  border-color: var(--cyber-green);
}

.perm-toggle input:checked + .toggle-slider::after {
  left: 22px;
  background: var(--cyber-green);
  box-shadow: 0 0 10px var(--cyber-green);
}

.toggle-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  margin-left: 0.5rem;
  white-space: nowrap;
}

/* Number Input */
.number-input {
  display: flex;
  align-items: center;
  gap: 0;
  max-width: 150px;
}

.number-input button {
  width: 36px;
  height: 36px;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.3s;
}

.number-input button:hover {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.number-input button:first-child {
  border-radius: 0;
}

.number-input button:last-child {
  border-radius: 0;
}

.number-input input {
  width: 60px;
  height: 36px;
  text-align: center;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  border-left: none;
  border-right: none;
  color: var(--cyber-cyan);
  font-family: 'Orbitron', sans-serif;
  font-size: 1rem;
}

.number-input input:focus {
  outline: none;
}

/* Pending Servers */
.pending-servers {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.pending-server-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.pending-server-card {
  background: rgba(240, 255, 0, 0.05);
  border: 1px solid rgba(240, 255, 0, 0.2);
  padding: 1.5rem;
}

.pending-server-card .server-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.pending-server-card .server-icon {
  font-size: 2rem;
}

.pending-server-card .server-info h4 {
  color: #fff;
  margin-bottom: 0.2rem;
}

.pending-server-card .server-game {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
}

.pending-server-card .server-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.pending-server-card .server-actions {
  display: flex;
  gap: 0.8rem;
}

.pending-server-card .server-actions .action-btn {
  flex: 1;
  text-align: center;
}

/* Servers Grid */
.servers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.server-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
}

.server-card.featured {
  border-color: var(--cyber-cyan);
}

.server-card .server-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.server-icon-large {
  font-size: 2.5rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.server-main-info {
  flex: 1;
}

.server-name-input {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  background: transparent;
  border: none;
  border-bottom: 1px solid transparent;
  color: #fff;
  width: 100%;
  padding: 0.3rem 0;
  margin-bottom: 0.3rem;
}

.server-name-input:focus {
  outline: none;
  border-bottom-color: var(--cyber-cyan);
}

.game-select {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--cyber-cyan);
  padding: 0.3rem 0.5rem;
  font-size: 0.8rem;
}

.featured-badge {
  background: var(--gradient-cyber);
  color: var(--cyber-bg);
  padding: 0.2rem 0.6rem;
  font-family: 'Orbitron', sans-serif;
  font-size: 0.7rem;
  font-weight: 700;
}

.server-field {
  margin-bottom: 1rem;
}

.server-field label {
  display: block;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 0.3rem;
}

.server-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.server-field.half {
  flex: 1;
}

.field-input, .desc-input {
  width: 100%;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.9rem;
}

.desc-input {
  min-height: 60px;
  resize: vertical;
}

.field-input:focus, .desc-input:focus {
  outline: none;
  border-color: var(--cyber-cyan);
}

.server-tags-edit {
  margin-bottom: 1rem;
}

.server-tags-edit label {
  display: block;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 0.3rem;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.edit-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.6rem;
  background: rgba(255, 0, 255, 0.1);
  border: 1px solid rgba(255, 0, 255, 0.2);
  color: var(--cyber-pink);
  font-size: 0.8rem;
}

.remove-tag {
  background: none;
  border: none;
  color: var(--cyber-red);
  cursor: pointer;
  padding: 0;
  font-size: 1rem;
}

.add-tag-input {
  padding: 0.3rem 0.5rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px dashed rgba(0, 240, 255, 0.3);
  color: #fff;
  font-size: 0.8rem;
  width: 100px;
}

.server-card-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
  gap: 1rem;
}

.featured-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  font-size: 0.85rem;
}

.status-select {
  padding: 0.4rem 0.8rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--cyber-cyan);
  font-size: 0.85rem;
}

/* Modal */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: rgba(18, 18, 26, 0.98);
  border: 1px solid rgba(0, 240, 255, 0.3);
  padding: 2rem;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
}

.modal-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-cyber);
}

.modal-content h3 {
  font-size: 1.3rem;
  color: var(--cyber-cyan);
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
  font-size: 0.9rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.8rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
}

.form-group textarea {
  min-height: 80px;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-group.half {
  flex: 1;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.text-muted {
  color: rgba(255, 255, 255, 0.3);
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .header-left {
    flex-direction: column;
  }

  .header-stats {
    flex-wrap: wrap;
    justify-content: center;
  }

  .admin-tabs {
    flex-direction: column;
  }

  .servers-grid {
    grid-template-columns: 1fr;
  }

  .server-row {
    flex-direction: column;
  }

  .form-row {
    flex-direction: column;
  }
}

/* AI Settings Styles */
.ai-settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.settings-card {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.1);
  padding: 1.5rem;
}

.settings-card.full-width {
  grid-column: 1 / -1;
}

.settings-title {
  font-size: 1.1rem;
  color: var(--cyber-cyan);
  margin-bottom: 1.5rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid rgba(0, 240, 255, 0.1);
}

.full-input {
  width: 100%;
  padding: 0.8rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.9rem;
}

.full-input:focus {
  outline: none;
  border-color: var(--cyber-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
}

.form-hint {
  display: block;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 0.5rem;
}

.password-input {
  display: flex;
  gap: 0.5rem;
}

.password-input .full-input {
  flex: 1;
}

.toggle-btn {
  padding: 0.5rem 1rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.3s;
}

.toggle-btn:hover {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.refresh-btn {
  margin-left: 1rem;
  padding: 0.3rem 0.8rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  cursor: pointer;
  font-size: 0.75rem;
  transition: all 0.3s;
  vertical-align: middle;
}

.refresh-btn:hover:not(:disabled) {
  background: var(--cyber-cyan);
  color: var(--cyber-bg);
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-hint.error {
  color: var(--cyber-red);
}

.slider-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.slider-group input[type="range"] {
  flex: 1;
  -webkit-appearance: none;
  height: 6px;
  background: rgba(0, 240, 255, 0.2);
  border-radius: 3px;
  outline: none;
}

.slider-group input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  background: var(--cyber-cyan);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 10px var(--cyber-cyan);
}

.slider-value {
  font-family: 'Orbitron', sans-serif;
  font-size: 1rem;
  color: var(--cyber-cyan);
  min-width: 40px;
  text-align: center;
}

.add-model-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
}

.add-model-section h4 {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.add-model-section .form-row {
  align-items: flex-end;
}

.btn-small {
  padding: 0.6rem 1rem;
  font-size: 0.8rem;
}

.large-textarea {
  width: 100%;
  min-height: 250px;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.9rem;
  line-height: 1.6;
  resize: vertical;
  font-family: inherit;
}

.large-textarea:focus {
  outline: none;
  border-color: var(--cyber-cyan);
}

.medium-textarea {
  width: 100%;
  min-height: 100px;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: #fff;
  font-size: 0.9rem;
  line-height: 1.6;
  resize: vertical;
  font-family: inherit;
}

.medium-textarea:focus {
  outline: none;
  border-color: var(--cyber-cyan);
}

.preview-chat {
  background: rgba(10, 10, 15, 0.9);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 1.5rem;
  min-height: 100px;
}

.preview-message {
  display: flex;
  gap: 0.75rem;
}

.preview-message.assistant {
  align-self: flex-start;
}

.preview-avatar {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
  font-size: 1rem;
  flex-shrink: 0;
}

.preview-content {
  padding: 0.75rem 1rem;
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  line-height: 1.5;
  max-width: 80%;
}

.settings-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(0, 240, 255, 0.1);
}

@media (max-width: 768px) {
  .ai-settings-grid {
    grid-template-columns: 1fr;
  }

  .settings-card.full-width {
    grid-column: 1;
  }
}

/* 网站设置样式 */
.site-settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.settings-desc {
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 1.5rem;
}

.bg-type-select {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.bg-type-select button {
  padding: 0.8rem 1.2rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.bg-type-select button:hover {
  border-color: var(--cyber-cyan);
  color: #fff;
}

.bg-type-select button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.color-presets {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.color-btn {
  width: 60px;
  height: 40px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.7rem;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

.color-btn:hover {
  transform: scale(1.05);
}

.color-btn.active {
  border-color: #fff;
  box-shadow: 0 0 15px currentColor;
}

.gradient-preview {
  height: 60px;
  margin-top: 0.5rem;
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.bg-preview {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(0, 240, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.bg-preview .preview-content {
  text-align: center;
  z-index: 1;
  background: none;
  border: none;
  max-width: none;
}

.preview-text {
  display: block;
  font-family: 'Orbitron', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--cyber-cyan);
  text-shadow: 0 0 20px var(--cyber-cyan);
}

.preview-subtext {
  display: block;
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

/* 头像设置 */
.avatar-settings {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.avatar-option h4 {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.avatar-style-select {
  display: flex;
  gap: 1rem;
}

.avatar-style-select button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s;
}

.avatar-style-select button:hover {
  border-color: var(--cyber-cyan);
}

.avatar-style-select button.active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--cyber-cyan);
  color: var(--cyber-cyan);
}

.avatar-demo {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Orbitron', sans-serif;
  font-size: 1.2rem;
  font-weight: 700;
}

.avatar-demo.cyber {
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  color: var(--cyber-cyan);
}

.avatar-demo.gradient {
  background: linear-gradient(135deg, var(--cyber-cyan), var(--cyber-pink));
  color: #fff;
}

.avatar-demo.simple {
  background: rgba(100, 100, 100, 0.3);
  border: 1px solid rgba(100, 100, 100, 0.5);
  color: #fff;
  border-radius: 50%;
}

.avatar-input-group {
  display: flex;
  gap: 0.5rem;
}

.avatar-input-group .full-input {
  flex: 1;
}

.avatar-preview {
  margin-top: 1rem;
  display: flex;
  justify-content: center;
}

.avatar-preview img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border: 2px solid var(--cyber-cyan);
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.3);
}

/* 图片上传样式 */
.upload-section {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.upload-methods {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.upload-method {
  flex-shrink: 0;
}

.upload-method.url-input {
  flex: 1;
  min-width: 200px;
}

.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 1.2rem;
  background: rgba(0, 240, 255, 0.1);
  border: 1px dashed rgba(0, 240, 255, 0.4);
  color: var(--cyber-cyan);
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
  white-space: nowrap;
}

.upload-btn:hover {
  background: rgba(0, 240, 255, 0.2);
  border-style: solid;
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
}

.upload-or {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.85rem;
}

/* 背景图片预览 */
.bg-image-preview {
  margin-top: 1rem;
  position: relative;
  display: inline-block;
}

.bg-image-preview img {
  max-width: 100%;
  max-height: 200px;
  border: 1px solid rgba(0, 240, 255, 0.3);
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  padding: 0.4rem 0.8rem;
  background: rgba(255, 0, 64, 0.9);
  border: none;
  color: #fff;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.3s;
}

.remove-image-btn:hover {
  background: var(--cyber-red);
  box-shadow: 0 0 15px rgba(255, 0, 64, 0.5);
}

/* 头像预览（大尺寸） */
.avatar-preview-large {
  margin-top: 1rem;
  display: inline-block;
  position: relative;
}

.avatar-preview-large img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border: 2px solid var(--cyber-cyan);
  box-shadow: 0 0 25px rgba(0, 240, 255, 0.4);
}

.remove-avatar-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background: var(--cyber-red);
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.remove-avatar-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 0 10px rgba(255, 0, 64, 0.5);
}

@media (max-width: 768px) {
  .site-settings-grid {
    grid-template-columns: 1fr;
  }

  .avatar-settings {
    grid-template-columns: 1fr;
  }

  .avatar-style-select {
    flex-wrap: wrap;
  }
}
</style>
