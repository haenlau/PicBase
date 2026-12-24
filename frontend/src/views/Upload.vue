<template>
  <div class="page-container page-container--narrow">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">上传文件</h1>
        <p class="page-subtitle">拖拽、粘贴或选择图片快速上传至云端存储</p>
      </div>
    </div>

    <!-- 上传区域 -->
    <div
      class="upload-zone"
      :class="{ 'upload-zone--active': isDragOver }"
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragOver = true"
      @dragleave="isDragOver = false"
      @click="triggerFileInput"
    >
      <div class="upload-icon-badge">
        <v-icon size="28">mdi-cloud-upload-outline</v-icon>
      </div>
      <h3 class="upload-title">拖拽图片到此处，或点击选择</h3>
      <p class="upload-subtitle">自动压缩大图以加快访问速度，支持多文件并发上传</p>
      <button type="button" class="btn-primary upload-cta" @click.stop="triggerFileInput">
        <v-icon size="16">mdi-plus</v-icon>
        选择图片
      </button>
      <div class="upload-hints">
        <span class="hint-pill"><kbd>Ctrl</kbd> + <kbd>V</kbd> 剪贴板粘贴</span>
        <span class="hint-dot">·</span>
        <span class="hint-pill">PNG / JPG / WebP / GIF / SVG / AVIF</span>
      </div>
    </div>

    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/*,.apng,.avif,.bmp,.cur,.dib,.gif,.heic,.heif,.ico,.jfif,.jpeg,.jpg,.pjp,.pjpeg,.png,.svg,.tif,.tiff,.webp"
      class="d-none"
      @change="handleFileSelect"
    />

    <!-- 上传设置 -->
    <div v-if="channels.length > 0 && !loadingChannels" class="settings-card ui-card">
      <div class="settings-row">
        <div class="setting-item">
          <label class="form-label">上传渠道</label>
          <select v-model="selectedChannelKey" class="form-select">
            <option v-for="ch in channelOptions" :key="ch.key" :value="ch.key">
              {{ ch.label }}
            </option>
          </select>
        </div>
        <div class="setting-item">
          <label class="form-label">上传目录</label>
          <input
            v-model="uploadFolder"
            type="text"
            class="form-input"
            placeholder="留空上传至根目录，如 album/2026"
          />
        </div>
      </div>
    </div>

    <!-- 无渠道提示 -->
    <div v-if="channels.length === 0 && !loadingChannels" class="warning-card">
      <div class="warning-icon">
        <v-icon size="20">mdi-alert-circle</v-icon>
      </div>
      <div class="warning-body">
        <p class="warning-title">尚未配置存储渠道</p>
        <p class="warning-text">请先配置至少一个可用的存储渠道，再开始上传图片</p>
      </div>
      <button type="button" class="btn-secondary btn-sm" @click="$router.push('/channels')">
        去配置
      </button>
    </div>

    <!-- 文件列表 -->
    <div v-if="files.length > 0" class="files-card ui-card">
      <div class="files-header">
        <div class="files-heading">
          <span class="files-title">上传队列</span>
          <span class="ui-badge ui-badge--neutral">{{ files.length }}</span>
        </div>
        <div class="files-actions">
          <button
            type="button"
            class="btn-primary btn-sm"
            :disabled="uploading || !selectedChannel || pendingCount === 0"
            @click="uploadAll"
          >
            <v-icon v-if="uploading" size="15" class="spinning">mdi-loading</v-icon>
            <v-icon v-else size="15">mdi-cloud-upload</v-icon>
            上传待处理
          </button>
          <button
            v-if="failedCount > 0"
            type="button"
            class="btn-secondary btn-sm"
            :disabled="uploading || !selectedChannel"
            @click="retryFailed"
          >
            <v-icon size="15">mdi-refresh</v-icon>
            重试失败
          </button>
          <button
            v-if="successCount > 0"
            type="button"
            class="btn-secondary btn-sm"
            @click="copySuccessfulLinks"
          >
            <v-icon size="15">mdi-link-variant</v-icon>
            复制成功链接
          </button>
          <button
            v-if="successCount > 0"
            type="button"
            class="btn-ghost btn-sm"
            :disabled="uploading"
            @click="clearSuccessful"
          >
            清理成功项
          </button>
          <button type="button" class="btn-ghost btn-sm" :disabled="uploading" @click="clearFiles">
            清空
          </button>
        </div>
      </div>

      <div class="files-list">
        <div v-for="file in files" :key="file.id" class="file-item">
          <div class="file-icon" :style="{ color: file.color }">
            <v-icon size="19">{{ file.icon }}</v-icon>
          </div>
          <div class="file-info">
            <div class="file-name">{{ file.name }}</div>
            <div class="file-meta">
              <span class="file-size-num">{{ file.sizeText }}</span>
              <span v-if="file.preparing" class="ui-badge ui-badge--accent">处理中</span>
              <span v-if="file.compressed" class="ui-badge ui-badge--success">已压缩</span>
              <span v-if="file.error" class="file-error">{{ file.error }}</span>
            </div>
          </div>
          <div class="file-status">
            <!-- 上传中 -->
            <div v-if="file.status === 'uploading'" class="progress-ring">
              <svg viewBox="0 0 36 36">
                <path
                  class="progress-ring-bg"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  class="progress-ring-fill"
                  :stroke-dasharray="`${file.progress}, 100`"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span class="progress-text">{{ Math.round(file.progress) }}</span>
            </div>

            <!-- 成功 -->
            <div v-if="file.status === 'success'" class="status-pill status-success" title="上传成功">
              <v-icon size="15">mdi-check</v-icon>
            </div>

            <!-- 失败 -->
            <div v-if="file.status === 'error'" class="status-pill status-error" title="上传失败">
              <v-icon size="15">mdi-alert</v-icon>
            </div>
          </div>
          <div class="file-actions">
            <button
              v-if="file.status === 'success'"
              type="button"
              class="btn-icon btn-icon-sm"
              title="复制链接"
              @click="showLink(file)"
            >
              <v-icon size="15">mdi-link</v-icon>
            </button>
            <button
              v-if="file.status === 'error'"
              type="button"
              class="btn-icon btn-icon-sm"
              title="重试"
              @click="retryUpload(file)"
            >
              <v-icon size="15">mdi-refresh</v-icon>
            </button>
            <button
              type="button"
              class="btn-icon btn-icon-sm btn-icon-ghost"
              title="移除"
              :disabled="file.status === 'uploading' || file.preparing"
              @click="removeFile(file.id)"
            >
              <v-icon size="15">mdi-close</v-icon>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 链接弹窗 -->
    <div v-if="showLinkDialog" class="dialog-overlay" @click="showLinkDialog = false">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">复制链接</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showLinkDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <div v-for="item in linkFormats" :key="item.label" class="link-item">
            <div class="link-info">
              <span class="link-label">{{ item.label }}</span>
              <span class="link-value">{{ item.value }}</span>
            </div>
            <button
              type="button"
              class="btn-sm"
              :class="copiedLabel === item.label ? 'btn-success' : 'btn-secondary'"
              @click="copyLink(item)"
            >
              {{ copiedLabel === item.label ? '已复制' : '复制' }}
            </button>
          </div>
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getFileType, getFileIcon, getFileColor, formatFileSize, generateId, copyToClipboard } from '@/utils/helpers'
import { compressImage } from '@/utils/compress'
import api from '@/utils/api'

const fileInput = ref(null)
const isDragOver = ref(false)
const uploading = ref(false)
const loadingChannels = ref(true)
const channels = ref([])
const selectedChannelKey = ref('')
const uploadFolder = ref('')
const files = ref([])

const showLinkDialog = ref(false)
const linkFile = ref({ url: '', name: '' })
const copiedLabel = ref('')

const toast = ref({ show: false, message: '', type: 'success', icon: 'mdi-check' })

const pendingCount = computed(() => files.value.filter(file => file.status === 'pending').length)
const failedCount = computed(() => files.value.filter(file => file.status === 'error').length)
const successCount = computed(() => files.value.filter(file => file.status === 'success').length)

const linkFormats = computed(() => {
  const url = linkFile.value.url
  const name = linkFile.value.name
  return [
    { label: '直链', value: url },
    { label: 'Markdown', value: `![${name}](${url})` },
    { label: 'HTML', value: `<img src="${url}" alt="${name}" />` },
    { label: 'BBCode', value: `[img]${url}[/img]` }
  ]
})

onMounted(() => {
  fetchChannels()
  document.addEventListener('paste', handlePaste)
})

onUnmounted(() => {
  document.removeEventListener('paste', handlePaste)
})

async function fetchChannels() {
  try {
    const data = await api.get('/api/channels')
    channels.value = []
    
    for (const [type, channelList] of Object.entries(data)) {
      if (Array.isArray(channelList)) {
        channelList.forEach(ch => {
          channels.value.push({ ...ch, type })
        })
      }
    }
    
    // 默认选择第一个渠道
    if (channels.value.length > 0 && channelOptions.value.length > 0) {
      selectedChannelKey.value = channelOptions.value[0].key
    }
  } catch (err) {
    console.error('Failed to fetch channels:', err)
  } finally {
    loadingChannels.value = false
  }
}

// 渠道选项（用于下拉框）
const channelOptions = computed(() => {
  return channels.value.map(ch => ({
    key: `${ch.type}::${ch.name}`,
    label: ch.name,
    channel: ch
  }))
})

// 当前选中的渠道对象
const selectedChannel = computed(() => {
  if (!selectedChannelKey.value) return null
  return channels.value.find(ch => `${ch.type}::${ch.name}` === selectedChannelKey.value) || null
})

function triggerFileInput() {
  fileInput.value?.click()
}

function handleFileSelect(e) {
  addFiles(e.target.files)
  e.target.value = ''
}

function handleDrop(e) {
  isDragOver.value = false
  addFiles(e.dataTransfer.files)
}

function handlePaste(e) {
  const items = e.clipboardData?.items
  if (!items) return
  
  const fileItems = Array.from(items).filter(item => item.kind === 'file')
  if (fileItems.length > 0) {
    e.preventDefault()
    const pastedFiles = fileItems.map(item => item.getAsFile()).filter(Boolean)
    addFiles(pastedFiles)
  }
}

function addFiles(fileList) {
  const selectedFiles = Array.from(fileList || [])
  let addedCount = 0

  for (const file of selectedFiles) {
    const fileType = getFileType(file.type, file.name)
    if (fileType !== 'image') {
      showToast(`不支持的图片格式: ${file.name}`, 'warning')
      continue
    }

    const fileObj = {
      id: generateId(),
      file,
      name: file.name,
      size: file.size,
      sizeText: formatFileSize(file.size),
      type: fileType,
      icon: getFileIcon(fileType),
      color: getFileColor(fileType),
      status: 'pending',
      progress: 0,
      url: null,
      error: null,
      compressed: false,
      preparing: false,
      preparePromise: null
    }

    files.value.push(fileObj)
    addedCount++
    fileObj.preparePromise = prepareFile(fileObj)
  }

  if (addedCount > 1) {
    showToast(`已加入 ${addedCount} 张图片`, 'success')
  }
}

async function prepareFile(fileObj) {
  const file = fileObj.file
  const fileType = fileObj.type

  try {
    if (fileType === 'image' && file.type !== 'image/svg+xml' && file.type !== 'image/gif') {
      fileObj.preparing = true
      const compressed = await compressImage(file, 0.8)
      if (compressed.size < file.size && fileObj.status === 'pending') {
        fileObj.file = compressed
        fileObj.size = compressed.size
        fileObj.sizeText = formatFileSize(compressed.size)
        fileObj.compressed = true
      }
    }
  } catch (e) {
    console.warn('Compression failed:', e)
  } finally {
    fileObj.preparing = false
  }
}

function removeFile(id) {
  const file = files.value.find(item => item.id === id)
  if (file?.status === 'uploading' || file?.preparing) {
    showToast('文件处理中，暂时无法移除', 'warning')
    return
  }
  files.value = files.value.filter(f => f.id !== id)
}

function clearFiles() {
  files.value = []
}

function clearSuccessful() {
  files.value = files.value.filter(file => file.status !== 'success')
}

async function uploadAll() {
  if (uploading.value || !selectedChannel.value) return
  
  const pendingFiles = files.value.filter(f => f.status === 'pending')
  if (pendingFiles.length === 0) {
    showToast('没有待上传文件', 'warning')
    return
  }

  uploading.value = true
  const concurrency = Math.min(3, pendingFiles.length)
  let cursor = 0

  async function uploadNext() {
    while (cursor < pendingFiles.length) {
      const file = pendingFiles[cursor++]
      await uploadFile(file)
    }
  }

  await Promise.all(Array.from({ length: concurrency }, uploadNext))
  
  uploading.value = false
  
  const successFile = files.value.find(f => f.status === 'success')
  if (successFile) {
    showLink(successFile)
  }
}

async function uploadFile(fileObj) {
  let progressInterval = null

  try {
    if (fileObj.preparePromise) {
      await fileObj.preparePromise
    }

    fileObj.status = 'uploading'
    fileObj.progress = 0
    fileObj.error = null

    const params = {
      uploadChannel: selectedChannel.value.type
    }
    if (selectedChannel.value.name) {
      params.channelName = selectedChannel.value.name
    }
    if (uploadFolder.value) {
      params.uploadFolder = uploadFolder.value
    }
    
    progressInterval = setInterval(() => {
      if (fileObj.progress < 90) {
        fileObj.progress += Math.random() * 15
      }
    }, 200)
    
    const result = await api.upload(fileObj.file, params)
    
    fileObj.progress = 100
    
    if (result && result[0]?.src) {
      fileObj.status = 'success'
      fileObj.url = result[0].src
    } else {
      throw new Error('Invalid response')
    }
  } catch (err) {
    fileObj.status = 'error'
    fileObj.error = err.message || '上传失败'
    showToast(`上传失败: ${err.message}`, 'error')
  } finally {
    if (progressInterval) {
      clearInterval(progressInterval)
    }
  }
}

async function retryUpload(fileObj) {
  if (uploading.value) return
  uploading.value = true
  fileObj.status = 'pending'
  fileObj.progress = 0
  fileObj.error = null
  try {
    await uploadFile(fileObj)
  } finally {
    uploading.value = false
  }
}

async function retryFailed() {
  files.value
    .filter(file => file.status === 'error')
    .forEach(file => {
      file.status = 'pending'
      file.progress = 0
      file.error = null
    })

  await uploadAll()
}

function showLink(fileObj) {
  linkFile.value = {
    url: window.location.origin + fileObj.url,
    name: fileObj.name
  }
  copiedLabel.value = ''
  showLinkDialog.value = true
}

async function copySuccessfulLinks() {
  const links = files.value
    .filter(file => file.status === 'success' && file.url)
    .map(file => window.location.origin + file.url)
    .join('\n')

  if (!links) {
    showToast('没有可复制的链接', 'warning')
    return
  }

  const success = await copyToClipboard(links)
  if (success) {
    showToast(`已复制 ${successCount.value} 个链接`, 'success')
  }
}

async function copyLink(item) {
  const success = await copyToClipboard(item.value)
  if (success) {
    copiedLabel.value = item.label
    showToast('已复制到剪贴板', 'success')
    setTimeout(() => {
      if (copiedLabel.value === item.label) {
        copiedLabel.value = ''
      }
    }, 2000)
  }
}

function showToast(message, type = 'success') {
  const icons = {
    success: 'mdi-check-circle',
    error: 'mdi-alert-circle',
    warning: 'mdi-alert'
  }
  toast.value = { show: true, message, type, icon: icons[type] || 'mdi-information' }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}
</script>

<style scoped>
/* 上传区域 */
.upload-zone {
  position: relative;
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-lg);
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  background-color: var(--bg-secondary);
  background-image: radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0);
  background-size: 20px 20px;
  margin-bottom: var(--space-lg);
  transition: border-color var(--transition-normal), background-color var(--transition-normal), box-shadow var(--transition-normal), transform var(--transition-normal);
}

