<template>
  <div class="page-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="page-header-copy">
        <div class="title-row">
          <h1 class="page-title">文件管理</h1>
          <span v-if="!loading" class="ui-badge ui-badge--neutral count-badge">
            {{ visibleFiles.length }} 个文件<template v-if="visibleDirectories.length"> · {{ visibleDirectories.length }} 个文件夹</template>
          </span>
        </div>
        <p class="page-subtitle">检索、预览、整理与批量管理已上传的图片资源</p>
      </div>
      <div class="page-header-actions">
        <button type="button" class="btn-secondary btn-sm" @click="showNewFolderDialog = true">
          <v-icon size="15">mdi-folder-plus</v-icon>
          <span>新建文件夹</span>
        </button>
      </div>
    </div>

    <!-- 统一控制栏 -->
    <div class="toolbar ui-card">
      <div class="toolbar-left">
        <div class="search-box">
          <v-icon size="16" class="search-icon">mdi-magnify</v-icon>
          <input
            v-model="searchQuery"
            type="text"
            class="form-input search-input"
            placeholder="搜索文件名..."
            @input="debouncedSearch"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="search-clear"
            title="清空搜索"
            @click="clearSearch"
          >
            <v-icon size="14">mdi-close</v-icon>
          </button>
        </div>
      </div>

      <div class="toolbar-right">
        <div class="filter-cluster">
          <UiSelect
            v-model="filterChannel"
            :options="channelFilterOptions"
            size="sm"
            class="toolbar-select"
          />
          <UiSelect
            v-model="filterType"
            :options="fileTypeOptions"
            size="sm"
            class="toolbar-select toolbar-select-sm"
          />
          <UiSelect
            v-model="sortBy"
            :options="sortOptions"
            size="sm"
            class="toolbar-select toolbar-select-md"
          />
        </div>

        <div class="toolbar-sep" aria-hidden="true"></div>

        <div class="view-toggle" role="group" aria-label="视图切换">
          <button
            type="button"
            class="toggle-btn"
            :class="{ active: viewMode === 'grid' }"
            title="网格视图"
            @click="viewMode = 'grid'"
          >
            <v-icon size="16">mdi-view-grid</v-icon>
          </button>
          <button
            type="button"
            class="toggle-btn"
            :class="{ active: viewMode === 'list' }"
            title="列表视图"
            @click="viewMode = 'list'"
          >
            <v-icon size="16">mdi-view-list</v-icon>
          </button>
        </div>

        <button type="button" class="btn-icon toolbar-refresh" title="刷新列表" @click="refreshFiles()">
          <v-icon size="16" :class="{ spinning: loading }">mdi-refresh</v-icon>
        </button>
      </div>
    </div>

    <!-- 面包屑路径条 -->
    <div v-if="currentDir" class="breadcrumb">
      <button type="button" class="breadcrumb-item" @click="navigateToDir('')">
        <v-icon size="14">mdi-home</v-icon>
        <span>根目录</span>
      </button>
      <template v-for="(part, index) in currentDir.split('/').filter(Boolean)" :key="index">
        <v-icon size="14" class="breadcrumb-separator">mdi-chevron-right</v-icon>
        <button
          type="button"
          class="breadcrumb-item"
          @click="navigateToDir(currentDir.split('/').filter(Boolean).slice(0, index + 1).join('/') + '/')"
        >
          {{ part }}
        </button>
      </template>
    </div>

    <!-- 网格视图 -->
    <template v-if="viewMode === 'grid'">
      <!-- 紧凑文件夹条（独立于图片网格） -->
      <section v-if="!loading && visibleDirectories.length > 0" class="folder-section">
        <div class="section-kicker">文件夹</div>
        <div class="folder-strip">
          <div
            v-for="dir in visibleDirectories"
            :key="dir"
            class="folder-pill ui-card"
            @click="navigateToDir(dir)"
          >
            <div class="folder-pill-icon">
              <v-icon size="18">mdi-folder</v-icon>
            </div>
            <span class="folder-pill-name" :title="getDirName(dir)">{{ getDirName(dir) }}</span>
            <div class="folder-pill-actions" @click.stop>
              <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="重命名" @click="renameFolder(dir)">
                <v-icon size="14">mdi-pencil</v-icon>
              </button>
              <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost btn-icon-danger" title="删除" @click="confirmDeleteFolder(dir)">
                <v-icon size="14">mdi-delete</v-icon>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 图片网格 -->
      <section v-if="loading || visibleFiles.length > 0" class="media-section">
        <div v-if="!loading && visibleDirectories.length > 0" class="section-kicker">图片文件</div>
        <div class="file-grid">
          <div v-if="loading" v-for="n in 8" :key="n" class="file-card-skeleton ui-card">
            <div class="skeleton-image"></div>
            <div class="skeleton-body">
              <div class="skeleton-text"></div>
              <div class="skeleton-text short"></div>
            </div>
          </div>

          <div
            v-for="file in visibleFiles"
            :key="file.name"
            class="file-card ui-card"
            :class="{ 'file-card--selected': isSelected(file) }"
            @click="toggleSelect(file)"
          >
            <div class="file-preview">
              <img
                v-if="isImage(file)"
                :src="getFileUrl(file)"
                :alt="getFileName(file)"
                class="file-image"
                loading="lazy"
              />
              <div v-else class="file-icon-large">
                <v-icon size="32" :color="getFileTypeColor(file)">
                  {{ getFileTypeIcon(file) }}
                </v-icon>
              </div>

              <!-- 顶部：选中框与渠道标签 -->
              <div class="file-top-bar">
                <span class="select-dot" :class="{ checked: isSelected(file) }">
                  <v-icon v-if="isSelected(file)" size="12">mdi-check</v-icon>
                </span>
                <span v-if="file.metadata?.Channel" class="preview-channel-tag">
                  {{ file.metadata.Channel }}
                </span>
              </div>

              <!-- 底部悬浮毛玻璃操作条（不遮挡主体画面） -->
              <div class="file-action-dock" @click.stop>
                <button type="button" class="dock-btn" title="复制链接" @click="showLink(file)">
                  <v-icon size="15">mdi-link</v-icon>
                </button>
                <button type="button" class="dock-btn" title="新窗口预览" @click="previewFile(file)">
                  <v-icon size="15">mdi-eye</v-icon>
                </button>
                <button type="button" class="dock-btn" title="重命名" @click="renameFile(file)">
                  <v-icon size="15">mdi-pencil</v-icon>
                </button>
                <button type="button" class="dock-btn" title="移动" @click="moveFile(file)">
                  <v-icon size="15">mdi-folder-move</v-icon>
                </button>
                <button type="button" class="dock-btn dock-btn-danger" title="删除" @click="confirmDelete(file)">
                  <v-icon size="15">mdi-delete</v-icon>
                </button>
              </div>
            </div>

            <div class="file-info">
              <div class="file-name" :title="getFileName(file)">{{ getFileName(file) }}</div>
              <div class="file-meta">
                <span class="file-size">{{ formatFileSize(getFileSize(file)) }}</span>
                <span class="file-dot">·</span>
                <span class="file-channel">{{ file.metadata?.Channel || '-' }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- 列表视图 -->
    <div v-else class="file-list ui-card">
      <div class="list-header">
        <div class="list-col list-col-check">
          <input
            type="checkbox"
            :checked="allSelected"
            @change="toggleSelectAll"
            class="checkbox"
          />
        </div>
        <div class="list-col list-col-name">文件名</div>
        <div class="list-col list-col-size">大小</div>
        <div class="list-col list-col-channel">渠道</div>
        <div class="list-col list-col-time">上传时间</div>
        <div class="list-col list-col-actions">操作</div>
      </div>

      <div v-if="loading" class="list-loading">
        <div class="spinner"></div>
      </div>

      <!-- 目录 -->
      <div
        v-for="dir in visibleDirectories"
        :key="dir"
        class="list-item directory-item"
        @click="navigateToDir(dir)"
      >
        <div class="list-col list-col-check"></div>
        <div class="list-col list-col-name">
          <v-icon size="16" color="warning" class="mr-2">mdi-folder</v-icon>
          <span class="text-truncate">{{ getDirName(dir) }}</span>
        </div>
        <div class="list-col list-col-size">-</div>
        <div class="list-col list-col-channel">
          <span class="ui-badge ui-badge--neutral">文件夹</span>
        </div>
        <div class="list-col list-col-time">-</div>
        <div class="list-col list-col-actions" @click.stop>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="重命名" @click="renameFolder(dir)">
            <v-icon size="14">mdi-pencil</v-icon>
          </button>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost btn-icon-danger" title="删除" @click="confirmDeleteFolder(dir)">
            <v-icon size="14">mdi-delete</v-icon>
          </button>
        </div>
      </div>

      <!-- 文件 -->
      <div
        v-for="file in visibleFiles"
        :key="file.name"
        class="list-item"
        :class="{ 'list-item--selected': isSelected(file) }"
        @click="toggleSelect(file)"
      >
        <div class="list-col list-col-check" @click.stop>
          <input
            type="checkbox"
            :checked="isSelected(file)"
            @change="toggleSelect(file)"
            class="checkbox"
          />
        </div>
        <div class="list-col list-col-name">
          <v-icon size="16" :color="getFileTypeColor(file)" class="mr-2">
            {{ getFileTypeIcon(file) }}
          </v-icon>
          <span class="text-truncate">{{ getFileName(file) }}</span>
        </div>
        <div class="list-col list-col-size">{{ formatFileSize(getFileSize(file)) }}</div>
        <div class="list-col list-col-channel">
          <span class="ui-badge ui-badge--neutral">{{ file.metadata?.Channel || '-' }}</span>
        </div>
        <div class="list-col list-col-time">{{ formatTime(file.metadata?.TimeStamp) }}</div>
        <div class="list-col list-col-actions" @click.stop>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="复制链接" @click="showLink(file)">
            <v-icon size="14">mdi-link</v-icon>
          </button>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="重命名" @click="renameFile(file)">
            <v-icon size="14">mdi-pencil</v-icon>
          </button>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="移动" @click="moveFile(file)">
            <v-icon size="14">mdi-folder-move</v-icon>
          </button>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost btn-icon-danger" title="删除" @click="confirmDelete(file)">
            <v-icon size="14">mdi-delete</v-icon>
          </button>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="visibleFiles.length === 0 && visibleDirectories.length === 0 && !loading" class="empty-state ui-card">
      <div class="empty-icon">
        <v-icon size="28">{{ searchQuery ? 'mdi-magnify' : 'mdi-folder-open' }}</v-icon>
      </div>
      <h3 class="empty-title">{{ searchQuery ? '未找到匹配文件' : '当前目录暂无文件' }}</h3>
      <p class="empty-text">{{ searchQuery ? `没有找到包含 "${searchQuery}" 的文件` : '上传第一张图片，即可在这里预览与管理外链' }}</p>
      <button v-if="searchQuery" type="button" class="btn-secondary btn-sm" @click="clearSearch">
        <v-icon size="14">mdi-close</v-icon>
        <span>清空搜索</span>
      </button>
      <button v-else type="button" class="btn-primary btn-sm" @click="$router.push('/')">
        <v-icon size="14">mdi-cloud-upload</v-icon>
        <span>前往上传</span>
      </button>
    </div>

    <!-- 加载更多 -->
    <div v-if="hasMore && !loading" class="load-more">
      <button type="button" class="btn-secondary btn-sm" @click="loadMore">
        加载更多文件
      </button>
    </div>

    <!-- 底部悬浮批量操作栏 -->
    <transition name="dock-slide">
      <div v-if="selectedFiles.length > 0" class="floating-batch-dock">
        <span class="batch-count-pill">已选 {{ selectedFiles.length }} 项</span>
        <div class="batch-dock-sep"></div>
        <button type="button" class="btn-subtle btn-sm" @click="moveSelectedFiles">
          <v-icon size="14">mdi-folder-move</v-icon>
          <span>移动</span>
        </button>
        <button type="button" class="btn-subtle btn-sm" @click="copySelectedLinks">
          <v-icon size="14">mdi-link</v-icon>
          <span>复制链接</span>
        </button>
        <button type="button" class="btn-danger-soft btn-sm" @click="confirmBatchDelete">
          <v-icon size="14">mdi-delete</v-icon>
          <span>删除</span>
        </button>
        <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" title="取消选择" @click="selectedFiles = []">
          <v-icon size="15">mdi-close</v-icon>
        </button>
      </div>
    </transition>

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

    <!-- 重命名弹窗 -->
    <div v-if="showRenameDialog" class="dialog-overlay" @click="showRenameDialog = false">
      <div class="dialog dialog-sm" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">重命名</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showRenameDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <div class="form-group mb-0">
            <label class="form-label">新名称</label>
            <input
              v-model="newName"
              type="text"
              class="form-input"
              placeholder="输入新名称"
              @keyup.enter="confirmRename"
            />
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="showRenameDialog = false">取消</button>
          <button type="button" class="btn-primary btn-sm" @click="confirmRename" :disabled="!newName">确定</button>
        </div>
      </div>
    </div>

    <!-- 移动弹窗 -->
    <div v-if="showMoveDialog" class="dialog-overlay" @click="showMoveDialog = false">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">移动到</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showMoveDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <div class="form-group">
            <label class="form-label">目标目录</label>
            <input
              v-model="targetFolder"
              type="text"
              class="form-input"
              placeholder="输入目标目录，留空表示根目录"
            />
          </div>
          <div class="folder-tree">
            <div class="folder-item" :class="{ active: targetFolder === '' }" @click="targetFolder = ''">
              <v-icon size="16" color="warning">mdi-folder</v-icon>
              <span>根目录</span>
            </div>
            <div
              v-for="dir in allDirectories"
              :key="dir"
              class="folder-item"
              :class="{ active: targetFolder === dir }"
              @click="targetFolder = dir"
            >
              <v-icon size="16" color="warning">mdi-folder</v-icon>
              <span>{{ dir }}</span>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="showMoveDialog = false">取消</button>
          <button type="button" class="btn-primary btn-sm" @click="confirmMove">移动</button>
        </div>
      </div>
    </div>

    <!-- 新建文件夹弹窗 -->
    <div v-if="showNewFolderDialog" class="dialog-overlay" @click="showNewFolderDialog = false">
      <div class="dialog dialog-sm" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">新建文件夹</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showNewFolderDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <div class="form-group mb-0">
            <label class="form-label">文件夹名称</label>
            <input
              v-model="newFolderName"
              type="text"
              class="form-input"
              placeholder="输入文件夹名称"
              @keyup.enter="createFolder"
            />
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="showNewFolderDialog = false">取消</button>
          <button type="button" class="btn-primary btn-sm" @click="createFolder" :disabled="!newFolderName">创建</button>
        </div>
      </div>
    </div>

    <!-- 确认弹窗 -->
    <div v-if="showConfirm" class="dialog-overlay" @click="showConfirm = false">
      <div class="dialog dialog-sm" @click.stop>
        <div class="dialog-header">
          <h3 class="dialog-title">{{ confirmTitle }}</h3>
          <button type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="showConfirm = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>
        <div class="dialog-content">
          <p class="confirm-text">{{ confirmMessage }}</p>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-ghost btn-sm" @click="showConfirm = false">取消</button>
          <button type="button" class="btn-danger btn-sm" @click="handleConfirm">确定</button>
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
import { ref, computed, onMounted, watch } from 'vue'
import { formatTime, formatFileSize, getFileType, getFileIcon, getFileColor, copyToClipboard, debounce } from '@/utils/helpers'
import api from '@/utils/api'
import UiSelect from '@/components/UiSelect.vue'

const FILES_PREFERENCES_KEY = 'picbase:files:preferences'
const savedPreferences = loadPreferences()

const viewMode = ref(savedPreferences.viewMode || 'grid')
const loading = ref(false)
const files = ref([])
const directories = ref([])
const allDirectories = ref([])
const optimisticDirectories = ref(new Set())
const currentDir = ref('')
const selectedFiles = ref([])
const searchQuery = ref('')
const filterChannel = ref('')
const filterType = ref(savedPreferences.filterType || '')
const sortBy = ref(savedPreferences.sortBy || 'time-desc')
const page = ref(0)
const pageSize = ref(50)
const hasMore = ref(true)

// 链接弹窗
const showLinkDialog = ref(false)
const linkFile = ref(null)
const copiedLabel = ref('')

// 重命名弹窗
const showRenameDialog = ref(false)
const renameTarget = ref(null)
const newName = ref('')

// 移动弹窗
const showMoveDialog = ref(false)
const moveTarget = ref(null)
const targetFolder = ref('')

// 新建文件夹弹窗
const showNewFolderDialog = ref(false)
const newFolderName = ref('')

// 确认弹窗
const showConfirm = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmAction = ref(null)
const deleteTarget = ref(null)

const toast = ref({ show: false, message: '', type: 'success', icon: 'mdi-check' })

const imageFormatLabels = {
  jpg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  gif: 'GIF',
  svg: 'SVG',
  avif: 'AVIF',
  heic: 'HEIC',
  tiff: 'TIFF',
  bmp: 'BMP',
  ico: 'ICO',
  apng: 'APNG'
}

const imageFormatOrder = [
  'jpg',
  'png',
  'webp',
  'gif',
  'svg',
  'avif',
  'heic',
  'tiff',
  'bmp',
  'ico',
  'apng'
]

const channelOptions = computed(() => {
  const channels = new Set()
  files.value.forEach(f => {
    if (f.metadata?.Channel) channels.add(f.metadata.Channel)
  })
  return Array.from(channels).sort((a, b) => a.localeCompare(b, 'zh-CN'))
})

const channelFilterOptions = computed(() => [
  { value: '', label: '全部渠道' },
  ...channelOptions.value.map(ch => ({ value: ch, label: ch }))
])

const sortOptions = [
  { value: 'time-desc', label: '最新优先' },
  { value: 'time-asc', label: '最早优先' },
  { value: 'name-asc', label: '名称 A-Z' },
  { value: 'name-desc', label: '名称 Z-A' },
  { value: 'size-desc', label: '体积从大到小' },
  { value: 'size-asc', label: '体积从小到大' }
]

const allSelected = computed(() => {
  const visibleNames = new Set(visibleFiles.value.map(file => file.name))
  return visibleFiles.value.length > 0 && visibleFiles.value.every(file => isSelected(file)) && selectedFiles.value.some(file => visibleNames.has(file.name))
})

const fileTypeOptions = computed(() => {
  const formats = new Set()

  files.value.forEach(file => {
    if (!isImage(file)) return

    const format = getImageFormatForFile(file)
    if (format) {
      formats.add(format)
    }
  })

  const orderedFormats = [...formats].sort((a, b) => {
    const aIndex = imageFormatOrder.indexOf(a)
    const bIndex = imageFormatOrder.indexOf(b)
    if (aIndex !== -1 || bIndex !== -1) {
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex)
    }
    return a.localeCompare(b)
  })

  return [
    { value: '', label: '全部类型' },
    ...orderedFormats.map(format => ({
      value: format,
      label: imageFormatLabels[format] || format.toUpperCase()
    }))
  ]
})

