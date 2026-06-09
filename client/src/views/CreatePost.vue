<template>
  <div class="container" style="max-width:800px">
    <div class="card">
      <h2 class="page-title">✏️ 发布新帖子</h2>

      <div v-if="errorMsg" class="message message-error">{{ errorMsg }}</div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">分类</label>
          <select v-model="form.category_id" class="form-select">
            <option :value="null">不选择分类</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">标题 <span class="text-secondary text-sm">(2-100个字符)</span></label>
          <input
            v-model="form.title"
            type="text"
            class="form-input"
            placeholder="请输入帖子标题"
            required
            minlength="2"
            maxlength="100"
          />
        </div>

        <div class="form-group">
          <label class="form-label">内容</label>
          <div class="editor-toolbar">
            <button type="button" class="toolbar-btn" title="粗体" @click="insertTag('b')"><b>B</b></button>
            <button type="button" class="toolbar-btn" title="斜体" @click="insertTag('i')"><i>I</i></button>
            <button type="button" class="toolbar-btn" title="下划线" @click="insertTag('u')"><u>U</u></button>
            <button type="button" class="toolbar-btn" title="链接" @click="insertLink">🔗</button>
            <button type="button" class="toolbar-btn" title="图片" @click="insertImage">🖼️</button>
            <button type="button" class="toolbar-btn" title="代码块" @click="insertCodeBlock">💻</button>
            <span class="toolbar-hint text-secondary text-sm">支持 HTML 标签</span>
          </div>
          <textarea
            ref="contentRef"
            v-model="form.content"
            class="form-textarea"
            style="min-height:350px"
            placeholder="请输入帖子内容（支持 HTML 格式）..."
            required
          ></textarea>
        </div>

        <div class="form-actions">
          <router-link to="/" class="btn btn-outline">取消</router-link>
          <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
            {{ submitting ? '发布中...' : '📮 发布帖子' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'

const router = useRouter()
const contentRef = ref(null)

const form = ref({ title: '', content: '', category_id: null })
const categories = ref([])
const submitting = ref(false)
const errorMsg = ref('')

function insertTag(tag) {
  const textarea = contentRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = form.value.content.substring(start, end)
  const replacement = `<${tag}>${selected || '文本'}</${tag}>`
  form.value.content = form.value.content.substring(0, start) + replacement + form.value.content.substring(end)
}

function insertLink() {
  const url = prompt('请输入链接地址:')
  if (url) {
    const textarea = contentRef.value
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = form.value.content.substring(start, end) || '链接文字'
    form.value.content = form.value.content.substring(0, start) +
      `<a href="${url}" target="_blank">${selected}</a>` +
      form.value.content.substring(end)
  }
}

function insertImage() {
  const url = prompt('请输入图片地址:')
  if (url) {
    form.value.content += `\n<img src="${url}" alt="图片" style="max-width:100%;border-radius:8px" />\n`
  }
}

function insertCodeBlock() {
  form.value.content += '\n<pre><code>// 在这里写代码\n</code></pre>\n'
}

async function handleSubmit() {
  errorMsg.value = ''
  submitting.value = true
  try {
    const res = await api.post('/posts', form.value)
    router.push(`/post/${res.data.post.id}`)
  } catch (err) {
    errorMsg.value = err.response?.data?.message || '发布失败，请重试'
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    const res = await api.get('/categories')
    categories.value = res.data.categories
  } catch (err) {
    console.error('获取分类失败:', err)
  }
})
</script>

<style scoped>
.page-title {
  font-size: 22px;
  margin-bottom: 20px;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px;
  border: 1px solid var(--border);
  border-bottom: none;
  border-radius: var(--radius) var(--radius) 0 0;
  background: #fafafa;
  flex-wrap: wrap;
}

.toolbar-btn {
  padding: 4px 10px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.15s;
}

.toolbar-btn:hover {
  background: white;
  border-color: var(--border);
}

.toolbar-hint {
  margin-left: auto;
}

.editor-toolbar + .form-textarea {
  border-radius: 0 0 var(--radius) var(--radius);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
</style>
