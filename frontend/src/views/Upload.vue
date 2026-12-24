<template>
  <div class="page-container page-container--narrow">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">上传文件</h1>
        <p class="page-subtitle">拖拽、粘贴或选择图片，自动优化体积并生成多格式外链</p>
      </div>
      <div v-if="files.length > 0" class="header-stats">
        <span v-if="pendingCount > 0" class="ui-badge ui-badge--neutral">待上传 {{ pendingCount }}</span>
        <span v-if="successCount > 0" class="ui-badge ui-badge--success">已完成 {{ successCount }}</span>
        <span v-if="failedCount > 0" class="ui-badge ui-badge--error">失败 {{ failedCount }}</span>
      </div>
    </div>

    <!-- 无渠道提示 -->
    <div v-if="channels.length === 0 && !loadingChannels" class="warning-card">
      <div class="warning-icon">
        <v-icon size="19">mdi-alert-circle</v-icon>
      </div>
      <div class="warning-body">
        <p class="warning-title">尚未配置可用存储渠道</p>
        <p class="warning-text">请先在渠道配置中绑定 Cloudflare R2 或添加第三方存储，再开始上传</p>
      </div>
      <button type="button" class="btn-secondary btn-sm" @click="$router.push('/channels')">
        去配置渠道
      </button>
    </div>

    <!-- 一体化上传工作台 -->
    <section class="studio-card ui-card">
      <!-- 顶部目标配置栏 -->
      <div v-if="channels.length > 0 && !loadingChannels" class="studio-toolbar">
        <div class="studio-field">
          <label class="studio-field-label">
            <v-icon size="14">mdi-cloud-outline</v-icon>
            <span>目标渠道</span>
          </label>
          <UiSelect
            v-model="selectedChannelKey"
            :options="channelSelectOptions"
            size="studio"
            class="studio-select"
          />
        </div>

        <div class="studio-divider" aria-hidden="true"></div>

        <div class="studio-field studio-field--grow">
          <label class="studio-field-label">
            <v-icon size="14">mdi-folder-outline</v-icon>
            <span>存放目录</span>
          </label>
          <input
            v-model="uploadFolder"
            type="text"
            class="form-input studio-control"
            placeholder="留空为根目录，例如 album/2026"
          />
        </div>
      </div>

      <!-- 拖拽画布 -->
      <div class="studio-canvas-wrap">
        <div
          class="upload-zone"
          :class="{ 'upload-zone--active': isDragOver }"
          @drop.prevent="handleDrop"
          @dragover.prevent="isDragOver = true"
          @dragleave="isDragOver = false"
          @click="triggerFileInput"
        >
          <div class="upload-medallion">
            <div class="upload-medallion-inner">
              <v-icon size="24">mdi-cloud-upload-outline</v-icon>
            </div>
          </div>
          <h3 class="upload-title">将图片拖放到此处</h3>
          <p class="upload-subtitle">支持批量选择与并发上传，大图将自动进行无感压缩</p>

          <div class="upload-cta-row">
            <button type="button" class="btn-primary" @click.stop="triggerFileInput">
              <v-icon size="16">mdi-plus</v-icon>
              <span>选择图片文件</span>
            </button>
            <span class="paste-chip">
              <kbd>Ctrl</kbd>
              <span>+</span>
              <kbd>V</kbd>
              <span class="paste-chip-text">直接粘贴截图</span>
            </span>
          </div>

          <div class="upload-formats">
            <span class="format-tag">PNG</span>
            <span class="format-tag">JPG</span>
            <span class="format-tag">WebP</span>
            <span class="format-tag">GIF</span>
            <span class="format-tag">SVG</span>
            <span class="format-tag">AVIF</span>
          </div>
        </div>
      </div>
    </section>

    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/*,.apng,.avif,.bmp,.cur,.dib,.gif,.heic,.heif,.ico,.jfif,.jpeg,.jpg,.pjp,.pjpeg,.png,.svg,.tif,.tiff,.webp"
      class="d-none"
      @change="handleFileSelect"
    />

    <!-- 上传队列 -->
    <section v-if="files.length > 0" class="files-card ui-card">
      <div class="files-header">
        <div class="files-heading">
          <span class="files-title">上传队列</span>
          <span class="ui-badge ui-badge--neutral">{{ files.length }} 张</span>
        </div>
        <div class="files-actions">
          <button
            v-if="failedCount > 0"
            type="button"
            class="btn-secondary btn-sm"
            :disabled="uploading || !selectedChannel"
            @click="retryFailed"
          >
            <v-icon size="14">mdi-refresh</v-icon>
            <span>重试失败</span>
          </button>
          <button
            v-if="successCount > 0"
            type="button"
            class="btn-secondary btn-sm"
            @click="copySuccessfulLinks"
          >
            <v-icon size="14">mdi-link-variant</v-icon>
            <span>复制全部链接</span>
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
          <button
            type="button"
            class="btn-primary btn-sm"
            :disabled="uploading || !selectedChannel || pendingCount === 0"
            @click="uploadAll"
          >
            <v-icon v-if="uploading" size="14" class="spinning">mdi-loading</v-icon>
            <v-icon v-else size="14">mdi-cloud-upload</v-icon>
            <span>{{ uploading ? '上传中...' : `开始上传 (${pendingCount})` }}</span>
          </button>
        </div>
      </div>

      <div class="files-list">
        <div v-for="file in files" :key="file.id" class="file-item" :class="`file-item--${file.status}`">
          <div class="file-thumb">
            <img v-if="file.previewUrl" :src="file.previewUrl" :alt="file.name" class="file-thumb-img" />
            <v-icon v-else size="18" :style="{ color: file.color }">{{ file.icon }}</v-icon>
          </div>

          <div class="file-info">
            <div class="file-name-row">
              <span class="file-name" :title="file.name">{{ file.name }}</span>
              <span v-if="file.preparing" class="ui-badge ui-badge--accent">压缩中</span>
              <span v-else-if="file.compressed" class="ui-badge ui-badge--success">已优化体积</span>
            </div>
            <div class="file-meta">
              <span class="file-size-num">{{ file.sizeText }}</span>
              <span v-if="file.status === 'uploading'" class="file-progress-num">上传中 {{ Math.round(file.progress) }}%</span>
              <span v-else-if="file.status === 'success'" class="file-state-ok">上传成功</span>
              <span v-else-if="file.error" class="file-error">{{ file.error }}</span>
              <span v-else class="file-state-wait">等待上传</span>
            </div>
            <div v-if="file.status === 'uploading'" class="file-progress-bar">
              <div class="file-progress-fill" :style="{ width: `${Math.min(100, Math.round(file.progress))}%` }"></div>
            </div>
          </div>

          <div class="file-actions">
            <button
              v-if="file.status === 'success'"
              type="button"
              class="btn-secondary btn-sm"
              @click="showLink(file)"
            >
              <v-icon size="14">mdi-link</v-icon>
              <span>链接</span>
            </button>
            <button
              v-if="file.status === 'error'"
              type="button"
              class="btn-secondary btn-sm"
              @click="retryUpload(file)"
            >
              <v-icon size="14">mdi-refresh</v-icon>
              <span>重试</span>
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
    </section>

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
import UiSelect from '@/components/UiSelect.vue'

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
  files.value.forEach(revokePreviewUrl)
})

function revokePreviewUrl(fileObj) {
  if (fileObj?.previewUrl) {
    URL.revokeObjectURL(fileObj.previewUrl)
  }
}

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

const channelSelectOptions = computed(() =>
  channelOptions.value.map(ch => ({ value: ch.key, label: ch.label }))
)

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
      previewUrl: URL.createObjectURL(file),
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
  revokePreviewUrl(file)
  files.value = files.value.filter(f => f.id !== id)
}

function clearFiles() {
  files.value.forEach(revokePreviewUrl)
  files.value = []
}

function clearSuccessful() {
  files.value.filter(file => file.status === 'success').forEach(revokePreviewUrl)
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
.header-stats {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

/* 警告条 */
.warning-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: var(--warning-light);
  border: 1px solid var(--warning-border);
  border-radius: var(--radius-md);
  margin-bottom: 18px;
}

