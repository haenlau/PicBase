<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">配置说明</h1>
        <p class="page-subtitle">快速完成 Cloudflare 存储与数据库绑定，并接入 API 自动传图</p>
      </div>
      <a
        href="https://dash.cloudflare.com"
        target="_blank"
        rel="noopener"
        class="btn-secondary btn-sm"
      >
        <v-icon size="14">mdi-cloud</v-icon>
        <span>打开 Cloudflare Dashboard</span>
      </a>
    </div>

    <!-- 顶部 3 步快速总览条 -->
    <section class="overview-strip">
      <button
        type="button"
        class="overview-card ui-card"
        :class="{ active: activeGuide === 'r2' }"
        @click="activeGuide = 'r2'"
      >
        <div class="overview-top">
          <span class="overview-index">01</span>
          <span class="ui-badge ui-badge--success">必须</span>
        </div>
        <h3 class="overview-title">Cloudflare R2 存储桶</h3>
        <p class="overview-desc">托管图片文件本体，绑定变量 <code class="inline-code">img_r2</code></p>
      </button>

      <button
        type="button"
        class="overview-card ui-card"
        :class="{ active: activeGuide === 'd1' || activeGuide === 'kv' }"
        @click="activeGuide = 'd1'"
      >
        <div class="overview-top">
          <span class="overview-index">02</span>
          <span class="ui-badge ui-badge--success">必须（二选一）</span>
        </div>
        <h3 class="overview-title">D1 数据库或 KV</h3>
        <p class="overview-desc">存储索引与配置，变量 <code class="inline-code">img_d1</code> 或 <code class="inline-code">img_url</code></p>
      </button>

      <button
        type="button"
        class="overview-card ui-card"
        :class="{ active: activeGuide === 'api' }"
        @click="activeGuide = 'api'"
      >
        <div class="overview-top">
          <span class="overview-index">03</span>
          <span class="ui-badge ui-badge--accent">可选扩展</span>
        </div>
        <h3 class="overview-title">API 传图与第三方渠道</h3>
        <p class="overview-desc">签发 Bearer Token 调用 <code class="inline-code">POST /upload</code></p>
      </button>
    </section>

    <!-- 交互式配置指南主卡片 -->
    <section class="guide-hub ui-card">
      <div class="guide-tabs-bar" role="tablist" aria-label="配置指南分类">
        <button
          v-for="tab in guideTabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeGuide === tab.id"
          class="guide-tab"
          :class="{ active: activeGuide === tab.id }"
          @click="activeGuide = tab.id"
        >
          <v-icon size="16">{{ tab.icon }}</v-icon>
          <span>{{ tab.label }}</span>
          <span v-if="tab.tag" class="tab-tag">{{ tab.tag }}</span>
        </button>
      </div>

      <!-- R2 指南 -->
      <div v-if="activeGuide === 'r2'" class="guide-panel guide-split">
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-num">1</div>
            <div class="timeline-body">
              <h3 class="timeline-title">创建 R2 存储桶</h3>
              <p class="timeline-text">
                进入 <a href="https://dash.cloudflare.com" target="_blank" rel="noopener">Cloudflare Dashboard</a>，在左侧选择 <strong>R2</strong> → <strong>创建存储桶</strong>，输入名称（如 <code class="inline-code">picbase</code>）并选择地区后创建。
              </p>
            </div>
          </div>

          <div class="timeline-item">
            <div class="timeline-num">2</div>
            <div class="timeline-body">
              <h3 class="timeline-title">进入 Pages 函数设置</h3>
              <p class="timeline-text">
                打开你的 <strong>Pages 项目</strong>，依次进入 <strong>设置</strong> → <strong>函数</strong>，找到 <strong>R2 存储桶绑定</strong> 区域并点击 <strong>添加绑定</strong>。
              </p>
            </div>
          </div>

          <div class="timeline-item">
            <div class="timeline-num">3</div>
            <div class="timeline-body">
              <h3 class="timeline-title">填写绑定变量名</h3>
              <p class="timeline-text">
                将变量名称严格设为 <code class="inline-code">img_r2</code>，在下拉列表中选择刚创建的 R2 存储桶。
              </p>
            </div>
          </div>

          <div class="timeline-item">
            <div class="timeline-num">4</div>
            <div class="timeline-body">
              <h3 class="timeline-title">保存并重新部署</h3>
              <p class="timeline-text">
                保存绑定配置后，进入 <strong>部署</strong> 页面触发一次 <strong>重新部署</strong>，随后可在「渠道配置」确认已绑定状态。
              </p>
            </div>
          </div>
        </div>

        <aside class="spec-card">
          <h4 class="spec-title">绑定参数速查</h4>
          <div class="spec-rows">
            <div class="spec-row">
              <span class="spec-key">绑定类型</span>
              <span class="spec-val">R2 存储桶</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">变量名称</span>
              <button type="button" class="copy-pill" @click="copyText('img_r2')">
                <code>img_r2</code>
                <v-icon size="13">{{ copiedKey === 'img_r2' ? 'mdi-check' : 'mdi-link-variant' }}</v-icon>
              </button>
            </div>
            <div class="spec-row">
              <span class="spec-key">用途</span>
              <span class="spec-val">存放上传的图片文件</span>
            </div>
          </div>
          <div class="spec-callout">
            <v-icon size="15">mdi-check-circle-outline</v-icon>
            <span>绑定完成后，点击变量名即可一键复制。</span>
          </div>
        </aside>
      </div>

      <!-- D1 指南 -->
      <div v-else-if="activeGuide === 'd1'" class="guide-panel guide-split">
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-num">1</div>
            <div class="timeline-body">
              <h3 class="timeline-title">创建 D1 数据库</h3>
              <p class="timeline-text">
                进入 Cloudflare Dashboard → <strong>Workers 和 Pages</strong> → <strong>D1</strong>，点击 <strong>创建数据库</strong>（如命名为 <code class="inline-code">picbase-db</code>）。
              </p>
            </div>
          </div>

          <div class="timeline-item">
            <div class="timeline-num">2</div>
            <div class="timeline-body">
              <h3 class="timeline-title">绑定到 Pages 项目</h3>
              <p class="timeline-text">
                进入你的 <strong>Pages 项目</strong> → <strong>设置</strong> → <strong>函数</strong> → <strong>D1 数据库绑定</strong>，点击 <strong>添加绑定</strong>。
              </p>
            </div>
          </div>

          <div class="timeline-item">
            <div class="timeline-num">3</div>
            <div class="timeline-body">
              <h3 class="timeline-title">设置变量名并重新部署</h3>
              <p class="timeline-text">
                变量名称填写 <code class="inline-code">img_d1</code>，关联刚创建的数据库，保存后重新部署即可生效。
              </p>
            </div>
          </div>
        </div>

        <aside class="spec-card">
          <h4 class="spec-title">绑定参数速查</h4>
          <div class="spec-rows">
            <div class="spec-row">
              <span class="spec-key">绑定类型</span>
              <span class="spec-val">D1 SQLite 数据库</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">变量名称</span>
              <button type="button" class="copy-pill" @click="copyText('img_d1')">
                <code>img_d1</code>
                <v-icon size="13">{{ copiedKey === 'img_d1' ? 'mdi-check' : 'mdi-link-variant' }}</v-icon>
              </button>
            </div>
            <div class="spec-row">
              <span class="spec-key">用途</span>
              <span class="spec-val">文件元数据、配置、会话</span>
            </div>
          </div>
          <div class="spec-callout">
            <v-icon size="15">mdi-information</v-icon>
            <span>推荐优先使用 D1，已配置 D1 时无需再绑定 KV。</span>
          </div>
        </aside>
      </div>

      <!-- KV 指南 -->
      <div v-else-if="activeGuide === 'kv'" class="guide-panel guide-split">
        <div>
          <h3 class="panel-heading">KV 与 D1 对比</h3>
          <div class="kv-table-wrap">
            <table class="mini-table">
              <thead>
                <tr>
                  <th>特性</th>
                  <th>KV 存储</th>
                  <th>D1 数据库</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>数据结构</th>
                  <td>键值对</td>
                  <td>关系型数据库</td>
                </tr>
                <tr>
                  <th>检索能力</th>
                  <td>基础前缀遍历</td>
                  <td>完整 SQL 查询</td>
                </tr>
                <tr>
                  <th>适用场景</th>
                  <td>轻量图床 / 简单配置</td>
                  <td>大量文件检索与管理</td>
                </tr>
                <tr>
                  <th>推荐程度</th>
                  <td><span class="ui-badge ui-badge--neutral">备选</span></td>
                  <td><span class="ui-badge ui-badge--success">推荐</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <aside class="spec-card">
          <h4 class="spec-title">KV 配置步骤</h4>
          <ol class="compact-steps">
            <li>在 Cloudflare Dashboard 进入 <strong>Workers 和 Pages</strong> → <strong>KV</strong> 创建命名空间（如 <code class="inline-code">picbase-kv</code>）。</li>
            <li>打开 Pages 项目 → <strong>设置</strong> → <strong>函数</strong> → <strong>KV 命名空间绑定</strong>。</li>
            <li>
              添加绑定变量名
              <button type="button" class="copy-pill copy-pill-inline" @click="copyText('img_url')">
                <code>img_url</code>
                <v-icon size="12">{{ copiedKey === 'img_url' ? 'mdi-check' : 'mdi-link-variant' }}</v-icon>
              </button>
              并重新部署。
            </li>
          </ol>
        </aside>
      </div>

      <!-- API 传图指南 -->
      <div v-else class="guide-panel guide-api-layout">
        <div class="api-spec-col">
          <h3 class="panel-heading">接口规范</h3>
          <p class="panel-desc">先在「安全设置」创建拥有 <code class="inline-code">upload</code> 权限的 API Token（明文仅展示一次）。</p>

          <div class="kv-table-wrap">
            <table class="mini-table">
              <tbody>
                <tr>
                  <th>请求地址</th>
                  <td><code class="inline-code">POST /upload</code></td>
                </tr>
                <tr>
                  <th>认证头</th>
                  <td><code class="inline-code">Authorization: Bearer imgbed_xxx</code></td>
                </tr>
                <tr>
                  <th>文件字段</th>
                  <td><code class="inline-code">file</code>（multipart/form-data）</td>
                </tr>
                <tr>
                  <th>上传目录</th>
                  <td><code class="inline-code">uploadFolder</code> 可选；留空或 <code class="inline-code">/</code> 为根目录，如 <code class="inline-code">album/2026</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="terminal-card">
          <div class="terminal-header">
            <div class="terminal-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <span class="terminal-title">cURL 上传示例</span>
            <button type="button" class="copy-code-btn" @click="copyText(curlExample, 'curl')">
              <v-icon size="13">{{ copiedKey === 'curl' ? 'mdi-check' : 'mdi-link-variant' }}</v-icon>
              <span>{{ copiedKey === 'curl' ? '已复制' : '复制命令' }}</span>
            </button>
          </div>
          <pre class="terminal-body"><code>{{ curlExample }}</code></pre>
        </div>
      </div>
    </section>

    <!-- 常见问题 -->
    <section class="faq-card ui-card">
      <div class="faq-header">
        <div class="faq-title-row">
          <v-icon size="17" color="warning">mdi-frequently-asked-questions</v-icon>
          <h2 class="faq-title">常见问题</h2>
        </div>
        <span class="faq-sub">排查上传失败、图片访问异常与重置密码</span>
      </div>

      <div class="faq-list">
        <div v-for="(faq, idx) in faqs" :key="faq.q" class="faq-row">
          <button type="button" class="faq-trigger" @click="toggleFaq(idx)">
            <span class="faq-q">{{ faq.q }}</span>
            <v-icon size="17" class="faq-chevron">{{ openFaq === idx ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
          </button>
          <div v-if="openFaq === idx" class="faq-answer">
            <ol v-if="faq.steps" class="faq-steps">
              <li v-for="step in faq.steps" :key="step">{{ step }}</li>
            </ol>
            <p v-else class="faq-text">
              在 Cloudflare Dashboard 中删除 D1 数据库或 KV 中的
              <code class="inline-code">manage@sysConfig@security</code>
              记录，然后重新登录即可重置管理员账号。
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { copyToClipboard } from '@/utils/helpers'

const activeGuide = ref('r2')
const openFaq = ref(0)
const copiedKey = ref('')

const guideTabs = [
  { id: 'r2', label: 'Cloudflare R2', icon: 'mdi-cloud', tag: '必须' },
  { id: 'd1', label: 'D1 数据库', icon: 'mdi-database', tag: '推荐' },
  { id: 'kv', label: 'KV 存储', icon: 'mdi-key-variant', tag: '备选' },
  { id: 'api', label: 'API 传图', icon: 'mdi-send-variant', tag: '脚本' }
]

const curlExample = `# 上传到根目录
curl.exe -X POST "https://你的域名/upload?uploadFolder=/" \\
  -H "Authorization: Bearer imgbed_xxx" \\
  -F "file=@C:\\path\\image.png"

# 上传到指定子目录
curl.exe -X POST "https://你的域名/upload?uploadFolder=album/2026" \\
  -H "Authorization: Bearer imgbed_xxx" \\
  -F "file=@C:\\path\\image.png"`

const faqs = [
  {
    q: '上传失败怎么办？',
    steps: [
      '检查 R2 存储桶是否已绑定为 img_r2',
      '检查 D1（img_d1）或 KV（img_url）是否已完成绑定',
      '检查第三方渠道的 Token / 密钥与端点配置是否正确',
      '打开浏览器开发者工具查看 Network / Console 报错信息'
    ]
  },
  {
    q: '上传后图片无法访问？',
    steps: [
      '确认 R2 存储桶绑定无误且未被误删',
      '确认文件已成功写入且存在于文件管理列表中',
      '在 Cloudflare Pages 中尝试触发一次重新部署'
    ]
  },
  {
    q: '忘记管理员密码如何重置？'
  }
]

function toggleFaq(idx) {
  openFaq.value = openFaq.value === idx ? -1 : idx
}

async function copyText(text, key = text) {
  const ok = await copyToClipboard(text)
  if (ok) {
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1800)
  }
}
</script>

<style scoped>
/* 顶部 3 步快速总览条 */
.overview-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.overview-card {
  text-align: left;
  padding: 16px 18px;
  cursor: pointer;
  font-family: inherit;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast);
}

