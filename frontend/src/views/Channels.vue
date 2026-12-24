<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">渠道配置</h1>
        <p class="page-subtitle">管理与配置文件上传的目标存储渠道</p>
      </div>
    </div>

    <div class="channels-grid">
      <div v-for="type in channelTypes" :key="type.id" class="channel-card ui-card">
        <div class="channel-header">
          <div class="channel-icon" :style="{ background: type.color + '18', color: type.color, borderColor: type.color + '30' }">
            <v-icon size="19">{{ type.icon }}</v-icon>
          </div>
          <div class="channel-info">
            <h3 class="channel-name">{{ type.name }}</h3>
            <p class="channel-desc">{{ type.description }}</p>
          </div>
          <span
            v-if="type.id === 'cfr2'"
            class="ui-badge"
            :class="hasR2Binding ? 'ui-badge--success' : 'ui-badge--warning'"
          >
            {{ hasR2Binding ? '已绑定' : '未绑定' }}
          </span>
          <span
            v-else
            class="ui-badge"
            :class="getChannelsByType(type.id).length > 0 ? 'ui-badge--accent' : 'ui-badge--neutral'"
          >
            {{ getChannelsByType(type.id).length }} 个
          </span>
        </div>

        <div class="channel-body">
          <!-- R2 特殊提示 -->
          <div v-if="type.id === 'cfr2'" class="r2-info">
            <div v-if="!hasR2Binding" class="r2-guide">
              <div class="r2-guide-head">
                <v-icon size="18" color="warning">mdi-alert-circle-outline</v-icon>
                <p class="r2-guide-title">请在 Cloudflare Dashboard 中绑定 R2</p>
              </div>
              <div class="r2-steps">
                <div class="r2-step">
                  <span class="step-num">1</span>
                  <span>进入 Cloudflare Dashboard</span>
                </div>
                <div class="r2-step">
                  <span class="step-num">2</span>
                  <span>选择 Pages 项目</span>
                </div>
                <div class="r2-step">
                  <span class="step-num">3</span>
                  <span>设置 → 函数 → R2 存储桶</span>
                </div>
                <div class="r2-step">
                  <span class="step-num">4</span>
                  <span>添加绑定：<code class="inline-code">img_r2</code></span>
                </div>
              </div>
            </div>
            <div v-else class="r2-bound">
              <div class="r2-bound-icon">
                <v-icon size="24">mdi-check-circle-outline</v-icon>
              </div>
              <p class="r2-bound-text">R2 存储桶已成功绑定</p>
              <p class="r2-bound-sub">绑定变量：<code class="inline-code">img_r2</code></p>
            </div>
          </div>

          <!-- 其他渠道 -->
          <div v-else-if="getChannelsByType(type.id).length === 0" class="channel-empty">
            <v-icon size="26" class="channel-empty-icon">mdi-cloud-off-outline</v-icon>
            <p>暂未配置该渠道</p>
          </div>

          <div v-else class="channel-list">
            <div v-for="ch in getChannelsByType(type.id)" :key="ch.name" class="channel-item">
              <div class="channel-item-status" :class="{ active: ch.enabled }" :title="ch.enabled ? '已启用' : '已停用'"></div>
              <span class="channel-item-name">{{ ch.name }}</span>
              <div class="channel-item-actions">
                <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="编辑" @click="editChannel(type.id, ch)">
                  <v-icon size="14">mdi-pencil</v-icon>
                </button>
                <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost btn-icon-danger" title="删除" @click="deleteChannel(type.id, ch)">
                  <v-icon size="14">mdi-delete</v-icon>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="type.id !== 'cfr2'" class="channel-footer">
          <button type="button" class="btn-secondary btn-sm" @click="addChannel(type.id)">
            <v-icon size="14">mdi-plus</v-icon>
            添加渠道
          </button>
        </div>
      </div>
    </div>

    <!-- 渠道配置弹窗 -->
    <div v-if="showChannelDialog" class="dialog-overlay" @click="showChannelDialog = false">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">{{ editingChannel ? '编辑' : '添加' }} {{ getChannelTypeName(editingChannelType) }}</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showChannelDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <div class="form-group">
            <label class="form-label">渠道名称</label>
            <input v-model="channelForm.name" type="text" class="form-input" placeholder="输入渠道名称" />
          </div>

          <!-- Telegram -->
          <template v-if="editingChannelType === 'telegram'">
            <div class="form-group">
              <label class="form-label">Bot Token</label>
              <input v-model="channelForm.botToken" type="text" class="form-input" placeholder="从 @BotFather 获取" />
            </div>
            <div class="form-group">
              <label class="form-label">Chat ID</label>
              <input v-model="channelForm.chatId" type="text" class="form-input" placeholder="频道或群组 ID" />
            </div>
            <div class="form-group">
              <label class="form-label">代理 URL（可选）</label>
              <input v-model="channelForm.proxyUrl" type="text" class="form-input" placeholder="代理地址" />
            </div>
          </template>

          <!-- S3 -->
          <template v-if="editingChannelType === 's3'">
            <div class="form-group">
              <label class="form-label">端点</label>
              <input v-model="channelForm.endpoint" type="text" class="form-input" placeholder="S3 端点地址" />
            </div>
            <div class="form-group">
              <label class="form-label">Access Key ID</label>
              <input v-model="channelForm.accessKeyId" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">Secret Access Key</label>
              <input v-model="channelForm.secretAccessKey" type="password" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">存储桶名称</label>
              <input v-model="channelForm.bucketName" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">区域</label>
              <input v-model="channelForm.region" type="text" class="form-input" placeholder="auto" />
            </div>
          </template>

          <!-- Discord -->
          <template v-if="editingChannelType === 'discord'">
            <div class="form-group">
              <label class="form-label">Bot Token</label>
              <input v-model="channelForm.botToken" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">频道 ID</label>
              <input v-model="channelForm.channelId" type="text" class="form-input" />
            </div>
          </template>

          <!-- HuggingFace -->
          <template v-if="editingChannelType === 'huggingface'">
            <div class="form-group">
              <label class="form-label">API Token</label>
              <input v-model="channelForm.token" type="password" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">仓库</label>
              <input v-model="channelForm.repo" type="text" class="form-input" placeholder="username/repo" />
            </div>
          </template>

          <!-- WebDAV -->
          <template v-if="editingChannelType === 'webdav'">
            <div class="form-group">
              <label class="form-label">WebDAV URL</label>
              <input v-model="channelForm.baseUrl" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">用户名</label>
              <input v-model="channelForm.username" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">密码</label>
              <input v-model="channelForm.password" type="password" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">公共 URL（可选）</label>
              <input v-model="channelForm.publicUrl" type="text" class="form-input" />
            </div>
          </template>

          <div class="form-group mb-0">
            <label class="form-checkbox">
              <input type="checkbox" v-model="channelForm.enabled" />
              <span>启用此渠道</span>
            </label>
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="showChannelDialog = false">取消</button>
          <button type="button" class="btn-primary btn-sm" @click="saveChannel" :disabled="savingChannel">
            {{ savingChannel ? '保存中...' : (editingChannel ? '保存' : '添加') }}
          </button>
        </div>
      </div>
    </div>

    <!-- 确认弹窗 -->
    <div v-if="showConfirm" class="dialog-overlay" @click="showConfirm = false">
      <div class="dialog dialog-sm" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">删除渠道</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showConfirm = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <p class="confirm-text">确定要删除 "{{ deleteTarget?.name }}" 吗？删除后将无法继续上传到该渠道。</p>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="showConfirm = false">取消</button>
          <button type="button" class="btn-danger btn-sm" @click="doDeleteChannel">确定</button>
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

