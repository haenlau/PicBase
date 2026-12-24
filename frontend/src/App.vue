<template>
  <v-app>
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

    <!-- 标准后台布局 -->
    <template v-else>
      <v-navigation-drawer
        v-model="drawer"
        :rail="isDesktop && rail"
        :permanent="isDesktop"
        :temporary="!isDesktop"
        :width="244"
        :rail-width="68"
        class="app-sidebar"
      >
        <!-- Logo 区域 -->
        <div class="sidebar-header" :class="{ 'is-rail': isDesktop && rail }">
          <router-link to="/" class="brand-link">
            <div class="logo-icon">
              <v-icon size="19">mdi-cloud-upload</v-icon>
            </div>
            <div v-if="!(isDesktop && rail)" class="logo-copy">
              <span class="logo-text">PicBase</span>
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
          <div v-for="group in navGroups" :key="group.title" class="nav-group">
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
              <v-icon size="19" class="nav-icon">{{ item.icon }}</v-icon>
              <span v-if="!(isDesktop && rail)" class="nav-label">{{ item.label }}</span>
            </router-link>
          </div>
        </nav>

        <!-- 底部操作 -->
        <div class="sidebar-footer">
          <button
            type="button"
            class="nav-item nav-item-btn"
            :class="{ 'is-rail': isDesktop && rail }"
            :title="isDesktop && rail ? (isDark ? '浅色模式' : '深色模式') : undefined"
            @click="toggleTheme"
          >
            <v-icon size="19" class="nav-icon">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
            <span v-if="!(isDesktop && rail)" class="nav-label">{{ isDark ? '浅色模式' : '深色模式' }}</span>
          </button>

          <button
            v-if="isLoggedIn"
            type="button"
            class="nav-item nav-item-btn nav-item-logout"
            :class="{ 'is-rail': isDesktop && rail }"
            :title="isDesktop && rail ? '退出登录' : undefined"
            @click="handleLogout"
          >
            <v-icon size="19" class="nav-icon">mdi-logout</v-icon>
            <span v-if="!(isDesktop && rail)" class="nav-label">退出登录</span>
          </button>
          <router-link
            v-else
            to="/login"
            class="nav-item"
            :class="{ 'is-rail': isDesktop && rail }"
            :title="isDesktop && rail ? '登录' : undefined"
          >
            <v-icon size="19" class="nav-icon">mdi-login</v-icon>
            <span v-if="!(isDesktop && rail)" class="nav-label">登录</span>
          </router-link>
        </div>
      </v-navigation-drawer>

      <!-- 顶部应用栏（移动端） -->
      <v-app-bar v-if="!isDesktop" elevation="0" height="56" class="mobile-bar">
        <button type="button" class="btn-icon btn-icon-ghost ml-2" @click="drawer = !drawer">
          <v-icon size="20">mdi-menu</v-icon>
        </button>
        <div class="mobile-brand">
          <div class="logo-icon logo-icon-sm">
            <v-icon size="15">mdi-cloud-upload</v-icon>
          </div>
          <span class="mobile-title">PicBase</span>
        </div>
        <v-spacer />
        <button type="button" class="btn-icon btn-icon-ghost mr-2" @click="toggleTheme">
          <v-icon size="19">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
        </button>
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

const navGroups = [
  {
    title: '工作台',
    items: [
      { path: '/', icon: 'mdi-cloud-upload-outline', label: '上传文件' },
      { path: '/files', icon: 'mdi-folder-outline', label: '文件管理' }
    ]
  },
  {
    title: '系统与文档',
    items: [
      { path: '/channels', icon: 'mdi-cloud-outline', label: '渠道配置' },
      { path: '/settings', icon: 'mdi-cog-outline', label: '安全设置' },
      { path: '/help', icon: 'mdi-help-circle-outline', label: '配置说明' }
    ]
  }
]

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDark.value = true
    theme.global.name.value = 'darkTheme'
    document.documentElement.setAttribute('data-theme', 'dark')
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

function toggleTheme() {
  isDark.value = !isDark.value
  theme.global.name.value = isDark.value ? 'darkTheme' : 'lightTheme'
  document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : '')
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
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
  backdrop-filter: blur(10px);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 16px 14px;
  border-bottom: 1px solid var(--border);
  min-height: 64px;
}

.sidebar-header.is-rail {
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  padding: 14px 8px;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 11px;
  text-decoration: none;
  min-width: 0;
}

.logo-icon {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--air1-blue), var(--air1-cyan));
  color: #FFFFFF;
  border-radius: 9px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(15, 124, 255, 0.28);
}

.logo-icon-sm {
  width: 28px;
  height: 28px;
  border-radius: 7px;
}

.logo-copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.logo-text {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--text-primary);
}

.logo-kicker {
  font-size: 11px;
  color: var(--text-tertiary);
  letter-spacing: 0.01em;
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
  gap: 2px;
}

.nav-group-label {
  padding: 0 10px 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-tertiary);
}

.nav-item {
  position: relative;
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
  transition: background var(--transition-fast), color var(--transition-fast);
}

.nav-item.is-rail {
  justify-content: center;
  padding: 0;
}

.nav-item-btn {
  border: none;
  background: transparent;
  font-family: inherit;
  text-align: left;
}

.nav-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--accent-light);
  color: var(--accent);
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--accent);
}

.nav-item.is-rail.active::before {
  display: none;
}

.nav-icon {
  flex-shrink: 0;
  opacity: 0.9;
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
  gap: 2px;
}

.nav-item-logout:hover {
  color: var(--error);
  background: var(--error-light);
}

.mobile-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 8px;
}

.mobile-title {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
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
  padding: 16px var(--space-xl) 22px;
  color: var(--text-tertiary);
  font-size: 12px;
}

.footer-dot {
  opacity: 0.6;
}
</style>