const visibleFiles = computed(() => {
  const filtered = files.value.filter(file => !filterType.value || getImageFormatForFile(file) === filterType.value)
  return [...filtered].sort(compareFiles)
})

const visibleDirectories = computed(() => {
  return [...directories.value].sort((a, b) => getDirName(a).localeCompare(getDirName(b), 'zh-CN'))
})

const linkFormats = computed(() => {
  const file = linkFile.value
  if (!file) return []
  
  const url = window.location.origin + '/file/' + encodeURIComponent(file.name)
  const name = getFileName(file)
  return [
    { label: '直链', value: url },
    { label: 'Markdown', value: `![${name}](${url})` },
    { label: 'HTML', value: `<img src="${url}" alt="${name}" />` },
    { label: 'BBCode', value: `[img]${url}[/img]` }
  ]
})

onMounted(() => {
  fetchFiles()
})

watch([viewMode, filterType, sortBy], savePreferences)

watch(filterChannel, () => {
  page.value = 0
  files.value = []
  fetchFiles()
})

watch(filterType, () => {
  selectedFiles.value = []
})

watch(fileTypeOptions, options => {
  if (filterType.value && !options.some(option => option.value === filterType.value)) {
    filterType.value = ''
  }
})

function clearSearch() {
  searchQuery.value = ''
  page.value = 0
  files.value = []
  fetchFiles()
}