.upload-zone:hover {
  border-color: var(--accent);
  background-color: var(--accent-light);
  box-shadow: 0 0 0 4px var(--accent-light);
}

.upload-zone--active {
  border-color: var(--accent);
  border-style: solid;
  background-color: var(--accent-light);
  box-shadow: 0 0 0 5px var(--accent-ring);
  transform: scale(1.005);
}

.upload-icon-badge {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  border: 1px solid var(--accent-border);
  color: var(--accent);
  transition: transform var(--transition-fast);
}

.upload-zone:hover .upload-icon-badge {
  transform: translateY(-2px);
}

.upload-title {
  font-size: 16.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
  margin: 0 0 6px;
}

.upload-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 20px;
}

.upload-cta {
  padding: 0 18px;
}

.upload-hints {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: var(--text-tertiary);
}

.hint-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.hint-pill kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1px 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-secondary);
  background: var(--bg-primary);
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  box-shadow: 0 1px 0 var(--border);
}

.hint-dot {
  opacity: 0.5;
}

/* 设置卡片 */
.settings-card {
  padding: 18px 20px;
  margin-bottom: var(--space-lg);
}

.settings-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-lg);
}

.setting-item {
  min-width: 0;
}

/* 警告卡片 */
.warning-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: var(--warning-light);
  border: 1px solid var(--warning-border);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-lg);
}

