<template>
  <div class="comment-item">
    <div class="comment-header">
      <router-link :to="`/profile/${comment.user_id}`" class="comment-author">
        <span class="comment-avatar">{{ comment.username?.charAt(0)?.toUpperCase() }}</span>
        <span class="comment-name">{{ comment.username }}</span>
      </router-link>
      <span class="comment-time">{{ formatTime(comment.created_at) }}</span>
      <span v-if="comment.user_id === authStore.user?.id" class="tag tag-blue">作者</span>
    </div>
    <p class="comment-content">{{ comment.content }}</p>
    <div v-if="canDelete" class="comment-actions">
      <button class="btn btn-sm btn-outline" @click="$emit('delete', comment.id)">删除</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const props = defineProps({
  comment: { type: Object, required: true },
  postUserId: { type: Number, default: null }
})

defineEmits(['delete'])
const authStore = useAuthStore()

const canDelete = computed(() => {
  return authStore.isAdmin || authStore.user?.id === props.comment.user_id
})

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
.comment-item {
  padding: 16px 0;
  border-bottom: 1px solid var(--border);
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.comment-author {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text) !important;
}

.comment-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

.comment-name {
  font-weight: 500;
  font-size: 13px;
}

.comment-time {
  color: var(--text-secondary);
  font-size: 12px;
}

.comment-content {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text);
  white-space: pre-wrap;
  word-break: break-word;
}

.comment-actions {
  margin-top: 8px;
}
</style>