const debouncedSearch = debounce(() => {
  page.value = 0
  files.value = []
  fetchFiles()
}, 300)

function loadPreferences() {
  if (typeof localStorage === 'undefined') return {}

  try {
    return JSON.parse(localStorage.getItem(FILES_PREFERENCES_KEY) || '{}')
  } catch {
    return {}
  }
}

function savePreferences() {
  if (typeof localStorage === 'undefined') return

  localStorage.setItem(FILES_PREFERENCES_KEY, JSON.stringify({
    viewMode: viewMode.value,
    filterType: filterType.value,
    sortBy: sortBy.value
  }))
}

async function fetchFiles({ silent = false, append = false, preservePages = false } = {}) {
  if (!silent) loading.value = true
  try {
    const parentDir = getCurrentParent()
    const requestStart = append ? page.value * pageSize.value : 0
    const requestCount = preservePages ? (page.value + 1) * pageSize.value : pageSize.value
    const params = {
      start: requestStart,
      count: requestCount,
      _t: Date.now() // 添加时间戳防止缓存
    }
    if (parentDir) params.dir = parentDir
    if (searchQuery.value) params.search = searchQuery.value
    if (filterChannel.value) params.channel = filterChannel.value
    
    // 同时获取文件列表和虚拟文件夹
    const [data, folderData] = await Promise.all([
      api.get('/api/manage/list?' + new URLSearchParams(params)),
      api.get('/api/manage/folders?parent=' + encodeURIComponent(parentDir))
    ])
    
    // 过滤掉占位文件
    const filteredFiles = (data.files || []).filter(f => {
      const name = f.name || ''
      return !name.endsWith('.picbase_folder') && !name.endsWith('/.picbase_folder')
    })
    
    // 合并虚拟文件夹和基于路径的文件夹
    const virtualFolders = (folderData.folders || []).map(f => f.path)
    const pathFolders = data.directories || []
    const allFolders = mergeDirectoryLists(
      virtualFolders,
      pathFolders,
      getVisibleOptimisticDirectories(parentDir)
    )
    
    if (append) {
      const existingNames = new Set(files.value.map(file => file.name))
      files.value.push(...filteredFiles.filter(file => !existingNames.has(file.name)))
    } else {
      files.value = filteredFiles
      directories.value = allFolders
    }

    const totalCount = Number(data.totalCount)
    hasMore.value = Number.isFinite(totalCount)
      ? files.value.length < totalCount
      : (data.files || []).length === requestCount

    return true
    
  } catch (err) {
    if (!silent) showToast('加载失败', 'error')
    return false
  } finally {
    if (!silent) loading.value = false
  }
}

