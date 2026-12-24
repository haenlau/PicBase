<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">渠道配置</h1>
        <p class="page-subtitle">配置默认云端存储与第三方图床分发渠道</p>
      </div>
      <router-link to="/help" class="btn-secondary btn-sm">
        <v-icon size="14">mdi-help-circle-outline</v-icon>
        <span>查看绑定文档</span>
      </router-link>
    </div>

    <!-- 核心存储：Cloudflare R2 全宽特性卡片 -->
    <section class="r2-hero ui-card">
      <div class="r2-hero-left">
        <div class="r2-brand-row">
          <div class="channel-icon r2-icon">
            <v-icon size="20">mdi-cloud</v-icon>
          </div>
          <div>
            <div class="r2-title-row">
              <h2 class="r2-title">Cloudflare R2</h2>
              <span class="ui-badge ui-badge--accent">原生主存储</span>
              <span class="ui-badge" :class="hasR2Binding ? 'ui-badge--success' : 'ui-badge--warning'">
                {{ hasR2Binding ? '已绑定' : '待绑定' }}
              </span>
            </div>
            <p class="r2-desc">零出口流量费的对象存储，直接通过 Pages 函数绑定即可高速托管图片。</p>
          </div>
        </div>
      </div>

      <div class="r2-hero-right">
        <div v-if="hasR2Binding" class="r2-connected-box">
          <div class="r2-connected-icon">
            <v-icon size="20">mdi-check-circle-outline</v-icon>
          </div>
          <div class="r2-connected-copy">
            <p class="r2-connected-title">R2 存储桶已就绪</p>
            <p class="r2-connected-sub">环境变量绑定：<code class="inline-code">img_r2</code></p>
          </div>
        </div>

        <div v-else class="r2-steps-strip">
          <div class="r2-step-chip">
            <span class="step-num">1</span>
            <span>进入 Cloudflare Dashboard</span>
          </div>
          <div class="r2-step-chip">
            <span class="step-num">2</span>
            <span>打开 Pages 项目</span>
          </div>
          <div class="r2-step-chip">
            <span class="step-num">3</span>
            <span>设置 → 函数 → R2 存储桶</span>
          </div>
          <div class="r2-step-chip">
            <span class="step-num">4</span>
            <span>绑定变量 <code class="inline-code">img_r2</code></span>
          </div>
        </div>
      </div>
    </section>

    <!-- 扩展渠道区 -->
    <section class="external-section">
      <div class="section-bar">
        <div>
          <h2 class="section-heading">扩展存储渠道</h2>
          <p class="section-sub">支持按需接入多个外部图床与对象存储，上传时自由切换</p>
        </div>
      </div>

      <div class="channels-grid">
        <div v-for="type in externalChannelTypes" :key="type.id" class="channel-card ui-card">
          <div class="channel-header">
            <div class="channel-icon" :style="{ background: type.color + '18', color: type.color, borderColor: type.color + '30' }">
              <v-icon size="18">{{ type.icon }}</v-icon>
            </div>
            <div class="channel-info">
              <h3 class="channel-name">{{ type.name }}</h3>
              <p class="channel-desc">{{ type.description }}</p>
            </div>
            <span
              class="ui-badge"
              :class="getChannelsByType(type.id).length > 0 ? 'ui-badge--accent' : 'ui-badge--neutral'"
            >
              {{ getChannelsByType(type.id).length }} 个
            </span>
          </div>

          <div class="channel-body">
            <div v-if="getChannelsByType(type.id).length === 0" class="channel-empty">
              <v-icon size="22" class="channel-empty-icon">mdi-cloud-off-outline</v-icon>
              <span>暂未添加渠道实例</span>
            </div>

            <div v-else class="channel-list">
              <div v-for="ch in getChannelsByType(type.id)" :key="ch.name" class="channel-item">
                <span class="channel-item-status" :class="{ active: ch.enabled }" :title="ch.enabled ? '已启用' : '已停用'"></span>
                <span class="channel-item-name" :title="ch.name">{{ ch.name }}</span>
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

          <div class="channel-footer">
            <button type="button" class="add-channel-btn" @click="addChannel(type.id)">
              <v-icon size="15">mdi-plus</v-icon>
              <span>添加 {{ type.name }} 渠道</span>
            </button>
          </div>
        </div>
      </div>
    </section>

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

const externalChannelTypes = computed(() => channelTypes.filter(type => type.id !== 'cfr2'))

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
/* Cloudflare R2 顶部全宽特性卡 */
.r2-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.15fr);
  gap: 20px;
  align-items: center;
  padding: 20px 22px;
  margin-bottom: 28px;
  background:
    radial-gradient(420px 180px at 0% 0%, rgba(243, 128, 32, 0.08), transparent 70%),
    var(--bg-secondary);
}

.r2-brand-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.r2-icon {
  width: 42px;
  height: 42px;
  background: rgba(243, 128, 32, 0.14);
  color: var(--cloudflare-orange);
  border-color: rgba(243, 128, 32, 0.28);
}

.r2-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.r2-title {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
  color: var(--text-primary);
  margin: 0;
}

.r2-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.55;
}

.r2-connected-box {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: var(--success-light);
  border: 1px solid var(--success-border);
  border-radius: var(--radius-md);
}

.r2-connected-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  color: var(--success);
  flex-shrink: 0;
}

.r2-connected-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 2px;
}

.r2-connected-sub {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 0;
}

.r2-steps-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.r2-step-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  color: var(--text-secondary);
}

.step-num {
  width: 19px;
  height: 19px;
  display: inline-flex;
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

/* 扩展渠道区 */
.section-bar {
  margin-bottom: 14px;
}

.section-heading {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 2px;
}

.section-sub {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 0;
}

.channels-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.channel-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.channel-card:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-md);
}

.channel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 16px;
  border-bottom: 1px solid var(--border);
}

.channel-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  border: 1px solid transparent;
  flex-shrink: 0;
}

.channel-info {
  flex: 1;
  min-width: 0;
}

.channel-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.channel-desc {
  font-size: 12px;
  color: var(--text-secondary);
  margin: 2px 0 0;
}

.channel-body {
  padding: 14px 16px;
  flex: 1;
  min-height: 108px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.channel-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 12.5px;
  padding: 14px 12px;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
}

.channel-empty-icon {
  opacity: 0.8;
}

.channel-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: auto;
}

.channel-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 9px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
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
}

.channel-footer {
  padding: 10px 14px;
  border-top: 1px solid var(--border);
  background: var(--bg-primary);
}

.add-channel-btn {
  width: 100%;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: var(--radius-xs);
  border: 1px solid var(--border-strong);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
}

.add-channel-btn:hover {
  background: var(--accent-light);
  border-color: var(--accent-border);
  color: var(--accent);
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

@media (max-width: 1120px) {
  .channels-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .r2-hero {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .channels-grid,
  .r2-steps-strip {
    grid-template-columns: 1fr;
  }
}
</style>
