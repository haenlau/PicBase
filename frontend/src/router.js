import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Upload',
    component: () => import('./views/Upload.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('./views/Login.vue')
  },
  {
    path: '/files',
    name: 'Files',
    component: () => import('./views/Files.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/channels',
    name: 'Channels',
    component: () => import('./views/Channels.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('./views/Settings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/help',
    name: 'Help',
    component: () => import('./views/Help.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('./views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// 路由守卫 - 检查登录状态
router.beforeEach(async (to, from, next) => {
  // 登录页面不需要认证
  if (to.path === '/login') {
    next()
    return
  }
  
  // 404页面不需要认证
  if (to.name === 'NotFound') {
    next()
    return
  }
  
  // 帮助页面不需要认证
  if (to.path === '/help') {
    next()
    return
  }
  
  // 其他页面需要认证
  try {
    const res = await fetch('/api/auth/sessionCheck')
    const data = await res.json()
    
    if (data.valid) {
      next()
    } else {
      next('/login')
    }
  } catch {
    next('/login')
  }
})

export default router
