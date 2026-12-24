<template>
  <v-app :style="appLayoutStyle">
    <!-- 独立页面模式（登录 / 404） -->
    <template v-if="isStandalonePage">
      <button
        class="floating-theme-btn btn-icon"
        type="button"
        :title="isDark ? '切换浅色模式' : '切换深色模式'"
        @click="toggleTheme"
      >
        <v-icon size="18">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
      </button>
      <v-main class="standalone-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </v-main>
    </template>

    <!-- 标准工作台布局 -->
    <template v-else>
      <v-navigation-drawer
        v-model="drawer"
        :rail="isDesktop && rail"
        :permanent="isDesktop"
        :temporary="!isDesktop"
        :width="248"
        :rail-width="68"
        class="app-sidebar"
      >
        <!-- Logo 区域 -->
        <div class="sidebar-header" :class="{ 'is-rail': isDesktop && rail }">
          <router-link to="/" class="brand-link">
            <div class="logo-icon">
              <v-icon size="18">mdi-cloud-upload</v-icon>
            </div>
            <div v-if="!(isDesktop && rail)" class="logo-copy">
              <div class="logo-title-row">
                <span class="logo-text">PicBase</span>
                <span class="logo-version">v3</span>
              </div>
              <span class="logo-kicker">Air1 Quick Tools</span>
            </div>
          </router-link>
          <button
            v-if="isDesktop"
            type="button"
            class="rail-toggle"
            :title="rail ? '展开侧边栏' : '收起侧边栏'"
            @click="rail = !rail"
          >
            <v-icon size="16">{{ rail ? 'mdi-chevron-right' : 'mdi-chevron-left' }}</v-icon>
          </button>
        </div>

        <!-- 导航菜单 -->
        <nav class="sidebar-nav">
          <div
            v-for="(group, gIdx) in navGroups"
            :key="group.title"
            class="nav-group"
            :class="{ 'is-rail-divided': isDesktop && rail && gIdx > 0 }"
          >
            <div v-if="!(isDesktop && rail)" class="nav-group-label">{{ group.title }}</div>
            <router-link
              v-for="item in group.items"
              :key="item.path"
              :to="item.path"
              class="nav-item"
              :class="{ active: isActive(item.path), 'is-rail': isDesktop && rail }"
              :title="isDesktop && rail ? item.label : undefined"
              @click="handleNavClick"
            >
              <v-icon size="18" class="nav-icon">{{ item.icon }}</v-icon>
              <span v-if="!(isDesktop && rail)" class="nav-label">{{ item.label }}</span>
            </router-link>
          </div>
        </nav>

        <!-- 底部操作 -->
        <div class="sidebar-footer">
          <!-- 展开态：分段主题开关 -->
          <div v-if="!(isDesktop && rail)" class="theme-segment" role="group" aria-label="外观模式">
            <button
              type="button"
              class="theme-segment-btn"
              :class="{ active: !isDark }"
              @click="setTheme(false)"
            >
              <v-icon size="14">mdi-weather-sunny</v-icon>
              <span>浅色</span>
            </button>
            <button
              type="button"
              class="theme-segment-btn"
              :class="{ active: isDark }"
              @click="setTheme(true)"
            >
              <v-icon size="14">mdi-weather-night</v-icon>
              <span>深色</span>
            </button>
          </div>
          <!-- 收起态：单图标按钮 -->
          <button
            v-else
            type="button"
            class="nav-item nav-item-btn is-rail"
            :title="isDark ? '切换浅色模式' : '切换深色模式'"
            @click="toggleTheme"
          >
            <v-icon size="18" class="nav-icon">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
          </button>

          <button
            v-if="isLoggedIn"
            type="button"
            class="nav-item nav-item-btn nav-item-logout"
            :class="{ 'is-rail': isDesktop && rail }"
            :title="isDesktop && rail ? '退出登录' : undefined"
            @click="handleLogout"
          >
            <v-icon size="18" class="nav-icon">mdi-logout</v-icon>
            <span v-if="!(isDesktop && rail)" class="nav-label">退出登录</span>
          </button>
          <router-link
            v-else
            to="/login"
            class="nav-item"
            :class="{ 'is-rail': isDesktop && rail }"
            :title="isDesktop && rail ? '登录' : undefined"
          >
            <v-icon size="18" class="nav-icon">mdi-login</v-icon>
            <span v-if="!(isDesktop && rail)" class="nav-label">登录管理</span>
          </router-link>
        </div>
      </v-navigation-drawer>

      <!-- 顶部栏（桌面为通透面包屑条，移动端带菜单按钮） -->
      <v-app-bar elevation="0" height="54" class="workspace-topbar">
        <div class="topbar-inner">
          <div class="topbar-left">
            <button v-if="!isDesktop" type="button" class="btn-icon btn-icon-sm btn-icon-ghost" @click="drawer = !drawer">
              <v-icon size="19">mdi-menu</v-icon>
            </button>
            <div class="topbar-crumb">
              <span class="crumb-root">PicBase</span>
              <v-icon size="14" class="crumb-sep">mdi-chevron-right</v-icon>
              <span class="crumb-current">{{ currentNavLabel }}</span>
            </div>
          </div>
          <div class="topbar-right">
            <router-link v-if="route.path !== '/'" to="/" class="btn-primary btn-sm topbar-upload-btn">
              <v-icon size="14">mdi-cloud-upload</v-icon>
              <span>上传图片</span>
            </router-link>
            <button
              v-if="!isDesktop"
              type="button"
              class="btn-icon btn-icon-sm btn-icon-ghost"
              :title="isDark ? '切换浅色模式' : '切换深色模式'"
              @click="toggleTheme"
            >
              <v-icon size="18">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
            </button>
          </div>
        </div>
      </v-app-bar>

      <!-- 主内容区 -->
      <v-main class="main-layout">
        <div class="main-content">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
        <footer class="app-footer">
          <span>Part of Air1 Quick Tools</span>
          <span class="footer-dot">·</span>
          <span>Powered by Cloudflare</span>
        </footer>
      </v-main>
    </template>
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTheme } from 'vuetify'

