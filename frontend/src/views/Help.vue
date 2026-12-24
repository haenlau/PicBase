<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">配置说明</h1>
        <p class="page-subtitle">快速了解 Cloudflare R2、D1 / KV 绑定方式与 API 上传接口</p>
      </div>
    </div>

    <div class="help-grid">
      <!-- R2 存储桶 -->
      <section class="help-card ui-card">
        <div class="card-header">
          <div class="card-icon card-icon-orange">
            <v-icon size="18">mdi-cloud</v-icon>
          </div>
          <div class="card-header-copy">
            <h2 class="card-title">Cloudflare R2 存储桶</h2>
            <p class="card-desc">用于存储上传的图片文件</p>
          </div>
          <span class="ui-badge ui-badge--success">必须</span>
        </div>

        <div class="card-body">
          <div class="step-tabs" role="tablist">
            <button
              v-for="(step, idx) in r2Steps"
              :key="step.title"
              type="button"
              role="tab"
              :aria-selected="r2ActiveStep === idx"
              class="step-tab"
              :class="{ active: r2ActiveStep === idx }"
              @click="r2ActiveStep = idx"
            >
              <span class="step-tab-num">{{ idx + 1 }}</span>
              <span>{{ step.short }}</span>
            </button>
          </div>

          <div class="step-panel">
            <h3 class="step-panel-title">{{ r2Steps[r2ActiveStep].title }}</h3>
            <ol v-if="r2ActiveStep === 0" class="guide-list">
              <li>进入 <a href="https://dash.cloudflare.com" target="_blank" rel="noopener">Cloudflare Dashboard</a></li>
              <li>左侧菜单选择 <strong>R2</strong></li>
              <li>点击 <strong>创建存储桶</strong></li>
              <li>输入存储桶名称（如 <code class="inline-code">picbase</code>）并选择地区创建</li>
            </ol>

            <ol v-else-if="r2ActiveStep === 1" class="guide-list">
              <li>进入你的 <strong>Pages 项目</strong></li>
              <li>点击 <strong>设置</strong> → <strong>函数</strong></li>
              <li>找到 <strong>R2 存储桶</strong> 区域</li>
              <li>点击 <strong>添加绑定</strong></li>
            </ol>

            <div v-else-if="r2ActiveStep === 2" class="kv-table-wrap">
              <table class="mini-table">
                <tbody>
                  <tr>
                    <th>变量名称</th>
                    <td><code class="inline-code">img_r2</code></td>
                  </tr>
                  <tr>
                    <th>R2 存储桶</th>
                    <td>选择刚创建的存储桶</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <ol v-else class="guide-list">
              <li>点击 <strong>保存</strong></li>
              <li>进入 <strong>部署</strong> 页面</li>
              <li>点击 <strong>重新部署</strong> 使绑定生效</li>
            </ol>
          </div>
        </div>
      </section>

      <!-- D1 数据库 -->
      <section class="help-card ui-card">
        <div class="card-header">
          <div class="card-icon card-icon-blue">
            <v-icon size="18">mdi-database</v-icon>
          </div>
          <div class="card-header-copy">
            <h2 class="card-title">D1 数据库</h2>
            <p class="card-desc">存储文件元数据、系统配置与用户会话</p>
          </div>
          <span class="ui-badge ui-badge--success">推荐</span>
        </div>

        <div class="card-body">
          <div class="step-tabs" role="tablist">
            <button
              v-for="(step, idx) in d1Steps"
              :key="step.title"
              type="button"
              role="tab"
              :aria-selected="d1ActiveStep === idx"
              class="step-tab"
              :class="{ active: d1ActiveStep === idx }"
              @click="d1ActiveStep = idx"
            >
              <span class="step-tab-num">{{ idx + 1 }}</span>
              <span>{{ step.short }}</span>
            </button>
          </div>

          <div class="step-panel">
            <h3 class="step-panel-title">{{ d1Steps[d1ActiveStep].title }}</h3>
            <ol v-if="d1ActiveStep === 0" class="guide-list">
              <li>进入 <a href="https://dash.cloudflare.com" target="_blank" rel="noopener">Cloudflare Dashboard</a></li>
              <li>左侧菜单选择 <strong>Workers 和 Pages</strong></li>
              <li>点击 <strong>D1</strong> → <strong>创建数据库</strong></li>
              <li>输入数据库名称（如 <code class="inline-code">picbase-db</code>）</li>
            </ol>

            <ol v-else-if="d1ActiveStep === 1" class="guide-list">
              <li>进入你的 <strong>Pages 项目</strong></li>
              <li>点击 <strong>设置</strong> → <strong>函数</strong></li>
              <li>找到 <strong>D1 数据库绑定</strong> 区域</li>
              <li>点击 <strong>添加绑定</strong></li>
            </ol>

            <div v-else class="kv-table-wrap">
              <table class="mini-table">
                <tbody>
                  <tr>
                    <th>变量名称</th>
                    <td><code class="inline-code">img_d1</code></td>
                  </tr>
                  <tr>
                    <th>D1 数据库</th>
                    <td>选择刚创建的数据库</td>
                  </tr>
                </tbody>
              </table>
              <p class="step-hint">保存后重新部署即可生效。</p>
            </div>
          </div>
        </div>
      </section>

      <!-- API 上传 -->
      <section class="help-card ui-card">
        <div class="card-header">
          <div class="card-icon card-icon-accent">
            <v-icon size="18">mdi-send-variant</v-icon>
          </div>
          <div class="card-header-copy">
            <h2 class="card-title">API 传图</h2>
            <p class="card-desc">在「安全设置」创建含 upload 权限的 Token 即可脚本调用</p>
          </div>
          <span class="ui-badge ui-badge--accent">可选</span>
        </div>

        <div class="card-body">
          <div class="callout callout-warning">
            <v-icon size="15">mdi-alert</v-icon>
            <span>Token 明文仅在创建后显示一次，请立即复制妥善保存。</span>
          </div>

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
                  <td><code class="inline-code">file</code></td>
                </tr>
                <tr>
                  <th>上传目录</th>
                  <td><code class="inline-code">uploadFolder</code> 可选；不传或 <code class="inline-code">/</code> 为根目录，如 <code class="inline-code">album/2026</code></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="code-block">
            <div class="code-block-header">
              <span>cURL 示例</span>
              <button type="button" class="copy-code-btn" @click="copyCurlExample">
                <v-icon size="13">{{ copiedCurl ? 'mdi-check' : 'mdi-link-variant' }}</v-icon>
                <span>{{ copiedCurl ? '已复制' : '复制命令' }}</span>
              </button>
            </div>
            <pre><code>{{ curlExample }}</code></pre>
          </div>
        </div>
      </section>

      <!-- KV 存储 -->
      <section class="help-card ui-card">
        <div class="card-header">
          <div class="card-icon card-icon-purple">
            <v-icon size="18">mdi-key-variant</v-icon>
          </div>
          <div class="card-header-copy">
            <h2 class="card-title">KV 存储</h2>
            <p class="card-desc">可替代 D1 存储元数据，两者任选其一即可</p>
          </div>
          <span class="ui-badge ui-badge--neutral">可选</span>
        </div>

        <div class="card-body">
          <div class="callout callout-info">
            <v-icon size="15">mdi-information</v-icon>
            <span>如果已配置 D1，则无需再配置 KV。</span>
          </div>

          <div class="kv-table-wrap">
            <table class="mini-table compare-table">
              <thead>
                <tr>
                  <th>特性</th>
                  <th>KV</th>
                  <th>D1</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>数据结构</th>
                  <td>键值对</td>
                  <td>关系型数据库</td>
                </tr>
                <tr>
                  <th>查询能力</th>
                  <td>基础</td>
                  <td>SQL 查询</td>
                </tr>
                <tr>
                  <th>适用场景</th>
                  <td>轻量配置</td>
                  <td>完整文件检索</td>
                </tr>
                <tr>
                  <th>推荐程度</th>
                  <td>一般</td>
                  <td><span class="ui-badge ui-badge--success">推荐</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="accordion">
            <button type="button" class="accordion-trigger" @click="showKvSteps = !showKvSteps">
              <span>查看 KV 配置步骤</span>
              <v-icon size="16">{{ showKvSteps ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
            </button>
            <div v-if="showKvSteps" class="accordion-body">
              <ol class="guide-list">
                <li>进入 Cloudflare Dashboard → <strong>Workers 和 Pages</strong></li>
                <li>点击 <strong>KV</strong> → <strong>创建命名空间</strong>（如 <code class="inline-code">picbase-kv</code>）</li>
                <li>进入 Pages 项目 → <strong>设置</strong> → <strong>函数</strong> → <strong>KV 命名空间绑定</strong></li>
                <li>添加绑定变量名 <code class="inline-code">img_url</code>，保存并重新部署</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <!-- 配置清单 -->
      <section class="help-card ui-card">
        <div class="card-header">
          <div class="card-icon card-icon-green">
            <v-icon size="18">mdi-clipboard-check</v-icon>
          </div>
          <div class="card-header-copy">
            <h2 class="card-title">配置清单</h2>
            <p class="card-desc">完成以下基础绑定即可正常使用 PicBase</p>
          </div>
        </div>

        <div class="card-body">
          <div class="checklist">
            <div class="checklist-item">
              <div class="checklist-icon checklist-icon-success">
                <v-icon size="16">mdi-check-circle</v-icon>
              </div>
              <div>
                <p class="checklist-title">R2 存储桶</p>
                <p class="checklist-sub">变量名：<code class="inline-code">img_r2</code></p>
              </div>
            </div>

            <div class="checklist-item">
              <div class="checklist-icon checklist-icon-success">
                <v-icon size="16">mdi-check-circle</v-icon>
              </div>
              <div>
                <p class="checklist-title">D1 数据库（或 KV）</p>
                <p class="checklist-sub">变量名：<code class="inline-code">img_d1</code> 或 <code class="inline-code">img_url</code></p>
              </div>
            </div>

            <div class="checklist-item">
              <div class="checklist-icon checklist-icon-info">
                <v-icon size="16">mdi-information</v-icon>
              </div>
              <div>
                <p class="checklist-title">扩展存储渠道（可选）</p>
                <p class="checklist-sub">Telegram、S3 兼容、Discord、HuggingFace、WebDAV</p>
              </div>
            </div>
          </div>

          <div class="callout callout-success">
            <v-icon size="15">mdi-check-circle-outline</v-icon>
            <span>配置完成后，可在「渠道配置」页面查看 R2 绑定状态。</span>
          </div>
        </div>
      </section>

      <!-- 常见问题 -->
      <section class="help-card ui-card">
        <div class="card-header">
          <div class="card-icon card-icon-amber">
            <v-icon size="18">mdi-frequently-asked-questions</v-icon>
          </div>
          <div class="card-header-copy">
            <h2 class="card-title">常见问题</h2>
            <p class="card-desc">排查上传、访问与账号重置问题</p>
          </div>
        </div>

        <div class="card-body">
          <div class="faq-list">
            <div v-for="(faq, idx) in faqs" :key="faq.q" class="accordion">
              <button type="button" class="accordion-trigger" @click="toggleFaq(idx)">
                <span>{{ faq.q }}</span>
                <v-icon size="16">{{ openFaq === idx ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
              </button>
              <div v-if="openFaq === idx" class="accordion-body">
                <ol v-if="faq.steps" class="guide-list">
                  <li v-for="step in faq.steps" :key="step">{{ step }}</li>
                </ol>
                <p v-else class="faq-text">
                  在 Cloudflare Dashboard 中删除 D1 数据库或 KV 中的
                  <code class="inline-code">manage@sysConfig@security</code>
                  记录，然后重新登录即可重置。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { copyToClipboard } from '@/utils/helpers'

const r2ActiveStep = ref(0)
const d1ActiveStep = ref(0)
const showKvSteps = ref(false)
const openFaq = ref(0)
const copiedCurl = ref(false)

const r2Steps = [
  { short: '创建存储桶', title: '1. 创建 R2 存储桶' },
  { short: '绑定项目', title: '2. 绑定到 Pages 项目' },
  { short: '配置变量', title: '3. 配置绑定变量' },
  { short: '重新部署', title: '4. 保存并重新部署' }
]

const d1Steps = [
  { short: '创建数据库', title: '1. 创建 D1 数据库' },
  { short: '绑定项目', title: '2. 绑定到 Pages 项目' },
  { short: '配置变量', title: '3. 配置绑定变量' }
]

const curlExample = `curl.exe -X POST "https://你的域名/upload?uploadFolder=/" -H "Authorization: Bearer imgbed_xxx" -F "file=@C:\\path\\image.png"
curl.exe -X POST "https://你的域名/upload?uploadFolder=album/2026" -H "Authorization: Bearer imgbed_xxx" -F "file=@C:\\path\\image.png"`

const faqs = [
  {
    q: '上传失败怎么办？',
    steps: [
      '检查 R2 是否已正确绑定为 img_r2',
      '检查 D1（img_d1）或 KV（img_url）是否已绑定',
      '检查目标渠道的密钥与配置是否正确',
      '查看浏览器控制台或网络面板的报错信息'
    ]
  },
  {
    q: '图片无法访问？',
    steps: [
      '确认 R2 存储桶绑定正确',
      '确认文件已成功上传且未被删除',
      '在 Cloudflare Pages 中尝试重新部署项目'
    ]
  },
  {
    q: '忘记管理员密码？'
  }
]

function toggleFaq(idx) {
  openFaq.value = openFaq.value === idx ? -1 : idx
}

async function copyCurlExample() {
  const ok = await copyToClipboard(curlExample)
  if (ok) {
    copiedCurl.value = true
    setTimeout(() => {
      copiedCurl.value = false
    }, 2000)
  }
}
</script>

<style scoped>
.help-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  align-items: start;
}

.help-card {
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 18px;
  border-bottom: 1px solid var(--border);
}

.card-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon-orange {
  background: rgba(243, 128, 32, 0.12);
  color: var(--cloudflare-orange);
}

.card-icon-blue,
.card-icon-accent {
  background: var(--accent-light);
  color: var(--accent);
}

.card-icon-purple {
  background: rgba(139, 92, 246, 0.12);
  color: #8B5CF6;
}

.card-icon-green {
  background: var(--success-light);
  color: var(--success);
}

.card-icon-amber {
  background: var(--warning-light);
  color: var(--warning);
}

.card-header-copy {
  flex: 1;
  min-width: 0;
}

.card-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-desc {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 2px 0 0;
}

.card-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Step tabs */
.step-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.step-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
}

.step-tab:hover {
  border-color: var(--border-hover);
  color: var(--text-primary);
}

.step-tab.active {
  background: var(--accent-light);
  border-color: var(--accent-border);
  color: var(--accent);
}

.step-tab-num {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
}

.step-tab.active .step-tab-num {
  background: var(--accent);
  color: #FFFFFF;
}

.step-panel {
  padding: 14px 16px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.step-panel-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 10px;
}

.step-hint {
  font-size: 12px;
  color: var(--text-tertiary);
  margin: 10px 0 0;
}

.guide-list {
  margin: 0;
  padding-left: 18px;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.75;
}

.guide-list a {
  color: var(--accent);
  text-decoration: none;
  font-weight: 500;
}

.guide-list a:hover {
  text-decoration: underline;
}

.guide-list strong {
  color: var(--text-primary);
  font-weight: 600;
}

.inline-code {
  padding: 1px 6px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 12px;
  color: var(--text-primary);
}

/* Mini table */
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
  padding: 9px 12px;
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
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.mini-table tbody th {
  width: 104px;
  color: var(--text-secondary);
  font-weight: 500;
  background: var(--bg-primary);
}

.mini-table tbody td {
  color: var(--text-primary);
}

/* Callout */
.callout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  line-height: 1.5;
}

.callout-warning {
  background: var(--warning-light);
  border: 1px solid var(--warning-border);
  color: var(--text-secondary);
}

.callout-warning .v-icon {
  color: var(--warning);
}

.callout-info {
  background: var(--info-light);
  border: 1px solid var(--info-border);
  color: var(--text-secondary);
}

.callout-info .v-icon {
  color: var(--info);
}

.callout-success {
  background: var(--success-light);
  border: 1px solid var(--success-border);
  color: var(--text-secondary);
}

.callout-success .v-icon {
  color: var(--success);
}

/* Code block */
.code-block {
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  background: var(--bg-code);
  color: #E2E8F0;
}

.code-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 12px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11.5px;
  color: #94A3B8;
}

.copy-code-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 5px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #E2E8F0;
  font-size: 11.5px;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.copy-code-btn:hover {
  background: rgba(255, 255, 255, 0.14);
}

.code-block pre {
  margin: 0;
  padding: 12px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.65;
}

/* Checklist */
.checklist {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checklist-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 12px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.checklist-icon {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-xs);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.checklist-icon-success {
  background: var(--success-light);
  color: var(--success);
}

.checklist-icon-info {
  background: var(--accent-light);
  color: var(--accent);
}

.checklist-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 2px;
}

.checklist-sub {
  font-size: 12px;
  color: var(--text-secondary);
  margin: 0;
}

/* Accordion */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.accordion {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--bg-primary);
}

.accordion-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 14px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.accordion-trigger:hover {
  background: var(--bg-hover);
}

.accordion-body {
  padding: 0 14px 12px;
  border-top: 1px solid var(--border);
  padding-top: 10px;
}

.faq-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .help-grid {
    grid-template-columns: 1fr;
  }
}
</style>
