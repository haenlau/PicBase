<template>
  <div class="login-page">
    <div class="login-backdrop" aria-hidden="true"></div>
    <div class="login-shell">
      <div class="login-card ui-card">
        <div class="login-header">
          <div class="login-logo">
            <v-icon size="26" color="white">mdi-cloud-upload</v-icon>
          </div>
          <h1 class="login-title">PicBase</h1>
          <p class="login-subtitle">登录管理员账号以管理图片与存储渠道</p>
        </div>

        <form class="login-form" @submit.prevent="handleLogin">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input
              v-model="username"
              type="text"
              class="form-input"
              placeholder="请输入用户名"
              autocomplete="username"
            />
          </div>

          <div class="form-group">
            <label class="form-label">密码</label>
            <div class="password-input">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-input"
                placeholder="请输入密码"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="password-toggle"
                :title="showPassword ? '隐藏密码' : '显示密码'"
                @click="showPassword = !showPassword"
              >
                <v-icon size="17">{{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
              </button>
            </div>
          </div>

          <div v-if="error" class="error-message">
            <v-icon size="16">mdi-alert-circle</v-icon>
            <span>{{ error }}</span>
          </div>

          <button
            type="submit"
            class="btn-primary login-btn"
            :disabled="loading"
          >
            <v-icon v-if="loading" size="17" class="spinning">mdi-loading</v-icon>
            <span>{{ loading ? '登录中...' : '登录' }}</span>
          </button>
        </form>
      </div>

      <p class="login-footer">Part of Air1 Quick Tools · Powered by Cloudflare</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'

const router = useRouter()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  if (!username.value || !password.value) {
    error.value = '请输入用户名和密码'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const data = await api.post('/api/auth/adminLogin', {
      username: username.value,
      password: password.value
    })

    if (data.success) {
      router.push('/')
    } else {
      error.value = data.error || '登录失败'
    }
  } catch (err) {
    error.value = err.message || '网络错误，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 64px 16px 28px;
  background: var(--bg-primary);
  overflow: hidden;
}

.login-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(640px 360px at 50% -10%, rgba(15, 124, 255, 0.14), transparent 70%),
    radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0);
  background-size: 100% 100%, 24px 24px;
}

.login-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 396px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.login-card {
  width: 100%;
  padding: 32px 28px 28px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.login-header {
  text-align: center;
  margin-bottom: 24px;
}

.login-logo {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--air1-blue), var(--air1-cyan));
  border-radius: 13px;
  margin: 0 auto 14px;
  box-shadow: 0 6px 18px rgba(15, 124, 255, 0.3);
}

.login-title {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin: 0 0 6px;
}

.login-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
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

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 16px;
  background: var(--error-light);
  border: 1px solid var(--error-border);
  border-radius: var(--radius-sm);
  color: var(--error);
  font-size: 13px;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  margin-top: 4px;
}

.login-footer {
  font-size: 12px;
  color: var(--text-tertiary);
  margin: 0;
}
</style>
