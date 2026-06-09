<template>
  <div v-if="totalPages > 1" class="pagination">
    <button :disabled="page <= 1" @click="$emit('change', page - 1)">上一页</button>
    <template v-for="p in visiblePages" :key="p">
      <span v-if="p === '...'" class="ellipsis">...</span>
      <button v-else :class="{ active: p === page }" @click="$emit('change', p)">{{ p }}</button>
    </template>
    <button :disabled="page >= totalPages" @click="$emit('change', page + 1)">下一页</button>
    <span class="page-info">共 {{ total }} 条</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  total: { type: Number, default: 0 }
})

defineEmits(['change'])

const visiblePages = computed(() => {
  const pages = []
  const tp = props.totalPages
  const cp = props.page

  if (tp <= 7) {
    for (let i = 1; i <= tp; i++) pages.push(i)
    return pages
  }

  pages.push(1)
  if (cp > 3) pages.push('...')

  for (let i = Math.max(2, cp - 1); i <= Math.min(tp - 1, cp + 1); i++) {
    pages.push(i)
  }

  if (cp < tp - 2) pages.push('...')
  pages.push(tp)

  return pages
})
</script>

<style scoped>
.ellipsis {
  padding: 0 4px;
  color: var(--text-secondary);
}
.page-info {
  font-size: 13px;
  color: var(--text-secondary);
  margin-left: 8px;
}
</style>