.warning-icon {
  width: 34px;
  height: 34px;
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

/* 一体化上传工作台 */
.studio-card {
  overflow: visible;
  margin-bottom: 20px;
}

.studio-toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border);
  border-radius: var(--radius-md) var(--radius-md) 0 0;
}

.studio-field {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 240px;
}

.studio-field--grow {
  flex: 1;
  min-width: 0;
}

.studio-field-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
  flex-shrink: 0;
}

.studio-control {
  height: 34px;
  background-color: var(--bg-secondary);
  font-size: 13px;
}

.studio-select {
  min-width: 172px;
}

.studio-divider {
  width: 1px;
  height: 22px;
  background: var(--border-strong);
  flex-shrink: 0;
}

.studio-canvas-wrap {
  padding: 18px;
}

.upload-zone {
  position: relative;
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-md);
  padding: 46px 24px 36px;
  text-align: center;
  cursor: pointer;
  background-color: var(--bg-primary);
  background-image: radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0);
  background-size: 20px 20px;
  transition: border-color var(--transition-normal), background-color var(--transition-normal), box-shadow var(--transition-normal), transform var(--transition-fast);
}

.upload-zone:hover {
  border-color: var(--accent);
  background-color: var(--accent-light);
}

.upload-zone--active {
  border-color: var(--accent);
  border-style: solid;
  background-color: var(--accent-light);
  box-shadow: inset 0 0 0 2px var(--accent-ring);
}

