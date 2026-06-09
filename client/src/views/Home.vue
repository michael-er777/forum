<template>
  <div class="container">
    <div class="home-layout">
      <!-- 侧边栏 -->
      <aside class="sidebar">
        <div class="card">
          <h3 class="sidebar-title">📂 帖子分类</h3>
          <ul class="category-list">
            <li
              v-for="cat in categories"
              :key="cat.id"
              :class="{ active: selectedCategory === cat.id }"
              @click="selectCategory(cat.id)"
            >
              <span>{{ cat.name }}</span>
              <span class="cat-count">{{ cat.post_count }}</span>
            </li>
            <li :class="{ active: selectedCategory === null }" @click="selectCategory(null)">
              <span>全部帖子</span>
            </li>
          </ul>
        </div>

        <div class="card mt-4">
          <h3 class="sidebar-title">🔥 热门排序</h3>
          <div class="sort-options">
            <button :class="{ active: sortBy === 'latest' }" @click="sortBy = 'latest'; fetchPosts()">最新发布</button>
            <button :class="{ active: sortBy === 'hot' }" @click="sortBy = 'hot'; fetchPosts()">最多浏览</button>
          </div>
        </div>
      </aside>

      <!-- 主内容区 -->
      <div class="main-area">
        <!-- 搜索提示 -->
        <div v-if="searchQuery" class="card search-hint">
          🔍 搜索 "<strong>{{ searchQuery }}</strong>" 的结果
          <button class="btn btn-sm btn-outline" @click="clearSearch" style="margin-left:12px">清除</button>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading">
          <div class="spinner"></div>
          <p class="mt-2">加载中...</p>
        </div>

        <!-- 帖子列表 -->
        <template v-else>
          <PostCard v-for="post in posts" :key="post.id" :post="post" />

          <div v-if="posts.length === 0" class="card text-center" style="padding:60px">
            <p style="font-size:48px;margin-bottom:12px">📭</p>
            <p class="text-secondary">暂无帖子</p>
            <router-link to="/post/create" class="btn btn-primary mt-4">发布第一篇帖子</router-link>
          </div>

          <Pagination
            :page="pagination.page"
            :total-pages="pagination.totalPages"
            :total="pagination.total"
            @change="changePage"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api'
import PostCard from '../components/PostCard.vue'
import Pagination from '../components/Pagination.vue'

const route = useRoute()
const router = useRouter()

const posts = ref([])
const categories = ref([])
const loading = ref(true)
const selectedCategory = ref(null)
const sortBy = ref('latest')
const searchQuery = ref('')
const pagination = ref({ page: 1, pageSize: 10, total: 0, totalPages: 0 })

async function fetchCategories() {
  try {
    const res = await api.get('/categories')
    categories.value = res.data.categories
  } catch (err) {
    console.error('获取分类失败:', err)
  }
}

async function fetchPosts() {
  loading.value = true
  try {
    const params = { page: pagination.value.page, pageSize: 10 }
    if (selectedCategory.value) params.category_id = selectedCategory.value
    if (searchQuery.value) params.search = searchQuery.value
    if (sortBy.value) params.sort = sortBy.value

    const res = await api.get('/posts', { params })
    posts.value = res.data.posts
    pagination.value = res.data.pagination
  } catch (err) {
    console.error('获取帖子失败:', err)
  } finally {
    loading.value = false
  }
}

function selectCategory(id) {
  selectedCategory.value = id === selectedCategory.value ? null : id
  pagination.value.page = 1
  fetchPosts()
}

function changePage(page) {
  pagination.value.page = page
  fetchPosts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function clearSearch() {
  searchQuery.value = ''
  router.replace({ query: {} })
  fetchPosts()
}

onMounted(() => {
  fetchCategories()
  // 从 URL 获取搜索参数
  if (route.query.search) {
    searchQuery.value = route.query.search
  }
  fetchPosts()
})

// 监听路由搜索参数变化
watch(() => route.query.search, (newVal) => {
  searchQuery.value = newVal || ''
  pagination.value.page = 1
  fetchPosts()
})
</script>

<style scoped>
.home-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 24px;
  align-items: start;
}

.sidebar-title {
  font-size: 15px;
  margin-bottom: 12px;
}

.category-list {
  list-style: none;
}

.category-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.15s;
  color: var(--text-secondary);
}

.category-list li:hover {
  background: var(--bg);
  color: var(--text);
}

.category-list li.active {
  background: #eff6ff;
  color: var(--primary);
  font-weight: 500;
}

.cat-count {
  background: var(--bg);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  color: var(--text-secondary);
}

.sort-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sort-options button {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  text-align: left;
  color: var(--text-secondary);
  transition: all 0.15s;
}

.sort-options button:hover {
  background: var(--bg);
}

.sort-options button.active {
  background: #eff6ff;
  color: var(--primary);
  font-weight: 500;
}

.search-hint {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  font-size: 14px;
}

@media (max-width: 768px) {
  .home-layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: none;
  }
}
</style>
