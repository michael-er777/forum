<template>
  <div class="container" style="max-width:800px">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <template v-else-if="post">
      <div class="card">
        <h2 class="page-title">📝 编辑帖子</h2>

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
            <label class="form-label">标题</label>
            <input
              v-model="form.title"
              type="text"
              class="form-input"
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
              <button type="button" class="toolbar-btn" title="链接" @click="insertLink">🔗</button>
              <button type="button" class="toolbar-btn" title="图片" @click="insertImage">🖼️</button>
            </div>
            <textarea
              ref="contentRef"
              v-model="form.content"
              class="form-textarea"
              style="min-height:350px"
              required
            ></textarea>
          </div>

          <div class="form-actions">
            <router-link :to="`/post/${post.id}`" class="btn btn-outline">取消</router-link>
            <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
              {{ submitting ? '保存中...' : '💾 保存修改' }}
            </button>
          </div>
        </form>
      </div>
    </template>

    <div v-else class="card text-center" style="padding:60px">
      <p class="text-secondary">帖子不存在或无权编辑</p>
      <router-link to="/" class="btn btn-primary mt-4">返回首页</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api'

const route = useRoute()
const router = useRouter()
const contentRef = ref(null)

const post = ref(null)
const form = ref({ title: '', content: '', category_id: null })
const categories = ref([])
const loading = ref(true)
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

async function handleSubmit() {
  errorMsg.value = ''
  submitting.value = true
  try {
    await api.put(`/posts/${post.value.id}`, form.value)
    router.push(`/post/${post.value.id}`)
  } catch (err) {
    errorMsg.value = err.response?.data?.message || '保存失败'
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    const [postRes, catRes] = await Promise.all([
      api.get(`/posts/${route.params.id}`),
      api.get('/categories')
    ])
    post.value = postRes.data.post
    form.value = {
      title: post.value.title,
      content: post.value.content,
      category_id: post.value.category_id
    }
    categories.value = catRes.data.categories
  } catch (err) {
    post.value = null
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page-title { font-size: 22px; margin-bottom: 20px; }
.editor-toolbar {
  display: flex; align-items: center; gap: 4px;
  padding: 8px; border: 1px solid var(--border); border-bottom: none;
  border-radius: var(--radius) var(--radius) 0 0; background: #fafafa;
}
.toolbar-btn {
  padding: 4px 10px; border: 1px solid transparent; border-radius: 4px;
  background: transparent; cursor: pointer; font-size: 14px;
}
.toolbar-btn:hover { background: white; border-color: var(--border); }
.editor-toolbar + .form-textarea { border-radius: 0 0 var(--radius) var(--radius); }
.form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px; }
</style>