function refreshFiles({ silent = false } = {}) {
  return fetchFiles({ silent, preservePages: true })
}

async function fetchAllDirectories() {
  try {
    const [data, folderData] = await Promise.all([
      api.get('/api/manage/list?count=-1&dir=&recursive=true'),
      api.get('/api/manage/folders?parent=&recursive=true')
    ])
    const virtualFolders = (folderData.folders || []).map(folder => folder.path)
    allDirectories.value = mergeDirectoryLists(
      data.directories || [],
      virtualFolders,
      Array.from(optimisticDirectories.value)
    )
  } catch (err) {
    console.error('Failed to fetch directories:', err)
  }
}

function navigateToDir(dir) {
  currentDir.value = normalizeDirPath(dir)
  page.value = 0
  files.value = []
  directories.value = []
  selectedFiles.value = []
  fetchFiles()
}

function getDirName(dir) {
  const parts = dir.split('/').filter(Boolean)
  return parts[parts.length - 1] || dir
}

function normalizeDirPath(dir) {
  return (dir || '').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/+$/, '')
}

function getCurrentParent() {
  return normalizeDirPath(currentDir.value)
}

function getDirectoryParent(dir) {
  const normalized = normalizeDirPath(dir)
  const parts = normalized.split('/').filter(Boolean)
  parts.pop()
  return parts.join('/')
}

