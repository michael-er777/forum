<template>
  <div class="container" style="max-width:800px">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <template v-else-if="post">
      <!-- 帖子内容 -->
      <div class="card post-detail-card">
        <div class="post-detail-header">
          <h1 class="post-detail-title">{{ post.title }}</h1>
          <div class="post-detail-meta">
            <router-link :to="`/profile/${post.user_id}`" class="detail-author">
              <span class="author-avatar">{{ post.username?.charAt(0)?.toUpperCase() }}</span>
              <span>{{ post.username }}</span>
            </router-link>
            <span class="detail-time">{{ post.created_at }}</span>
            <span v-if="post.category_name" class="tag tag-blue">{{ post.category_name }}</span>
            <span v-if="post.is_pinned" class="tag tag-red">📌 置顶</span>
          </div>
        </div>

        <div class="post-detail-content" v-html="post.content"></div>

        <div class="post-detail-footer">
          <div class="detail-stats">
            <span>👁️ {{ post.view_count }} 浏览</span>
            <span>💬 {{ post.comment_count }} 评论</span>
            <span>👍 {{ likeCount }} 点赞</span>
          </div>
          <div class="detail-actions">
            <button
              class="btn btn-sm"
              :class="post.is_liked ? 'btn-primary' : 'btn-outline'"
              @click="toggleLike"
              :disabled="!authStore.isLoggedIn"
            >
              {{ post.is_liked ? '❤️ 已点赞' : '🤍 点赞' }}
            </button>
            <button
              v-if="canEdit"
              class="btn btn-sm btn-outline"
              @click="$router.push(`/post/${post.id}/edit`)"
            >
              编辑
            </button>
            <button
              v-if="canEdit"
              class="btn btn-sm btn-danger"
              @click="handleDelete"
            >
              删除
            </button>
          </div>
        </div>
      </div>

      <!-- 评论区 -->
      <div class="card">
        <h3 class="comment-section-title">💬 评论 ({{ comments.length }})</h3>

        <!-- 评论列表 -->
        <div v-if="comments.length > 0" class="comment-list">
          <CommentItem
            v-for="comment in comments"
            :key="comment.id"
            :comment="comment"
            :post-user-id="post.user_id"
            @delete="handleDeleteComment"
          />
        </div>
        <div v-else class="text-center" style="padding:30px;color:var(--text-secondary)">
          暂无评论，来发表第一条评论吧
        </div>

        <!-- 评论表单 -->
        <div v-if="authStore.isLoggedIn" class="comment-form">
          <div class="form-group">
            <textarea
              v-model="commentText"
              class="form-textarea"
              style="min-height:100px"
              placeholder="写下你的评论..."
            ></textarea>
          </div>
          <button
            class="btn btn-primary"
            @click="submitComment"
            :disabled="!commentText.trim() || submitting"
          >
            {{ submitting ? '提交中...' : '发表评论' }}
          </button>
        </div>
        <div v-else class="text-center" style="padding:20px">
          <router-link to="/login">登录</router-link> 后参与评论
        </div>
      </div>
    </template>

    <!-- 帖子不存在 -->
    <div v-else class="card text-center" style="padding:60px">
      <p style="font-size:48px">🔍</p>
      <p class="text-secondary mt-4">帖子不存在或已被删除</p>
      <router-link to="/" class="btn btn-primary mt-4">返回首页</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api'
import CommentItem from '../components/CommentItem.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const post = ref(null)
const comments = ref([])
const commentText = ref('')
const loading = ref(true)
const submitting = ref(false)
const likeCount = ref(0)

const canEdit = computed(() => {
  return authStore.isAdmin || authStore.user?.id === post.value?.user_id
})

async function fetchPost() {
  loading.value = true
  try {
    const res = await api.get(`/posts/${route.params.id}`)
    post.value = res.data.post
    likeCount.value = res.data.post.like_count
  } catch (err) {
    post.value = null
  } finally {
    loading.value = false
  }
}

async function fetchComments() {
  try {
    const res = await api.get(`/comments/post/${route.params.id}`)
    comments.value = res.data.comments
  } catch (err) {
    console.error('获取评论失败:', err)
  }
}

async function toggleLike() {
  if (!authStore.isLoggedIn) return router.push('/login')
  try {
    const res = await api.post(`/posts/${post.value.id}/like`)
    post.value.is_liked = res.data.liked ? 1 : 0
    likeCount.value = res.data.like_count
  } catch (err) {
    console.error('点赞失败:', err)
  }
}

async function submitComment() {
  if (!commentText.value.trim()) return
  submitting.value = true
  try {
    const res = await api.post(`/comments/post/${route.params.id}`, {
      content: commentText.value
    })
    comments.value.push(res.data.comment)
    commentText.value = ''
    // 更新评论数
    if (post.value) post.value.comment_count++
  } catch (err) {
    alert(err.response?.data?.message || '评论失败')
  } finally {
    submitting.value = false
  }
}

async function handleDeleteComment(commentId) {
  if (!confirm('确定要删除这条评论吗？')) return
  try {
    await api.delete(`/comments/${commentId}`)
    comments.value = comments.value.filter(c => c.id !== commentId)
    if (post.value) post.value.comment_count--
  } catch (err) {
    alert(err.response?.data?.message || '删除失败')
  }
}

async function handleDelete() {
  if (!confirm('确定要删除这个帖子吗？此操作不可撤销。')) return
  try {
    await api.delete(`/posts/${post.value.id}`)
    router.push('/')
  } catch (err) {
    alert(err.response?.data?.message || '删除失败')
  }
}

onMounted(() => {
  fetchPost()
  fetchComments()
})
</script>

<style scoped>
.post-detail-card {
  padding: 32px;
}

.post-detail-title {
  font-size: 28px;
  line-height: 1.4;
}

.post-detail-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.detail-author {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text) !important;
  font-weight: 500;
  font-size: 14px;
}

.author-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
}

.detail-time {
  color: var(--text-secondary);
  font-size: 13px;
}

.post-detail-content {
  margin-top: 24px;
  font-size: 15px;
  line-height: 1.9;
  color: var(--text);
  word-break: break-word;
}

.post-detail-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 28px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  flex-wrap: wrap;
  gap: 12px;
}

.detail-stats {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.detail-actions {
  display: flex;
  gap: 8px;
}

.comment-section-title {
  font-size: 16px;
  margin-bottom: 8px;
}

.comment-form {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}
</style>