const router = useRouter()
const route = useRoute()
const theme = useTheme()
const isDark = ref(false)
const isLoggedIn = ref(false)
const isDesktop = ref(true)
const drawer = ref(true)
const rail = ref(false)

const isStandalonePage = computed(() => route.name === 'Login' || route.name === 'NotFound')

const appLayoutStyle = computed(() => ({
  '--sidebar-width': !isStandalonePage.value && isDesktop.value ? (rail.value ? '68px' : '248px') : '0px'
}))

const navGroups = [
  {
    title: '工作台',
    items: [
      { path: '/', icon: 'mdi-cloud-upload-outline', label: '上传文件' },
      { path: '/files', icon: 'mdi-folder-outline', label: '文件管理' }
    ]
  },
  {
    title: '配置与文档',
    items: [
      { path: '/channels', icon: 'mdi-cloud-outline', label: '渠道配置' },
      { path: '/settings', icon: 'mdi-cog-outline', label: '安全设置' },
      { path: '/help', icon: 'mdi-help-circle-outline', label: '配置说明' }
    ]
  }
]

const currentNavLabel = computed(() => {
  for (const group of navGroups) {
    const match = group.items.find(item => item.path === route.path)
    if (match) return match.label
  }
  return '工作台'
})

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    setTheme(true, false)
  }

  checkAuth()
  handleResize()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

async function checkAuth() {
  try {
    const res = await fetch('/api/auth/sessionCheck')
    const data = await res.json()
    isLoggedIn.value = data.valid
  } catch {
    isLoggedIn.value = false
  }
}

function handleResize() {
  const desktop = window.innerWidth >= 1024
  isDesktop.value = desktop
  if (desktop) {
    drawer.value = true
    rail.value = window.innerWidth < 1280
  } else {
    drawer.value = false
    rail.value = false
  }
}

function handleNavClick() {
  if (!isDesktop.value) {
    drawer.value = false
  }
}

function isActive(path) {
  return route.path === path
}

function setTheme(dark, persist = true) {
  isDark.value = dark
  theme.global.name.value = dark ? 'darkTheme' : 'lightTheme'
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : '')
  if (persist) {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }
}

function toggleTheme() {
  setTheme(!isDark.value)
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' })
  isLoggedIn.value = false
  router.push('/login')
}

router.afterEach(() => {
  checkAuth()
})
</script>

<style scoped>
.standalone-main {
  min-height: 100vh;
}

.floating-theme-btn {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 20;
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
}

/* Sidebar */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  height: 54px;
  border-bottom: 1px solid var(--border);
}

.sidebar-header.is-rail {
  height: auto;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  padding: 12px 8px;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  min-width: 0;
}

.logo-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1A84FF, #00A6FF);
  color: #FFFFFF;
  border-radius: 9px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(15, 124, 255, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.logo-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.logo-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.logo-text {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--text-primary);
}

.logo-version {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--accent-light);
  color: var(--accent);
}

.logo-kicker {
  font-size: 11px;
  color: var(--text-tertiary);
  line-height: 1.2;
}

.rail-toggle {
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-xs);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-tertiary);
  cursor: pointer;
  flex-shrink: 0;
  transition: background var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast);
}

.rail-toggle:hover {
  background: var(--bg-hover);
  border-color: var(--border);
  color: var(--text-primary);
}

.sidebar-nav {
  padding: 14px 10px;
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.nav-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.nav-group.is-rail-divided {
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.nav-group-label {
  padding: 0 10px 5px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-tertiary);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  text-decoration: none;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 500;
  border: 1px solid transparent;
  transition: background var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast), border-color var(--transition-fast);
}

.nav-item.is-rail {
  justify-content: center;
  padding: 0;
}

.nav-item-btn {
  background: transparent;
  font-family: inherit;
  text-align: left;
}

.nav-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--bg-active-pill);
  color: var(--text-primary);
  box-shadow: var(--shadow-pill);
}

.nav-item.active .nav-icon {
  color: var(--accent);
}

.nav-icon {
  flex-shrink: 0;
}

.nav-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-footer {
  padding: 10px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.theme-segment {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3px;
  padding: 3px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.theme-segment-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--text-tertiary);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast);
}

.theme-segment-btn:hover {
  color: var(--text-primary);
}

.theme-segment-btn.active {
  background: var(--bg-active-pill);
  color: var(--text-primary);
  box-shadow: var(--shadow-pill);
}

.nav-item-logout:hover {
  color: var(--error);
  background: var(--error-light);
}

/* Workspace Topbar */
.topbar-inner {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 24px;
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.topbar-crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.crumb-root {
  color: var(--text-tertiary);
  font-weight: 500;
}

.crumb-sep {
  color: var(--text-tertiary);
  opacity: 0.7;
}

.crumb-current {
  color: var(--text-primary);
  font-weight: 600;
}

.main-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1 0 auto;
  min-width: 0;
}

.app-footer {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 24px 24px;
  color: var(--text-tertiary);
  font-size: 12px;
}

.footer-dot {
  opacity: 0.6;
}

@media (max-width: 1023px) {
  .topbar-inner {
    padding: 0 12px;
  }
}
</style>