.warning-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  color: var(--warning);
  flex-shrink: 0;
}

.warning-body {
  flex: 1;
  min-width: 0;
}

.warning-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 2px;
}

.warning-text {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 0;
}

/* 文件列表 */
.files-card {
  overflow: hidden;
}

.files-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border);
}

.files-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}

.files-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.files-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.files-list {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  transition: background var(--transition-fast);
}

.file-item:hover {
  background: var(--bg-hover);
}

.file-icon {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 3px;
}

.file-size-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.file-error {
  color: var(--error);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 260px;
}

.file-status {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.progress-ring {
  position: relative;
  width: 30px;
  height: 30px;
}

.progress-ring svg {
  transform: rotate(-90deg);
}

.progress-ring-bg {
  fill: none;
  stroke: var(--bg-tertiary);
  stroke-width: 3;
}

.progress-ring-fill {
  fill: none;
  stroke: var(--accent);
  stroke-width: 3;
  stroke-linecap: round;
  transition: stroke-dasharray 0.25s ease;
}

.progress-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.status-pill {
  width: 24px;
  height: 24px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-success {
  background: var(--success-light);
  color: var(--success);
}

.status-error {
  background: var(--error-light);
  color: var(--error);
}

.file-actions {
  display: flex;
  gap: 4px;
  opacity: 0.72;
  transition: opacity var(--transition-fast);
}

.file-item:hover .file-actions {
  opacity: 1;
}

@media (max-width: 640px) {
  .settings-row {
    grid-template-columns: 1fr;
  }

  .upload-zone {
    padding: 32px 16px;
  }

  .files-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .files-actions {
    justify-content: flex-start;
  }

  .warning-card {
    flex-wrap: wrap;
  }
}
</style>