const uploadConfig = ref({
  telegram: { channels: [] },
  cfr2: { channels: [] },
  s3: { channels: [] },
  discord: { channels: [] },
  huggingface: { channels: [] },
  webdav: { channels: [] }
})

const showChannelDialog = ref(false)
const editingChannel = ref(null)
const editingChannelType = ref('')
const savingChannel = ref(false)
const channelForm = ref({
  name: '',
  enabled: true,
  botToken: '',
  chatId: '',
  proxyUrl: '',
  publicUrl: '',
  endpoint: '',
  accessKeyId: '',
  secretAccessKey: '',
  bucketName: '',
  region: 'auto',
  channelId: '',
  token: '',
  repo: '',
  baseUrl: '',
  username: '',
  password: ''
})

const showConfirm = ref(false)
const deleteTarget = ref(null)
const deleteType = ref('')

const toast = ref({ show: false, message: '', type: 'success', icon: 'mdi-check' })

const channelTypes = [
  { id: 'telegram', name: 'Telegram', icon: 'mdi-send-variant', color: '#0088cc', description: '上传到 Telegram 频道' },
  { id: 'cfr2', name: 'Cloudflare R2', icon: 'mdi-cloud', color: '#F38020', description: 'Cloudflare R2 存储' },
  { id: 's3', name: 'S3 兼容', icon: 'mdi-aws', color: '#FF9900', description: 'AWS S3 或兼容服务' },
  { id: 'discord', name: 'Discord', icon: 'mdi-forum', color: '#5865F2', description: '上传到 Discord 频道' },
  { id: 'huggingface', name: 'HuggingFace', icon: 'mdi-face-man', color: '#E5A000', description: 'HuggingFace 仓库' },
  { id: 'webdav', name: 'WebDAV', icon: 'mdi-folder-network', color: '#4CAF50', description: 'WebDAV 服务' }
]

const hasR2Binding = computed(() => {
  const r2Channels = uploadConfig.value.cfr2?.channels || []
  return r2Channels.some(ch => ch.savePath === 'environment variable' || ch.name === 'R2_env')
})

onMounted(() => {
  fetchUploadConfig()
})