function mergeDirectoryLists(...lists) {
  const merged = lists
    .flat()
    .map(normalizeDirPath)
    .filter(Boolean)
  return [...new Set(merged)].sort((a, b) => getDirName(a).localeCompare(getDirName(b), 'zh-CN'))
}

function getVisibleOptimisticDirectories(parent = getCurrentParent()) {
  return Array.from(optimisticDirectories.value)
    .map(normalizeDirPath)
    .filter(dir => getDirectoryParent(dir) === parent)
}

function rememberOptimisticDirectory(dir) {
  const normalized = normalizeDirPath(dir)
  if (!normalized) return
  optimisticDirectories.value = new Set([...optimisticDirectories.value, normalized])
  directories.value = mergeDirectoryLists(directories.value, getVisibleOptimisticDirectories())
  allDirectories.value = mergeDirectoryLists(allDirectories.value, [normalized])
}

function forgetOptimisticDirectory(dir) {
  const normalized = normalizeDirPath(dir)
  const next = new Set(optimisticDirectories.value)
  next.delete(normalized)
  optimisticDirectories.value = next
  directories.value = directories.value.filter(item => normalizeDirPath(item) !== normalized)
  allDirectories.value = allDirectories.value.filter(item => normalizeDirPath(item) !== normalized)
}