.overview-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-1px);
}

.overview-card.active {
  border-color: var(--accent-border);
  box-shadow: 0 0 0 2px var(--accent-light), var(--shadow-sm);
}

.overview-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.overview-index {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
}

.overview-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 5px;
}

.overview-desc {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

/* 交互式配置指南主卡 */
.guide-hub {
  overflow: hidden;
  margin-bottom: 20px;
}

.guide-tabs-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border);
  overflow-x: auto;
}

.guide-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast);
}

.guide-tab:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.guide-tab.active {
  background: var(--bg-active-pill);
  color: var(--text-primary);
  box-shadow: var(--shadow-pill);
}

.guide-tab.active .v-icon {
  color: var(--accent);
}

.tab-tag {
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
}

.guide-tab.active .tab-tag {
  background: var(--accent-light);
  color: var(--accent);
}

.guide-panel {
  padding: 24px;
}

.guide-split {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.85fr);
  gap: 28px;
  align-items: start;
}

/* 竖向步骤时间线 */
.timeline {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.timeline-num {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  border: 1px solid var(--accent-border);
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
  margin-top: 1px;
}

.timeline-body {
  flex: 1;
  min-width: 0;
}

.timeline-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px;
}

.timeline-text {
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
  margin: 0;
}

.timeline-text a {
  color: var(--accent);
  text-decoration: none;
  font-weight: 500;
}

