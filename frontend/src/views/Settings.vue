<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">安全设置</h1>
        <p class="page-subtitle">管理后台登录凭据与外部 API Token 访问权限</p>
      </div>
    </div>

    <div class="settings-sections">
      <!-- 分节 1：管理员账号 -->
      <section class="settings-band">
        <div class="band-meta">
          <div class="band-title-row">
            <v-icon size="17" class="band-icon">mdi-shield-account</v-icon>
            <h2 class="band-title">管理员账号</h2>
          </div>
          <p class="band-desc">用于登录 PicBase 管理后台。登录会话通过 Cookie 保持，默认有效期 14 天。</p>
          <div class="band-note">
            <v-icon size="14" color="warning">mdi-alert</v-icon>
            <span>忘记密码时，可在 Cloudflare KV/D1 删除 <code class="inline-code">manage@sysConfig@security</code> 重置。</span>
          </div>
        </div>

        <div class="band-content">
          <div class="band-card ui-card">
            <div class="band-card-body">
              <div class="form-grid-2">
                <div class="form-group mb-0">
                  <label class="form-label">用户名</label>
                  <input
                    v-model="securitySettings.username"
                    type="text"
                    class="form-input"
                    placeholder="留空表示无用户名"
                  />
                </div>
                <div class="form-group mb-0">
                  <label class="form-label">新密码</label>
                  <div class="password-input">
                    <input
                      v-model="securitySettings.password"
                      :type="showPassword ? 'text' : 'password'"
                      class="form-input"
                      placeholder="留空表示保持原密码不变"
                    />
                    <button
                      type="button"
                      class="password-toggle"
                      @click="showPassword = !showPassword"
                    >
                      <v-icon size="16">{{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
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
              </div>
            </div>

            <div class="band-card-footer">
              <span class="footer-hint">建议使用包含字母与数字的 12 位以上密码</span>
              <button type="button" class="btn-primary btn-sm" @click="saveSecurity" :disabled="saving">
                <v-icon v-if="saving" size="14" class="spinning">mdi-loading</v-icon>
                <v-icon v-else size="14">mdi-content-save</v-icon>
                <span>{{ saving ? '保存中...' : '保存更改' }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 分节 2：创建 API Token -->
      <section class="settings-band">
        <div class="band-meta">
          <div class="band-title-row">
            <v-icon size="17" class="band-icon">mdi-key-variant</v-icon>
            <h2 class="band-title">签发 API Token</h2>
          </div>
          <p class="band-desc">外部脚本、PicGo 或 CI 工具可通过 <code class="inline-code">Authorization: Bearer</code> 请求头直接调用接口。</p>
          <div class="band-note">
            <v-icon size="14" color="warning">mdi-alert</v-icon>
            <span>明文 Token 仅在签发后显示一次，请立即复制并妥善保管。</span>
          </div>
        </div>

        <div class="band-content">
          <div class="band-card ui-card">
            <div class="band-card-body">
              <div class="form-grid-2 token-inputs">
                <div class="form-group mb-0">
                  <label class="form-label">Token 名称</label>
                  <input
                    v-model="tokenForm.name"
                    type="text"
                    class="form-input"
                    placeholder="例如 upload-client"
                  />
                </div>
                <div class="form-group mb-0">
                  <label class="form-label">Owner</label>
                  <input
                    v-model="tokenForm.owner"
                    type="text"
                    class="form-input"
                    placeholder="例如 admin"
                  />
                </div>
              </div>

              <div class="form-group mb-0">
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

              <!-- 新创建 Token 一次性展示 -->
              <div v-if="createdToken" class="token-result-box">
                <div class="token-result-head">
                  <div>
                    <p class="token-result-title">Token 已创建，请立即保存</p>
                    <p class="token-result-desc">关闭后将无法再次查看完整明文。</p>
                  </div>
                  <button class="btn-ghost btn-sm" type="button" @click="createdToken = null">
                    关闭
                  </button>
                </div>

                <div class="token-secret-row">
                  <input class="form-input secret-input" :value="createdToken.token" readonly />
                  <button class="btn-secondary btn-sm secret-copy-btn" type="button" @click="copyCreatedToken">
                    复制 Token
                  </button>
                </div>

                <div class="token-result-meta">
                  <span>名称：{{ createdToken.name }}</span>
                  <span>权限：{{ formatPermissions(createdToken.permissions) }}</span>
                </div>
              </div>
            </div>

            <div class="band-card-footer">
              <span class="footer-hint">已选权限：{{ formatPermissions(selectedPermissions) }}</span>
              <button class="btn-primary btn-sm" type="button" @click="createToken" :disabled="creatingToken">
                <v-icon v-if="creatingToken" size="14" class="spinning">mdi-loading</v-icon>
                <v-icon v-else size="14">mdi-plus</v-icon>
                <span>{{ creatingToken ? '创建中...' : '创建 Token' }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 分节 3：已有 Token -->
      <section class="settings-band">
        <div class="band-meta">
          <div class="band-title-row">
            <v-icon size="17" class="band-icon">mdi-account-key</v-icon>
            <h2 class="band-title">已有 Token</h2>
            <span class="ui-badge ui-badge--neutral">{{ apiTokens.length }}</span>
          </div>
          <p class="band-desc">查看当前生效的 API 凭据，列表中仅展示掩码，可随时撤销不再使用的 Token。</p>
          <button class="btn-secondary btn-sm band-action-btn" type="button" @click="fetchTokens" :disabled="tokenLoading">
            <v-icon size="14" :class="{ spinning: tokenLoading }">mdi-refresh</v-icon>
            <span>刷新列表</span>
          </button>
        </div>

        <div class="band-content">
          <div class="band-card ui-card">
            <div v-if="tokenLoading" class="token-empty">
              <v-icon size="16" class="spinning">mdi-loading</v-icon>
              <span>正在加载 Token 列表...</span>
            </div>
            <div v-else-if="!apiTokens.length" class="token-empty">
              <v-icon size="18">mdi-key-variant</v-icon>
              <span>还没有创建 API Token</span>
            </div>
            <div v-else class="token-list">
              <div v-for="token in apiTokens" :key="token.id" class="token-item">
                <div class="token-main">
                  <div class="token-topline">
                    <span class="token-name">{{ token.name }}</span>
                    <span class="ui-badge ui-badge--neutral">{{ token.owner || 'admin' }}</span>
                    <span v-for="perm in token.permissions" :key="perm" class="ui-badge ui-badge--accent">
                      {{ permissionLabel(perm) }}
                    </span>
                  </div>
                  <div class="token-meta">
                    <span>创建于 {{ formatDate(token.createdAt) }}</span>
                    <span>·</span>
                    <span>过期：{{ formatExpiresAt(token.expiresAt) }}</span>
                    <span v-if="token.autoDelete">· 自动删除</span>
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
                    <v-icon size="15">mdi-delete</v-icon>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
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
.settings-sections {
  display: flex;
  flex-direction: column;
}

.settings-band {
  display: grid;
  grid-template-columns: minmax(240px, 296px) minmax(0, 1fr);
  gap: 28px;
  padding: 26px 0;
  border-top: 1px solid var(--border);
  align-items: start;
}

.settings-band:first-child {
  padding-top: 4px;
  border-top: none;
}

.band-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.band-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.band-icon {
  color: var(--accent);
}

.band-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.band-desc {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0;
}

.band-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 4px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--warning-light);
  border: 1px solid var(--warning-border);
  font-size: 12px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.band-note .v-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.band-action-btn {
  align-self: flex-start;
  margin-top: 4px;
}

.band-content {
  min-width: 0;
}

.band-card {
  overflow: hidden;
}

.band-card-body {
  padding: 20px;
}

.band-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  background: var(--bg-primary);
  border-top: 1px solid var(--border);
}

.footer-hint {
  font-size: 12px;
  color: var(--text-tertiary);
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.token-inputs {
  margin-bottom: 18px;
}

/* 密码输入与强度 */
.password-input {
  position: relative;
}

.password-input .form-input {
  padding-right: 36px;
}

.password-toggle {
  position: absolute;
  right: 5px;
  top: 50%;
  transform: translateY(-50%);
  width: 26px;
  height: 26px;
  background: transparent;
  border: none;
  border-radius: var(--radius-xs);
  color: var(--text-tertiary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.password-toggle:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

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

/* 权限选择卡片 */
.permission-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.permission-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 12px;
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

/* 新建 Token 展示盒 */
.token-result-box {
  padding: 14px 16px;
  margin-top: 18px;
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

.secret-input {
  flex: 1;
  min-width: 0;
  height: 34px;
  background: var(--bg-secondary);
  font-family: var(--font-mono);
  font-size: 12px;
}

.secret-copy-btn {
  height: 34px;
}

.token-result-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}

/* Token 列表 */
.token-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 36px 20px;
  color: var(--text-tertiary);
  font-size: 13px;
}

.token-list {
  display: flex;
  flex-direction: column;
}

.token-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  transition: background var(--transition-fast);
}

.token-item:last-child {
  border-bottom: none;
}

.token-item:hover {
  background: var(--bg-hover);
}

.token-main {
  flex: 1;
  min-width: 0;
}

.token-topline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 5px;
}

.token-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin-right: 2px;
}

.token-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  color: var(--text-tertiary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.token-side {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.token-preview {
  max-width: 158px;
  padding: 4px 8px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-secondary);
  font-size: 11.5px;
}

@media (max-width: 960px) {
  .settings-band {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}

@media (max-width: 680px) {
  .form-grid-2,
  .permission-grid {
    grid-template-columns: 1fr;
  }

  .band-card-footer {
    flex-direction: column;
    align-items: stretch;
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