function sanitizeFolderName(name) {
  return (name || '').replace(/[\/\\:*?"<>|]/g, '_').trim()
}

async function loadMore() {
  if (loading.value || !hasMore.value) return
  page.value++
  const loaded = await fetchFiles({ append: true })
  if (!loaded) page.value--
}

async function settleWithConcurrency(items, limit, task) {
  if (items.length === 0) return []

  const results = new Array(items.length)
  let cursor = 0

  async function worker() {
    while (cursor < items.length) {
      const index = cursor++
      try {
        results[index] = { status: 'fulfilled', value: await task(items[index], index) }
      } catch (reason) {
        results[index] = { status: 'rejected', reason }
      }
    }
  }

  const workerCount = Math.min(Math.max(1, limit), items.length)
  await Promise.all(Array.from({ length: workerCount }, worker))
  return results
}

function getFileTypeForFile(file) {
  return getFileType(file.metadata?.FileType, file.name)
}

function getImageFormatForFile(file) {
  const fileName = getFileName(file).toLowerCase()
  const ext = fileName.includes('.') ? fileName.split('.').pop() : ''
  const mime = (file.metadata?.FileType || '').toLowerCase()

  return normalizeImageFormat(ext || mime.replace('image/', ''))
}

function normalizeImageFormat(format) {
  const normalized = (format || '').toLowerCase()
  const aliases = {
    jpeg: 'jpg',
    jfif: 'jpg',
    pjpeg: 'jpg',
    pjp: 'jpg',
    heif: 'heic',
    tif: 'tiff',
    dib: 'bmp',
    cur: 'ico',
    'x-icon': 'ico',
    'vnd.microsoft.icon': 'ico',
    'svg+xml': 'svg'
  }

  return aliases[normalized] || normalized
}

function getFileTimestamp(file) {
  return Number(file.metadata?.TimeStamp) || 0
}

function getFileSize(file) {
  const sizeStr = file.metadata?.FileSize
  if (!sizeStr) return 0
  const num = parseFloat(sizeStr)
  return num < 1000 ? num * 1024 * 1024 : num
}

function compareFiles(a, b) {
  if (sortBy.value === 'name-asc') {
    return getFileName(a).localeCompare(getFileName(b), 'zh-CN')
  }

  if (sortBy.value === 'name-desc') {
    return getFileName(b).localeCompare(getFileName(a), 'zh-CN')
  }

  if (sortBy.value === 'size-asc') {
    return getFileSize(a) - getFileSize(b)
  }

  if (sortBy.value === 'size-desc') {
    return getFileSize(b) - getFileSize(a)
  }

  if (sortBy.value === 'time-asc') {
    return getFileTimestamp(a) - getFileTimestamp(b)
  }

  return getFileTimestamp(b) - getFileTimestamp(a)
}

function isImage(file) {
  return getFileTypeForFile(file) === 'image'
}

function getFileUrl(file) {
  return `/file/${encodeURIComponent(file.name)}`
}

function getFileName(file) {
  const name = file.name || ''
  const parts = name.split('/')
  return parts[parts.length - 1] || name
}

function getFileTypeIcon(file) {
  const type = getFileTypeForFile(file)
  return getFileIcon(type)
}

function getFileTypeColor(file) {
  const type = getFileTypeForFile(file)
  return getFileColor(type)
}

function isSelected(file) {
  return selectedFiles.value.some(f => f.name === file.name)
}

function toggleSelect(file) {
  const index = selectedFiles.value.findIndex(f => f.name === file.name)
  if (index > -1) {
    selectedFiles.value.splice(index, 1)
  } else {
    selectedFiles.value.push(file)
  }
}

function toggleSelectAll() {
  if (allSelected.value) {
    const visibleNames = new Set(visibleFiles.value.map(file => file.name))
    selectedFiles.value = selectedFiles.value.filter(file => !visibleNames.has(file.name))
  } else {
    const selectedNames = new Set(selectedFiles.value.map(file => file.name))
    selectedFiles.value = [
      ...selectedFiles.value,
      ...visibleFiles.value.filter(file => !selectedNames.has(file.name))
    ]
  }
}

// 链接相关
function showLink(file) {
  linkFile.value = file
  copiedLabel.value = ''
  showLinkDialog.value = true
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

async function copySelectedLinks() {
  const links = selectedFiles.value.map(f => {
    return window.location.origin + '/file/' + encodeURIComponent(f.name)
  }).join('\n')
  const success = await copyToClipboard(links)
  if (success) {
    showToast(`已复制 ${selectedFiles.value.length} 个链接`, 'success')
  }
}

// 预览
function previewFile(file) {
  if (isImage(file)) {
    window.open(`/file/${encodeURIComponent(file.name)}`, '_blank')
  }
}

// 重命名
function renameFile(file) {
  renameTarget.value = { type: 'file', file }
  newName.value = getFileName(file)
  showRenameDialog.value = true
}

function renameFolder(dir) {
  renameTarget.value = { type: 'folder', dir }
  newName.value = getDirName(dir)
  showRenameDialog.value = true
}

async function confirmRename() {
  if (!newName.value || !renameTarget.value) return
  
  try {
    if (renameTarget.value.type === 'file') {
      const file = renameTarget.value.file
      const oldName = file.name
      const dir = oldName.includes('/') ? oldName.substring(0, oldName.lastIndexOf('/') + 1) : ''
      const newNameFull = dir + newName.value
      const previousFiles = [...files.value]
      const previousSelected = [...selectedFiles.value]

      files.value = files.value.map(item => item.name === oldName ? { ...item, name: newNameFull } : item)
      selectedFiles.value = selectedFiles.value.map(item => item.name === oldName ? { ...item, name: newNameFull } : item)
      showRenameDialog.value = false

      // 后端使用 POST 方法
      try {
        await api.post('/api/manage/rename/' + encodeURIComponent(oldName), {
          newName: newNameFull
        })

        showToast('重命名成功', 'success')
        refreshFiles({ silent: true })
      } catch (err) {
        files.value = previousFiles
        selectedFiles.value = previousSelected
        showToast('重命名失败: ' + (err.message || ''), 'error')
      }
    } else {
      // 文件夹重命名需要特殊处理
      showToast('文件夹重命名暂不支持', 'warning')
      showRenameDialog.value = false
    }
  } catch (err) {
    showToast('重命名失败: ' + (err.message || ''), 'error')
  }
}

// 移动
function moveFile(file) {
  moveTarget.value = { type: 'file', files: [file] }
  targetFolder.value = ''
  showMoveDialog.value = true
  fetchAllDirectories()
}

function moveSelectedFiles() {
  if (selectedFiles.value.length === 0) return
  moveTarget.value = { type: 'file', files: [...selectedFiles.value] }
  targetFolder.value = ''
  showMoveDialog.value = true
  fetchAllDirectories()
}

async function confirmMove() {
  const targets = moveTarget.value?.files || []
  if (targets.length === 0) return

  const previousFiles = [...files.value]
  const targetDir = normalizeDirPath(targetFolder.value)
  const currentParent = getCurrentParent()
  const movedNames = new Set(targets.map(file => file.name))
  showMoveDialog.value = false
  selectedFiles.value = []

  if (targetDir !== currentParent) {
    files.value = files.value.filter(file => !movedNames.has(file.name))
  }

  try {
    const results = await settleWithConcurrency(targets, 4, file => {
      const oldName = file.name
      return api.post('/api/manage/move/' + encodeURIComponent(oldName) + '?dist=' + encodeURIComponent(targetDir))
    })
    const failed = results.find(result => result.status === 'rejected')
    if (failed) throw failed.reason
    
    showToast(`移动成功 ${targets.length} 个文件`, 'success')
    refreshFiles({ silent: true })
  } catch (err) {
    files.value = previousFiles
    showToast('移动失败: ' + (err.message || ''), 'error')
    await refreshFiles({ silent: true })
  }
}

// 新建文件夹
async function createFolder() {
  if (!newFolderName.value) return

  const folderName = sanitizeFolderName(newFolderName.value)
  if (!folderName) {
    showToast('文件夹名称无效', 'warning')
    return
  }

  const parent = getCurrentParent()
  const optimisticPath = parent ? `${parent}/${folderName}` : folderName
  rememberOptimisticDirectory(optimisticPath)
  showNewFolderDialog.value = false
  newFolderName.value = ''

  try {
    // 使用文件夹 API 创建虚拟文件夹
    const result = await api.post('/api/manage/folders', {
      name: folderName,
      parent
    })

    const serverPath = normalizeDirPath(result.folder?.path || optimisticPath)
    if (serverPath !== optimisticPath) {
      forgetOptimisticDirectory(optimisticPath)
      rememberOptimisticDirectory(serverPath)
    }
    
    showToast('文件夹创建成功', 'success')
    refreshFiles({ silent: true })
  } catch (err) {
    forgetOptimisticDirectory(optimisticPath)
    showToast('创建文件夹失败: ' + (err.message || ''), 'error')
  }
}

// 删除
function confirmDelete(file) {
  deleteTarget.value = { type: 'file', file }
  confirmTitle.value = '删除文件'
  confirmMessage.value = `确定要删除 "${getFileName(file)}" 吗？此操作不可恢复。`
  confirmAction.value = 'delete'
  showConfirm.value = true
}

function confirmDeleteFolder(dir) {
  deleteTarget.value = { type: 'folder', dir }
  confirmTitle.value = '删除文件夹'
  confirmMessage.value = `确定要删除文件夹 "${getDirName(dir)}" 及其所有内容吗？此操作不可恢复。`
  confirmAction.value = 'deleteFolder'
  showConfirm.value = true
}

function confirmBatchDelete() {
  deleteTarget.value = null
  confirmTitle.value = '批量删除'
  confirmMessage.value = `确定要删除选中的 ${selectedFiles.value.length} 个文件吗？此操作不可恢复。`
  confirmAction.value = 'batchDelete'
  showConfirm.value = true
}

async function handleConfirm() {
  showConfirm.value = false
  
  if (confirmAction.value === 'delete' && deleteTarget.value?.file) {
    await deleteFile(deleteTarget.value.file)
  } else if (confirmAction.value === 'deleteFolder' && deleteTarget.value?.dir) {
    await deleteFolder(deleteTarget.value.dir)
  } else if (confirmAction.value === 'batchDelete') {
    await batchDelete()
  }
}

async function deleteFile(file) {
  try {
    // 立即从列表中移除（乐观更新）
    const fileName = file.name
    files.value = files.value.filter(f => f.name !== fileName)
    selectedFiles.value = selectedFiles.value.filter(f => f.name !== fileName)
    
    // 然后调用 API
    await api.del('/api/manage/delete/' + encodeURIComponent(fileName))
    showToast('删除成功', 'success')
  } catch (err) {
    // 如果失败，需要回滚（重新加载）
    showToast('删除失败', 'error')
    refreshFiles()
  }
}

async function deleteFolder(dir) {
  const previousDirectories = [...directories.value]
  const previousFiles = [...files.value]
  const normalizedDir = normalizeDirPath(dir)
  const dirName = normalizedDir ? normalizedDir + '/' : ''
  directories.value = directories.value.filter(d => normalizeDirPath(d) !== normalizedDir)
  files.value = files.value.filter(f => !f.name.startsWith(dirName))
  forgetOptimisticDirectory(normalizedDir)

  try {
    // 删除文件夹里的所有文件
    const timestamp = Date.now()
    const data = await api.get('/api/manage/list?count=-1&recursive=true&dir=' + encodeURIComponent(normalizedDir) + '&_t=' + timestamp)
    const filesToDelete = data.files || []
    
    const deleteResults = await settleWithConcurrency(
      filesToDelete,
      4,
      file => api.del('/api/manage/delete/' + encodeURIComponent(file.name))
    )
    const failedDelete = deleteResults.find(result => result.status === 'rejected')
    if (failedDelete) throw failedDelete.reason
    
    // 删除虚拟文件夹
    await api.del('/api/manage/folders?path=' + encodeURIComponent(normalizedDir))
    
    showToast('文件夹删除成功', 'success')
  } catch (err) {
    directories.value = previousDirectories
    files.value = previousFiles
    showToast('删除文件夹失败', 'error')
    await refreshFiles({ silent: true })
  }
}

async function batchDelete() {
  const targets = [...selectedFiles.value]
  const previousFiles = [...files.value]
  const deletedNames = new Set(targets.map(f => f.name))
  files.value = files.value.filter(f => !deletedNames.has(f.name))
  selectedFiles.value = []

  const results = await settleWithConcurrency(
    targets,
    4,
    file => api.del('/api/manage/delete/' + encodeURIComponent(file.name))
  )
  const successCount = results.filter(result => result.status === 'fulfilled').length
  const failedCount = results.length - successCount

  if (failedCount > 0) {
    files.value = previousFiles
    showToast(`删除失败 ${failedCount} 个文件`, 'error')
    refreshFiles({ silent: true })
    return
  }

  showToast(`成功删除 ${successCount} 个文件`, 'success')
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
.page-container {
  padding-bottom: 120px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.count-badge {
  font-variant-numeric: tabular-nums;
}

.page-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* 控制栏 */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.toolbar-left {
  flex: 1;
  min-width: 200px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.search-box {
  position: relative;
  max-width: 340px;
  width: 100%;
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
  pointer-events: none;
}

.search-input {
  height: 32px;
  padding-left: 33px;
  padding-right: 30px;
  font-size: 13px;
}

.search-clear {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 22px;
  height: 22px;
  border-radius: 5px;
  border: none;
  background: transparent;
  color: var(--text-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.search-clear:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.filter-cluster {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.toolbar-select {
  width: 132px;
}

.toolbar-select-sm {
  width: 108px;
}

.toolbar-select-md {
  width: 136px;
}

.toolbar-sep {
  width: 1px;
  height: 20px;
  background: var(--border-strong);
}

.view-toggle {
  display: inline-flex;
  padding: 2px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
}

.toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 26px;
  background: transparent;
  border: none;
  border-radius: 5px;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast);
}

.toggle-btn:hover {
  color: var(--text-primary);
}

.toggle-btn.active {
  background: var(--bg-active-pill);
  color: var(--accent);
  box-shadow: var(--shadow-pill);
}

.toolbar-refresh {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-xs);
}

/* 面包屑 */
.breadcrumb {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 5px 8px;
  margin-bottom: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  background: transparent;
  border: none;
  border-radius: var(--radius-xs);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.breadcrumb-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.breadcrumb-separator {
  color: var(--text-tertiary);
}

/* 分区标题 */
.section-kicker {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-tertiary);
  margin-bottom: 10px;
}

/* 紧凑文件夹条 */
.folder-section {
  margin-bottom: 22px;
}

.folder-strip {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 12px;
}

.folder-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast);
}

.folder-pill:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.folder-pill-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--warning-light);
  color: var(--warning);
  flex-shrink: 0;
}

.folder-pill-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: 550;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.folder-pill-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.folder-pill:hover .folder-pill-actions {
  opacity: 1;
}

/* 图片网格 */
.file-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 14px;
}

.file-card {
  overflow: hidden;
  cursor: pointer;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast);
}