.timeline-text a:hover {
  text-decoration: underline;
}

.timeline-text strong {
  color: var(--text-primary);
}

/* 右侧速查卡片 */
.spec-card {
  padding: 18px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.spec-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px;
}

.spec-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.spec-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
  font-size: 12.5px;
}

.spec-row:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.spec-key {
  color: var(--text-tertiary);
}

.spec-val {
  color: var(--text-primary);
  font-weight: 500;
}

.copy-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  transition: border-color var(--transition-fast), color var(--transition-fast), background var(--transition-fast);
}

.copy-pill:hover {
  border-color: var(--accent-border);
  background: var(--accent-light);
  color: var(--accent);
}

.copy-pill-inline {
  padding: 1px 6px;
  vertical-align: middle;
}

.spec-callout {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-secondary);
}

.spec-callout .v-icon {
  color: var(--accent);
  flex-shrink: 0;
}

/* KV 与 API 面板 */
.panel-heading {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 10px;
}

.panel-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 14px;
}

.kv-table-wrap {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--bg-secondary);
}

.mini-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.mini-table th,
.mini-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.mini-table tr:last-child th,
.mini-table tr:last-child td {
  border-bottom: none;
}

.mini-table thead th {
  background: var(--bg-primary);
  color: var(--text-tertiary);
  font-size: 11.5px;
  font-weight: 600;
}

