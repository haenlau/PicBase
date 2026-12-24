<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">安全设置</h1>
        <p class="page-subtitle">配置管理员账号、API Token 与安全策略</p>
      </div>
    </div>

    <div class="settings-layout">
      <div class="settings-side">
        <!-- 管理员设置 -->
        <div class="settings-card ui-card admin-card">
          <div class="card-header">
            <div class="card-header-icon">
              <v-icon size="18">mdi-shield-account</v-icon>
            </div>
            <h3 class="card-title">管理员设置</h3>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">用户名</label>
              <input
                v-model="securitySettings.username"
                type="text"
                class="form-input"
                placeholder="留空表示无用户名"
              />
            </div>
            <div class="form-group">
              <label class="form-label">密码</label>
              <div class="password-input">
                <input
                  v-model="securitySettings.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-input"
                  placeholder="留空表示不修改"
                />
                <button
                  type="button"
                  class="password-toggle"
                  @click="showPassword = !showPassword"
                >
                  <v-icon size="17">{{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
                </button>
              </div>
              <div v-if="securitySettings.password" class="password-strength">
                <div class="strength-bar">
                  <div
                    class="strength-fill"
                    :class="passwordStrength.class"
                    :style="{ width: passwordStrength.percent + '%' }"
                  ></div>
                </div>
                <span class="strength-text" :class="passwordStrength.class">
                  {{ passwordStrength.text }}
                </span>
              </div>
            </div>
            <button type="button" class="btn-primary" @click="saveSecurity" :disabled="saving">
              <v-icon v-if="saving" size="15" class="spinning">mdi-loading</v-icon>
              <v-icon v-else size="15">mdi-content-save</v-icon>
              {{ saving ? '保存中...' : '保存修改' }}
            </button>
          </div>
        </div>

        <!-- 安全说明 -->
        <div class="settings-card ui-card info-card">
          <div class="card-header">
            <div class="card-header-icon">
              <v-icon size="18">mdi-information</v-icon>
            </div>
            <h3 class="card-title">安全说明</h3>
          </div>
          <div class="card-body">
            <div class="info-list">
              <div class="info-item">
                <div class="info-icon info-icon-primary">
                  <v-icon size="16">mdi-account-key</v-icon>
                </div>
                <div class="info-content">
                  <p class="info-title">管理员账号</p>
                  <p class="info-desc">用于登录管理后台，管理文件与系统配置</p>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon info-icon-warning">
                  <v-icon size="16">mdi-shield-alert</v-icon>
                </div>
                <div class="info-content">
                  <p class="info-title">密码安全</p>
                  <p class="info-desc">建议设置高强度密码并定期更换</p>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon info-icon-info">
                  <v-icon size="16">mdi-cookie</v-icon>
                </div>
                <div class="info-content">
                  <p class="info-title">会话管理</p>
                  <p class="info-desc">登录状态通过 Cookie 保存，有效期 14 天</p>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon info-icon-success">
                  <v-icon size="16">mdi-key-variant</v-icon>
                </div>
                <div class="info-content">
                  <p class="info-title">API Token</p>
                  <p class="info-desc">外部脚本可用 <code class="inline-code">Authorization: Bearer</code> 调用上传接口</p>
                </div>
              </div>
            </div>

            <div class="warning-box">
              <v-icon size="16" color="warning" class="warning-box-icon">mdi-alert</v-icon>
              <div>
                <p><strong>忘记密码？</strong></p>
                <p>在 Cloudflare Dashboard 中进入 Pages 项目，找到绑定的 KV 或 D1 数据库，删除键名为 <code class="inline-code">manage@sysConfig@security</code> 的记录即可重置。</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-main">
        <!-- API Token -->
        <div class="settings-card ui-card token-card">
          <div class="card-header">
            <div class="card-header-icon">
              <v-icon size="18">mdi-key-variant</v-icon>
            </div>
            <h3 class="card-title">API Token 管理</h3>
          </div>
          <div class="card-body">
            <div class="token-form">
              <div class="form-group">
                <label class="form-label">Token 名称</label>
                <input
                  v-model="tokenForm.name"
                  type="text"
                  class="form-input"
                  placeholder="例如 upload-client"
                />
              </div>

              <div class="form-group">
                <label class="form-label">Owner</label>
                <input
                  v-model="tokenForm.owner"
                  type="text"
                  class="form-input"
                  placeholder="例如 admin"
                />
              </div>

              <div class="form-group token-permissions-group">
                <label class="form-label">权限范围</label>
                <div class="permission-grid">
                  <label
                    v-for="permission in permissionOptions"
                    :key="permission.key"
                    class="permission-item"
                    :class="{ 'is-checked': selectedPermissions.includes(permission.key) }"
                  >
                    <input
                      v-model="selectedPermissions"
                      type="checkbox"
                      :value="permission.key"
                    />
                    <span class="permission-copy">
                      <span class="permission-title">{{ permission.label }}</span>
                      <span class="permission-desc">{{ permission.description }}</span>
                    </span>
                  </label>
                </div>
              </div>

              <button class="btn-primary" type="button" @click="createToken" :disabled="creatingToken">
                <v-icon v-if="creatingToken" size="15" class="spinning">mdi-loading</v-icon>
                <v-icon v-else size="15">mdi-plus</v-icon>
                {{ creatingToken ? '创建中...' : '创建 Token' }}
              </button>
            </div>

            <div v-if="createdToken" class="token-result-box">
              <div class="token-result-head">
                <div>
                  <p class="token-result-title">Token 已创建</p>
                  <p class="token-result-desc">明文只会显示一次，请立即复制保存。</p>
                </div>
                <button class="btn-ghost btn-sm" type="button" @click="createdToken = null">
                  关闭
                </button>
              </div>

              <div class="token-secret-row">
                <input class="form-input secret-input" :value="createdToken.token" readonly />
                <button class="btn-secondary btn-sm secret-copy-btn" type="button" @click="copyCreatedToken">
                  复制
                </button>
              </div>

              <div class="token-result-meta">
                <span>名称：{{ createdToken.name }}</span>
                <span>权限：{{ formatPermissions(createdToken.permissions) }}</span>
              </div>
            </div>

            <div class="token-section-header">
              <div class="token-section-title">
                <h4 class="section-title">已有 Token</h4>
                <span class="ui-badge ui-badge--neutral">{{ apiTokens.length }}</span>
              </div>
              <button class="btn-ghost btn-sm" type="button" @click="fetchTokens" :disabled="tokenLoading">
                <v-icon size="15" :class="{ spinning: tokenLoading }">mdi-refresh</v-icon>
                刷新
              </button>
            </div>

            <div v-if="tokenLoading" class="token-empty">
              <v-icon size="17" class="spinning">mdi-loading</v-icon>
              <span>正在加载 Token...</span>
            </div>
            <div v-else-if="!apiTokens.length" class="token-empty">
              <v-icon size="17">mdi-key-variant</v-icon>
              <span>还没有创建 API Token</span>
            </div>
            <div v-else class="token-list">
              <div v-for="token in apiTokens" :key="token.id" class="token-item">
                <div class="token-main">
                  <div class="token-topline">
                    <span class="token-name">{{ token.name }}</span>
                    <span class="ui-badge ui-badge--neutral">{{ token.owner || 'admin' }}</span>
                  </div>
                  <div class="token-meta">
                    <span>创建：{{ formatDate(token.createdAt) }}</span>
                    <span>过期：{{ formatExpiresAt(token.expiresAt) }}</span>
                    <span v-if="token.autoDelete">自动删除</span>
                  </div>
                  <div class="token-permissions">
                    <span v-for="perm in token.permissions" :key="perm" class="ui-badge ui-badge--accent">
                      {{ permissionLabel(perm) }}
                    </span>
                  </div>
                </div>

                <div class="token-side">
                  <code class="token-preview">{{ token.token }}</code>
                  <button
                    class="btn-icon btn-icon-sm btn-icon-ghost btn-icon-danger"
                    type="button"
                    title="删除 Token"
                    @click="requestDeleteToken(token)"
                    :disabled="tokenDeleting"
                  >
                    <v-icon size="14">mdi-delete</v-icon>
                  </button>
                </div>
              </div>
            </div>

            <div class="warning-box token-note">
              <v-icon size="16" color="warning" class="warning-box-icon">mdi-alert</v-icon>
              <div>
                <p><strong>安全提示</strong></p>
                <p>Token 只会在创建后完整显示一次，列表中仅展示掩码。</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 删除 Token 确认弹窗 -->
    <div v-if="pendingDeleteToken" class="dialog-overlay" @click="pendingDeleteToken = null">
      <div class="dialog dialog-sm" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">删除 API Token</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="pendingDeleteToken = null">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <p class="confirm-text">确定删除 Token "{{ pendingDeleteToken.name }}" 吗？删除后使用该 Token 的客户端将无法继续认证。</p>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="pendingDeleteToken = null">取消</button>
          <button type="button" class="btn-danger btn-sm" :disabled="tokenDeleting" @click="confirmDeleteToken">
            {{ tokenDeleting ? '删除中...' : '确定删除' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast.show" class="toast" :class="`toast-${toast.type}`">
      <v-icon size="16">{{ toast.icon }}</v-icon>
      <span>{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/utils/api'

const saving = ref(false)
const showPassword = ref(false)
const securitySettings = ref({
  username: '',
  password: ''
})

const tokenLoading = ref(false)
const creatingToken = ref(false)
const tokenDeleting = ref(false)
const pendingDeleteToken = ref(null)
const apiTokens = ref([])
const createdToken = ref(null)
const selectedPermissions = ref(['upload'])
const tokenForm = ref({
  name: '',
  owner: 'admin'
})

const permissionOptions = [
  { key: 'upload', label: '上传', description: '允许调用 /upload 上传文件' },
  { key: 'list', label: '查看', description: '允许读取文件列表' },
  { key: 'delete', label: '删除', description: '允许删除文件' },
  { key: 'manage', label: '管理', description: '允许访问管理接口' }
]

const toast = ref({ show: false, message: '', type: 'success', icon: 'mdi-check' })

// 密码强度计算
const passwordStrength = computed(() => {
  const pwd = securitySettings.value.password
  if (!pwd) return { percent: 0, class: '', text: '' }
  
  let score = 0
  if (pwd.length >= 8) score += 25
  if (pwd.length >= 12) score += 15
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score += 20
  if (/\d/.test(pwd)) score += 20
  if (/[^a-zA-Z0-9]/.test(pwd)) score += 20
  
  if (score < 30) return { percent: score, class: 'strength-weak', text: '弱' }
  if (score < 60) return { percent: score, class: 'strength-medium', text: '中等' }
  if (score < 80) return { percent: score, class: 'strength-good', text: '良好' }
  return { percent: score, class: 'strength-strong', text: '强' }
})

onMounted(() => {
  fetchSecurity()
  fetchTokens()
})

async function fetchSecurity() {
  try {
    const data = await api.get('/api/manage/sysConfig/security')
    securitySettings.value = {
      username: data.auth?.admin?.adminUsername || '',
      password: ''
    }
  } catch (err) {
    console.error('Failed to fetch security config:', err)
  }
}

async function saveSecurity() {
  saving.value = true
  try {
    await api.post('/api/manage/sysConfig/security', {
      auth: {
        admin: {
          adminUsername: securitySettings.value.username,
          adminPassword: securitySettings.value.password
        }
      }
    })
    showToast('保存成功', 'success')
    // 清空密码字段
    securitySettings.value.password = ''
  } catch (err) {
    showToast('保存失败', 'error')
  } finally {
    saving.value = false
  }
}

async function fetchTokens() {
  tokenLoading.value = true
  try {
    const data = await api.get('/api/manage/apiTokens')
    apiTokens.value = (data.tokens || [])
      .map(normalizeToken)
      .sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt))
  } catch (err) {
    console.error('Failed to fetch API tokens:', err)
    showToast('读取 Token 失败', 'error')
  } finally {
    tokenLoading.value = false
  }
}

async function createToken() {
  const name = tokenForm.value.name.trim()
  const owner = tokenForm.value.owner.trim() || 'admin'
  const permissions = [...selectedPermissions.value]

  if (!name) {
    showToast('请输入 Token 名称', 'error')
    return
  }

  if (permissions.length === 0) {
    showToast('至少选择一个权限', 'error')
    return
  }

  creatingToken.value = true
  try {
    const token = await api.post('/api/manage/apiTokens', {
      name,
      owner,
      permissions,
      expiresAt: null,
      autoDelete: false
    })
    createdToken.value = token
    resetTokenForm()
    await fetchTokens()
    showToast('Token 创建成功', 'success')
  } catch (err) {
    console.error('Failed to create API token:', err)
    showToast(err.message || '创建 Token 失败', 'error')
  } finally {
    creatingToken.value = false
  }
}

function requestDeleteToken(token) {
  pendingDeleteToken.value = token
}

async function confirmDeleteToken() {
  const token = pendingDeleteToken.value
  if (!token) return

  tokenDeleting.value = true
  try {
    await api.del(`/api/manage/apiTokens?id=${encodeURIComponent(token.id)}`)
    if (createdToken.value?.id === token.id) {
      createdToken.value = null
    }
    pendingDeleteToken.value = null
    await fetchTokens()
    showToast('Token 已删除', 'success')
  } catch (err) {
    console.error('Failed to delete API token:', err)
    showToast(err.message || '删除 Token 失败', 'error')
  } finally {
    tokenDeleting.value = false
  }
}

async function copyCreatedToken() {
  if (!createdToken.value?.token) return

  try {
    await navigator.clipboard.writeText(createdToken.value.token)
    showToast('Token 已复制', 'success')
  } catch (err) {
    console.error('Failed to copy API token:', err)
    showToast('复制失败，请手动选择 Token', 'error')
  }
}

function resetTokenForm() {
  tokenForm.value = {
    name: '',
    owner: 'admin'
  }
  selectedPermissions.value = ['upload']
}

function normalizeToken(token) {
  return {
    ...token,
    permissions: Array.isArray(token.permissions) ? token.permissions : []
  }
}

function permissionLabel(permission) {
  return permissionOptions.find(item => item.key === permission)?.label || permission
}

function formatPermissions(permissions) {
  return (permissions || []).map(permissionLabel).join('、') || '无'
}

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: false
  }).format(date)
}

