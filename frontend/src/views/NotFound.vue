<template>
  <div class="not-found-page">
    <div class="not-found-card ui-card">
      <span class="ui-badge ui-badge--accent code-badge">404 NOT FOUND</span>
      <h1 class="not-found-title">页面未找到</h1>
      <p class="not-found-desc">你访问的页面不存在或已被移除，请返回工作台继续操作。</p>
      <router-link to="/" class="btn-primary">
        <v-icon size="16">mdi-home</v-icon>
        返回首页
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.not-found-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 64px 16px 28px;
  background:
    radial-gradient(560px 300px at 50% 0%, rgba(15, 124, 255, 0.1), transparent 70%),
    var(--bg-primary);
}

.not-found-card {
  width: 100%;
  max-width: 420px;
  padding: 36px 28px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.code-badge {
  font-family: var(--font-mono);
  letter-spacing: 0.06em;
  margin-bottom: 16px;
}

.not-found-title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.not-found-desc {
  font-size: 13.5px;
  color: var(--text-secondary);
  margin: 0 0 24px;
  line-height: 1.6;
}
</style>