.upload-medallion {
  width: 68px;
  height: 68px;
  margin: 0 auto 18px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  border: 1px solid var(--accent-border);
  transition: transform var(--transition-normal);
}

.upload-medallion-inner {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  color: var(--accent);
  box-shadow: var(--shadow-sm);
}

.upload-zone:hover .upload-medallion {
  transform: translateY(-2px);
}

.upload-title {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--text-primary);
  margin: 0 0 6px;
}

.upload-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 22px;
}

.upload-cta-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

.paste-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 36px;
  padding: 0 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: var(--text-tertiary);
}

.paste-chip kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  padding: 0 5px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-strong);
  border-radius: 4px;
}

.paste-chip-text {
  margin-left: 3px;
  color: var(--text-secondary);
}

.upload-formats {
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
}

.format-tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  color: var(--text-tertiary);
}

/* 队列卡片 */
.files-card {
  overflow: hidden;
}

.files-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 18px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border);
}

.files-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}

.files-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.files-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.files-list {
  display: flex;
  flex-direction: column;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--border);
  transition: background var(--transition-fast);
}

.file-item:last-child {
  border-bottom: none;
}

.file-item:hover {
  background: var(--bg-hover);
}

.file-thumb {
  width: 44px;
  height: 44px;
  border-radius: 9px;
  overflow: hidden;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.file-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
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
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 3px;
}

.file-size-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.file-progress-num {
  color: var(--accent);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.file-state-ok {
  color: var(--success);
  font-weight: 500;
}

.file-state-wait {
  color: var(--text-tertiary);
}

.file-error {
  color: var(--error);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 300px;
}

.file-progress-bar {
  margin-top: 7px;
  height: 4px;
  border-radius: 999px;
  background: var(--bg-tertiary);
  overflow: hidden;
}

.file-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--air1-blue), var(--air1-cyan));
  border-radius: 999px;
  transition: width 0.2s ease;
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

@media (max-width: 720px) {
  .studio-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .studio-field {
    min-width: 0;
  }

  .studio-divider {
    display: none;
  }

  .upload-zone {
    padding: 32px 16px 26px;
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