async function fetchUploadConfig() {
  try {
    const data = await api.get('/api/manage/sysConfig/upload')
    uploadConfig.value = data
  } catch (err) {
    console.error('Failed to fetch upload config:', err)
  }
}

function getChannelsByType(type) {
  return uploadConfig.value[type]?.channels || []
}

function getChannelTypeName(type) {
  const found = channelTypes.find(t => t.id === type)
  return found?.name || type
}

function addChannel(type) {
  editingChannel.value = null
  editingChannelType.value = type
  resetChannelForm()
  showChannelDialog.value = true
}

function editChannel(type, channel) {
  editingChannel.value = channel
  editingChannelType.value = type
  channelForm.value = { ...channel }
  showChannelDialog.value = true
}

function resetChannelForm() {
  channelForm.value = {
    name: '',
    enabled: true,
    botToken: '',
    chatId: '',
    proxyUrl: '',
    publicUrl: '',
    endpoint: '',
    accessKeyId: '',
    secretAccessKey: '',
    bucketName: '',
    region: 'auto',
    channelId: '',
    token: '',
    repo: '',
    baseUrl: '',
    username: '',
    password: ''
  }
}

async function saveChannel() {
  if (!channelForm.value.name) {
    showToast('请输入渠道名称', 'error')
    return
  }

  savingChannel.value = true
  try {
    const type = editingChannelType.value
    const channels = uploadConfig.value[type]?.channels || []
    
    if (editingChannel.value) {
      const index = channels.findIndex(c => c.name === editingChannel.value.name)
      if (index >= 0) {
        channels[index] = { ...channelForm.value }
      }
    } else {
      channels.push({ ...channelForm.value })
    }
    
    uploadConfig.value[type].channels = channels
    await api.post('/api/manage/sysConfig/upload', uploadConfig.value)
    
    showChannelDialog.value = false
    showToast(editingChannel.value ? '保存成功' : '添加成功', 'success')
  } catch (err) {
    showToast('保存失败', 'error')
  } finally {
    savingChannel.value = false
  }
}

function deleteChannel(type, channel) {
  deleteTarget.value = channel
  deleteType.value = type
  showConfirm.value = true
}

async function doDeleteChannel() {
  showConfirm.value = false
  try {
    const channels = uploadConfig.value[deleteType.value]?.channels || []
    const index = channels.findIndex(c => c.name === deleteTarget.value.name)
    if (index >= 0) {
      channels.splice(index, 1)
      await api.post('/api/manage/sysConfig/upload', uploadConfig.value)
      showToast('删除成功', 'success')
    }
  } catch (err) {
    showToast('删除失败', 'error')
  }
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
.channels-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 16px;
}

.channel-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.channel-card:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-sm);
}

.channel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 1px solid var(--border);
}

.channel-icon {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid transparent;
  flex-shrink: 0;
}

.channel-info {
  flex: 1;
  min-width: 0;
}

.channel-name {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.channel-desc {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 2px 0 0;
}

.channel-body {
  padding: 16px 18px;
  flex: 1;
  min-height: 132px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* R2 信息 */
.r2-info {
  width: 100%;
}

.r2-guide-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.r2-guide-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;
}

.r2-steps {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.r2-step {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
  font-size: 12.5px;
  color: var(--text-secondary);
}

.step-num {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  color: var(--accent);
  border-radius: 50%;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
}

.inline-code {
  padding: 1px 6px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 12px;
  color: var(--text-primary);
}

.r2-bound {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  padding: 12px 0;
}

.r2-bound-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--success-light);
  color: var(--success);
  margin-bottom: 4px;
}

.r2-bound-text {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.r2-bound-sub {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 0;
}

/* 渠道列表 */
.channel-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--text-tertiary);
  font-size: 13px;
  padding: 16px 0;
}

.channel-empty p {
  margin: 0;
}

.channel-empty-icon {
  opacity: 0.6;
}

.channel-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-self: stretch;
  margin-bottom: auto;
}

.channel-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  transition: border-color var(--transition-fast);
}

.channel-item:hover {
  border-color: var(--border-hover);
}

.channel-item-status {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--text-tertiary);
  flex-shrink: 0;
}

.channel-item-status.active {
  background: var(--success);
  box-shadow: 0 0 0 3px var(--success-light);
}

.channel-item-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.channel-item-actions {
  display: flex;
  gap: 2px;
  opacity: 0.7;
  transition: opacity var(--transition-fast);
}

.channel-item:hover .channel-item-actions {
  opacity: 1;
}

.channel-footer {
  padding: 12px 18px;
  border-top: 1px solid var(--border);
  background: var(--bg-primary);
  display: flex;
  justify-content: flex-end;
}

.form-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13.5px;
  color: var(--text-primary);
}

.form-checkbox input {
  width: 15px;
  height: 15px;
  accent-color: var(--accent);
}

@media (max-width: 768px) {
  .channels-grid {
    grid-template-columns: 1fr;
  }
}
</style>