.file-card:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.file-card--selected {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-ring);
}

.file-preview {
  position: relative;
  aspect-ratio: 4 / 3;
  background-color: var(--bg-tertiary);
  background-image:
    linear-gradient(45deg, var(--border) 25%, transparent 25%),
    linear-gradient(-45deg, var(--border) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--border) 75%),
    linear-gradient(-45deg, transparent 75%, var(--border) 75%);
  background-size: 14px 14px;
  background-position: 0 0, 0 7px, 7px -7px, -7px 0;
  overflow: hidden;
}

.file-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.32s cubic-bezier(0.2, 0, 0, 1);
}

.file-card:hover .file-image {
  transform: scale(1.03);
}

.file-icon-large {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: var(--bg-tertiary);
}

/* 卡片顶部选择圆点与渠道标签 */
.file-top-bar {
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}

.select-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(4px);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--transition-fast), background var(--transition-fast), border-color var(--transition-fast);
}

.file-card:hover .select-dot,
.select-dot.checked {
  opacity: 1;
}

.select-dot.checked {
  background: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 2px 6px rgba(15, 124, 255, 0.45);
}

.preview-channel-tag {
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.56);
  backdrop-filter: blur(6px);
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 500;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.file-card:hover .preview-channel-tag {
  opacity: 1;
}

