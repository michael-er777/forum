<template>
  <div class="post-card card" :class="{ 'is-pinned': post.is_pinned }">
    <div class="post-header">
      <div class="post-meta">
        <router-link :to="`/profile/${post.user_id}`" class="post-author">
          <span class="author-avatar">{{ post.username?.charAt(0)?.toUpperCase() }}</span>
          <span class="author-name">{{ post.username }}</span>
        </router-link>
        <span class="post-time">{{ formatTime(post.created_at) }}</span>
        <span v-if="post.category_name" class="tag tag-blue">{{ post.category_name }}</span>
        <span v-if="post.is_pinned" class="tag tag-red">📌 置顶</span>
      </div>
      <h3 class="post-title">
        <router-link :to="`/post/${post.id}`">{{ post.title }}</router-link>
      </h3>
    </div>
    <p class="post-excerpt">{{ getExcerpt(post.content) }}</p>
    <div class="post-footer">
      <div class="post-stats">
        <span class="stat">👁️ {{ post.view_count || 0 }}</span>
        <span class="stat">💬 {{ post.comment_count || 0 }}</span>
        <span class="stat">👍 {{ post.like_count || 0 }}</span>
      </div>
      <router-link :to="`/post/${post.id}`" class="read-more">阅读全文 →</router-link>
    </div>
  </div>
</template>

<script setup>
defineProps({
  post: { type: Object, required: true }
})

function getExcerpt(content) {
  if (!content) return ''
  const text = content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
  return text.length > 200 ? text.slice(0, 200) + '...' : text
}

function formatTime(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 30) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.post-card {
  transition: all 0.2s;
}

.post-card:hover {
  box-shadow: var(--shadow-lg);
}

.post-card.is-pinned {
  border-left: 3px solid var(--danger);
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.post-author {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text) !important;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.author-name {
  font-weight: 500;
  font-size: 14px;
}

.post-time {
  color: var(--text-secondary);
  font-size: 13px;
}

.post-title {
  margin-top: 10px;
  font-size: 18px;
  line-height: 1.4;
}

.post-title a {
  color: var(--text) !important;
}

.post-title a:hover {
  color: var(--primary) !important;
}

.post-excerpt {
  margin-top: 8px;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.7;
}

.post-footer {
  margin-top: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.post-stats {
  display: flex;
  gap: 16px;
}

.stat {
  font-size: 13px;
  color: var(--text-secondary);
}

.read-more {
  font-size: 13px;
  font-weight: 500;
}
</style>