function formatExpiresAt(value) {
  return value ? formatDate(value) : '永不过期'
}

function getTime(value) {
  const time = new Date(value).getTime()
  return Number.isFinite(time) ? time : 0
}

function showToast(message, type = 'success') {
  const icons = {
    success: 'mdi-check-circle',
    error: 'mdi-alert-circle'
  }
  toast.value = { show: true, message, type, icon: icons[type] || 'mdi-information' }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}
</script>

<style scoped>
.settings-layout {
  display: grid;
  grid-template-columns: minmax(310px, 380px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.settings-side {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.settings-main,
.token-card {
  min-width: 0;
}

.settings-card {
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 18px;
  border-bottom: 1px solid var(--border);
}

.card-header-icon {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  flex-shrink: 0;
}

.card-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-body {
  padding: 18px;
}

.password-input {
  position: relative;
}

.password-input .form-input {
  padding-right: 38px;
}

.password-toggle {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  border-radius: var(--radius-xs);
  color: var(--text-tertiary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition-fast), background var(--transition-fast);
}

.password-toggle:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

/* 密码强度 */
.password-strength {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.strength-bar {
  flex: 1;
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: 999px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 999px;
  transition: width var(--transition-normal), background var(--transition-normal);
}

.strength-fill.strength-weak { background: var(--error); }
.strength-fill.strength-medium { background: var(--warning); }
.strength-fill.strength-good { background: var(--info); }
.strength-fill.strength-strong { background: var(--success); }

.strength-text {
  font-size: 11.5px;
  font-weight: 600;
  min-width: 28px;
  text-align: right;
}

.strength-text.strength-weak { color: var(--error); }
.strength-text.strength-medium { color: var(--warning); }
.strength-text.strength-good { color: var(--info); }
.strength-text.strength-strong { color: var(--success); }

/* 信息列表 */
.info-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}

.info-item {
  display: flex;
  gap: 12px;
}

.info-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.info-icon-primary,
.info-icon-info {
  background: var(--accent-light);
  color: var(--accent);
}

.info-icon-warning {
  background: var(--warning-light);
  color: var(--warning);
}

.info-icon-success {
  background: var(--success-light);
  color: var(--success);
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 2px;
}

.info-desc {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

.inline-code {
  padding: 1px 5px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 11.5px;
  color: var(--text-primary);
}

/* 警告框 */
.warning-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  background: var(--warning-light);
  border: 1px solid var(--warning-border);
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.55;
}

.warning-box-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.warning-box p {
  margin: 0;
}

.warning-box p + p {
  margin-top: 3px;
}

.warning-box strong {
  color: var(--text-primary);
}

/* API Token */
.token-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.token-form .form-group {
  margin-bottom: 0;
}

.token-permissions-group {
  grid-column: 1 / -1;
}

.token-form .btn-primary {
  justify-self: start;
}

.permission-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.permission-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 12px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}

.permission-item:hover {
  border-color: var(--border-hover);
}

.permission-item.is-checked {
  background: var(--accent-light);
  border-color: var(--accent-border);
}

.permission-item input {
  margin-top: 2px;
  width: 15px;
  height: 15px;
  accent-color: var(--accent);
  flex-shrink: 0;
}

.permission-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.permission-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.permission-desc {
  font-size: 12px;
  line-height: 1.4;
  color: var(--text-secondary);
}

.token-result-box {
  padding: 14px 16px;
  margin-bottom: 18px;
  background: var(--accent-light);
  border: 1px solid var(--accent-border);
  border-radius: var(--radius-md);
}

.token-result-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 10px;
}

.token-result-title {
  margin: 0 0 2px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.token-result-desc {
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
}

.token-secret-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.secret-copy-btn {
  height: 34px;
}

.secret-input {
  flex: 1;
  min-width: 0;
  height: 34px;
  background: var(--bg-secondary);
  font-family: var(--font-mono);
  font-size: 12px;
}

.token-result-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}

.token-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 20px 0 12px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.token-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.token-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px 16px;
  background: var(--bg-primary);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  color: var(--text-tertiary);
  font-size: 13px;
}

.token-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.token-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 14px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  transition: border-color var(--transition-fast);
}

.token-item:hover {
  border-color: var(--border-hover);
}

.token-main {
  flex: 1;
  min-width: 0;
}

.token-topline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 5px;
}

.token-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.token-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  color: var(--text-tertiary);
  font-size: 12px;
  margin-bottom: 8px;
  font-variant-numeric: tabular-nums;
}

.token-permissions {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.token-side {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.token-preview {
  max-width: 152px;
  padding: 3px 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-secondary);
  font-size: 11.5px;
}

.token-note {
  margin-top: 16px;
}

@media (max-width: 1100px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }

  .settings-side,
  .settings-main {
    display: contents;
  }

  .admin-card {
    order: 1;
  }

  .token-card {
    order: 2;
  }

  .info-card {
    order: 3;
  }
}

@media (max-width: 768px) {
  .token-form,
  .permission-grid {
    grid-template-columns: 1fr;
  }

  .token-permissions-group {
    grid-column: auto;
  }

  .token-secret-row,
  .token-item,
  .token-side {
    flex-direction: column;
    align-items: stretch;
  }

  .token-preview {
    max-width: none;
  }
}
</style>