/* 底部悬浮毛玻璃操作条 */
.file-action-dock {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 4px;
  border-radius: 10px;
  background: rgba(17, 24, 39, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  opacity: 0;
  transform: translateY(6px);
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}

.file-card:hover .file-action-dock {
  opacity: 1;
  transform: translateY(0);
}

.dock-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.dock-btn:hover {
  background: rgba(255, 255, 255, 0.16);
  color: #FFFFFF;
}

.dock-btn-danger:hover {
  background: rgba(239, 68, 68, 0.85);
  color: #FFFFFF;
}

.file-info {
  padding: 10px 12px 11px;
  border-top: 1px solid var(--border);
}

.file-name {
  font-size: 13px;
  font-weight: 550;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 3px;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--text-tertiary);
}

.file-size {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.file-dot {
  opacity: 0.5;
}

/* 列表视图 */
.file-list {
  overflow: hidden;
}

.list-header {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-tertiary);
  letter-spacing: 0.03em;
}

.list-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.list-item:last-child {
  border-bottom: none;
}

.list-item:hover {
  background: var(--bg-hover);
}

.list-item--selected {
  background: var(--accent-light);
}

.list-col {
  display: flex;
  align-items: center;
}

.list-col-check {
  width: 34px;
  flex-shrink: 0;
}

.list-col-name {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-primary);
}

.list-col-size {
  width: 88px;
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.list-col-channel {
  width: 112px;
  flex-shrink: 0;
}

.list-col-time {
  width: 116px;
  flex-shrink: 0;
  font-size: 12.5px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.list-col-actions {
  width: 124px;
  flex-shrink: 0;
  display: flex;
  gap: 2px;
  justify-content: flex-end;
}

.checkbox {
  width: 15px;
  height: 15px;
  accent-color: var(--accent);
  cursor: pointer;
}

/* 底部悬浮批量操作栏 */
.floating-batch-dock {
  position: fixed;
  left: calc(50% + var(--sidebar-width, 0px) / 2);
  bottom: 60px;
  transform: translateX(-50%);
  z-index: 950;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px 7px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
}

.batch-count-pill {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.batch-dock-sep {
  width: 1px;
  height: 18px;
  background: var(--border-strong);
  margin: 0 4px;
}

.dock-slide-enter-active,
.dock-slide-leave-active {
  transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.dock-slide-enter-from,
.dock-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, 14px);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 58px 24px;
  text-align: center;
}

.empty-icon {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 15px;
  margin-bottom: 16px;
  color: var(--text-tertiary);
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 6px;
}

.empty-text {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 20px;
}

.load-more {
  display: flex;
  justify-content: center;
  padding: 24px 0 8px;
}

/* 文件夹树 */
.folder-tree {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
  padding: 4px;
}

.folder-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-xs);
  cursor: pointer;
  font-size: 13px;
  color: var(--text-primary);
  transition: background var(--transition-fast);
}

.folder-item:hover {
  background: var(--bg-hover);
}

.folder-item.active {
  background: var(--accent-light);
  color: var(--accent);
}

/* 骨架屏 */
.file-card-skeleton {
  overflow: hidden;
}

.skeleton-image {
  aspect-ratio: 4 / 3;
  background: var(--bg-tertiary);
  animation: pulse 1.5s infinite;
}

.skeleton-body {
  padding: 10px 12px 12px;
}

.skeleton-text {
  height: 13px;
  margin-bottom: 7px;
  background: var(--bg-tertiary);
  border-radius: 4px;
  animation: pulse 1.5s infinite;
}

.skeleton-text.short {
  width: 55%;
  margin-bottom: 0;
}

.list-loading {
  display: flex;
  justify-content: center;
  padding: 32px;
}

.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid var(--border-strong);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left,
  .toolbar-right {
    width: 100%;
  }

  .search-box {
    max-width: none;
  }

  .filter-cluster {
    flex: 1;
    width: 100%;
  }

  .toolbar-select,
  .toolbar-select-sm,
  .toolbar-select-md {
    flex: 1;
    max-width: none;
    min-width: 0;
  }

  .toolbar-sep {
    display: none;
  }

  .folder-strip {
    grid-template-columns: 1fr;
  }

  .folder-pill-actions {
    opacity: 1;
  }

  .file-grid {
    grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
  }

  .floating-batch-dock {
    width: calc(100% - 24px);
    justify-content: space-between;
    flex-wrap: wrap;
    bottom: 14px;
  }

  .list-col-size,
  .list-col-time {
    display: none;
  }

  .list-col-actions {
    width: 104px;
  }
}
</style>