.mini-table tbody th {
  width: 96px;
  color: var(--text-secondary);
  font-weight: 500;
  background: var(--bg-primary);
}

.mini-table tbody td {
  color: var(--text-primary);
}

.compact-steps {
  margin: 0;
  padding-left: 18px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.compact-steps li + li {
  margin-top: 6px;
}

.compact-steps strong {
  color: var(--text-primary);
}

/* API 终端示例 */
.guide-api-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 24px;
  align-items: start;
}

.terminal-card {
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--bg-code);
  color: #E2E8F0;
  box-shadow: var(--shadow-md);
}

.terminal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.terminal-dots {
  display: flex;
  gap: 6px;
}

.terminal-dots span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
}

.terminal-title {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: #94A3B8;
  margin-right: auto;
}

.copy-code-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #E2E8F0;
  font-size: 11.5px;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.copy-code-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.terminal-body {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.7;
}

/* FAQ 卡片 */
.faq-card {
  overflow: hidden;
}

.faq-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 15px 20px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border);
}

.faq-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.faq-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.faq-sub {
  font-size: 12.5px;
  color: var(--text-tertiary);
}

.faq-row {
  border-bottom: 1px solid var(--border);
}

.faq-row:last-child {
  border-bottom: none;
}

.faq-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 550;
  text-align: left;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.faq-trigger:hover {
  background: var(--bg-hover);
}

.faq-chevron {
  color: var(--text-tertiary);
}

.faq-answer {
  padding: 0 20px 16px;
}

.faq-steps {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.faq-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .overview-strip,
  .guide-split,
  .guide-api-layout {
    grid-template-columns: 1fr;
  }

  .guide-panel {
    padding: 18px;
  }
}
</style>
