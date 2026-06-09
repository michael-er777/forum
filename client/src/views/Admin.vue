<template>
  <div class="container">
    <h1 class="admin-title">⚙️ 管理后台</h1>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total_users }}</div>
          <div class="stat-label">总用户</div>
          <div class="stat-sub">今日新增 +{{ stats.today_users }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total_posts }}</div>
          <div class="stat-label">总帖子</div>
          <div class="stat-sub">今日新增 +{{ stats.today_posts }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💬</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total_comments }}</div>
          <div class="stat-label">总评论</div>
          <div class="stat-sub">今日新增 +{{ stats.today_comments }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">❤️</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total_likes }}</div>
          <div class="stat-label">总点赞</div>
        </div>
      </div>
    </div>

    <!-- 标签页切换 -->
    <div class="tabs">
      <button :class="{ active: activeTab === 'users' }" @click="activeTab = 'users'">👥 用户管理</button>
      <button :class="{ active: activeTab === 'categories' }" @click="activeTab = 'categories'">📂 分类管理</button>
      <button :class="{ active: activeTab === 'posts' }" @click="activeTab = 'posts'">📝 帖子管理</button>
    </div>

    <!-- 用户管理 -->
    <div v-if="activeTab === 'users'" class="card">
      <h3 class="mb-4">用户列表</h3>
      <div v-if="userMsg" class="message" :class="userMsgType">{{ userMsg }}</div>

      <table class="admin-table" v-if="users.length > 0">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>邮箱</th>
            <th>角色</th>
            <th>帖子数</th>
            <th>评论数</th>
            <th>注册时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>{{ u.id }}</td>
            <td><strong>{{ u.username }}</strong></td>
            <td>{{ u.email }}</td>
            <td>
              <span :class="u.role === 'admin' ? 'tag tag-red' : 'tag tag-gray'">{{ u.role }}</span>
            </td>
            <td>{{ u.post_count }}</td>
            <td>{{ u.comment_count }}</td>
            <td class="text-sm">{{ formatDate(u.created_at) }}</td>
            <td>
              <div class="action-btns">
                <select
                  v-model="u._newRole"
                  class="form-select"
                  style="width:auto;padding:4px 8px;font-size:12px"
                  @change="changeRole(u)"
                >
                  <option value="user">普通用户</option>
                  <option value="admin">管理员</option>
                </select>
                <button
                  class="btn btn-sm btn-danger"
                  @click="deleteUser(u)"
                  :disabled="u.role === 'admin'"
                >
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="text-center" style="padding:40px;color:var(--text-secondary)">暂无用户</div>
    </div>

    <!-- 分类管理 -->
    <div v-if="activeTab === 'categories'" class="card">
      <div class="flex justify-between items-center mb-4">
        <h3>分类列表</h3>
        <button class="btn btn-primary btn-sm" @click="showAddCat = true">+ 添加分类</button>
      </div>
      <div v-if="catMsg" class="message" :class="catMsgType">{{ catMsg }}</div>

      <!-- 添加分类表单 -->
      <div v-if="showAddCat" class="card" style="background:var(--bg);margin-bottom:16px">
        <h4 class="mb-4">添加新分类</h4>
        <div class="form-group">
          <label class="form-label">分类名称</label>
          <input v-model="newCat.name" class="form-input" placeholder="分类名称" />
        </div>
        <div class="form-group">
          <label class="form-label">分类描述</label>
          <input v-model="newCat.description" class="form-input" placeholder="分类描述" />
        </div>
        <div class="flex gap-2">
          <button class="btn btn-primary btn-sm" @click="addCategory">添加</button>
          <button class="btn btn-outline btn-sm" @click="showAddCat = false">取消</button>
        </div>
      </div>

      <table class="admin-table" v-if="categories.length > 0">
        <thead>
          <tr>
            <th>ID</th>
            <th>名称</th>
            <th>描述</th>
            <th>帖子数</th>
            <th>排序</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="cat in categories" :key="cat.id">
            <td>{{ cat.id }}</td>
            <td><strong>{{ cat.name }}</strong></td>
            <td>{{ cat.description }}</td>
            <td>{{ cat.post_count }}</td>
            <td>{{ cat.sort_order }}</td>
            <td>
              <div class="action-btns">
                <button class="btn btn-sm btn-outline" @click="editCategory(cat)">编辑</button>
                <button class="btn btn-sm btn-danger" @click="deleteCategory(cat)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 编辑分类弹窗 -->
      <div v-if="editingCat" class="card" style="background:var(--bg);margin-top:16px">
        <h4 class="mb-4">编辑分类</h4>
        <div class="form-group">
          <label class="form-label">名称</label>
          <input v-model="editingCat.name" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">描述</label>
          <input v-model="editingCat.description" class="form-input" />
        </div>
        <div class="flex gap-2">
          <button class="btn btn-primary btn-sm" @click="updateCategory">保存</button>
          <button class="btn btn-outline btn-sm" @click="editingCat = null">取消</button>
        </div>
      </div>
    </div>

    <!-- 帖子管理 -->
    <div v-if="activeTab === 'posts'" class="card">
      <h3 class="mb-4">帖子列表</h3>
      <div v-if="postMsg" class="message" :class="postMsgType">{{ postMsg }}</div>

      <table class="admin-table" v-if="adminPosts.length > 0">
        <thead>
          <tr>
            <th>ID</th>
            <th>标题</th>
            <th>作者</th>
            <th>分类</th>
            <th>浏览量</th>
            <th>评论</th>
            <th>点赞</th>
            <th>发布时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in adminPosts" :key="p.id">
            <td>{{ p.id }}</td>
            <td>
              <router-link :to="`/post/${p.id}`" class="post-link">{{ p.title }}</router-link>
            </td>
            <td>{{ p.username }}</td>
            <td>{{ p.category_name || '-' }}</td>
            <td>{{ p.view_count }}</td>
            <td>{{ p.comment_count }}</td>
            <td>{{ p.like_count }}</td>
            <td class="text-sm">{{ formatDate(p.created_at) }}</td>
            <td>
              <div class="action-btns">
                <button
                  class="btn btn-sm btn-outline"
                  @click="togglePin(p)"
                >
                  {{ p.is_pinned ? '取消置顶' : '置顶' }}
                </button>
                <button class="btn btn-sm btn-danger" @click="deletePost(p)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="text-center" style="padding:40px;color:var(--text-secondary)">暂无帖子</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const activeTab = ref('users')

// 统计数据
const stats = ref({ total_users: 0, total_posts: 0, total_comments: 0, total_likes: 0, today_users: 0, today_posts: 0, today_comments: 0 })

// 用户管理
const users = ref([])
const userMsg = ref('')
const userMsgType = ref('message-success')

// 分类管理
const categories = ref([])
const showAddCat = ref(false)
const editingCat = ref(null)
const newCat = ref({ name: '', description: '' })
const catMsg = ref('')
const catMsgType = ref('message-success')

// 帖子管理
const adminPosts = ref([])
const postMsg = ref('')
const postMsgType = ref('message-success')

async function fetchStats() {
  try {
    const res = await api.get('/admin/stats')
    stats.value = res.data.stats
  } catch (err) { console.error(err) }
}

async function fetchUsers() {
  try {
    const res = await api.get('/admin/users')
    users.value = res.data.users.map(u => ({ ...u, _newRole: u.role }))
  } catch (err) { console.error(err) }
}

async function fetchCategories() {
  try {
    const res = await api.get('/categories')
    categories.value = res.data.categories
  } catch (err) { console.error(err) }
}

async function fetchAdminPosts() {
  try {
    const res = await api.get('/admin/posts')
    adminPosts.value = res.data.posts
  } catch (err) { console.error(err) }
}

// 用户操作
async function changeRole(user) {
  try {
    await api.put(`/admin/users/${user.id}`, { role: user._newRole })
    user.role = user._newRole
    userMsg.value = `用户 ${user.username} 角色已更新为 ${user._newRole}`
    userMsgType.value = 'message-success'
  } catch (err) {
    user._newRole = user.role
    userMsg.value = err.response?.data?.message || '操作失败'
    userMsgType.value = 'message-error'
  }
}

async function deleteUser(user) {
  if (!confirm(`确定要删除用户 "${user.username}" 吗？其所有帖子和评论也将被删除。`)) return
  try {
    await api.delete(`/admin/users/${user.id}`)
    users.value = users.value.filter(u => u.id !== user.id)
    userMsg.value = '用户已删除'
    userMsgType.value = 'message-success'
    fetchStats()
  } catch (err) {
    userMsg.value = err.response?.data?.message || '删除失败'
    userMsgType.value = 'message-error'
  }
}

// 分类操作
async function addCategory() {
  if (!newCat.value.name) {
    catMsg.value = '请输入分类名称'
    catMsgType.value = 'message-error'
    return
  }
  try {
    const res = await api.post('/categories', newCat.value)
    categories.value.push(res.data.category)
    newCat.value = { name: '', description: '' }
    showAddCat.value = false
    catMsg.value = '分类已添加'
    catMsgType.value = 'message-success'
  } catch (err) {
    catMsg.value = err.response?.data?.message || '添加失败'
    catMsgType.value = 'message-error'
  }
}

function editCategory(cat) {
  editingCat.value = { ...cat }
}

async function updateCategory() {
  try {
    const res = await api.put(`/categories/${editingCat.value.id}`, editingCat.value)
    const idx = categories.value.findIndex(c => c.id === editingCat.value.id)
    if (idx !== -1) categories.value[idx] = res.data.category
    editingCat.value = null
    catMsg.value = '分类已更新'
    catMsgType.value = 'message-success'
  } catch (err) {
    catMsg.value = err.response?.data?.message || '更新失败'
    catMsgType.value = 'message-error'
  }
}

async function deleteCategory(cat) {
  if (!confirm(`确定要删除分类 "${cat.name}" 吗？`)) return
  try {
    await api.delete(`/categories/${cat.id}`)
    categories.value = categories.value.filter(c => c.id !== cat.id)
    catMsg.value = '分类已删除'
    catMsgType.value = 'message-success'
  } catch (err) {
    catMsg.value = err.response?.data?.message || '删除失败'
    catMsgType.value = 'message-error'
  }
}

// 帖子操作
async function togglePin(post) {
  try {
    const res = await api.put(`/admin/posts/${post.id}/pin`)
    post.is_pinned = res.data.is_pinned
    postMsg.value = res.data.message
    postMsgType.value = 'message-success'
  } catch (err) {
    postMsg.value = err.response?.data?.message || '操作失败'
    postMsgType.value = 'message-error'
  }
}

async function deletePost(post) {
  if (!confirm(`确定要删除帖子 "${post.title}" 吗？`)) return
  try {
    await api.delete(`/posts/${post.id}`)
    adminPosts.value = adminPosts.value.filter(p => p.id !== post.id)
    postMsg.value = '帖子已删除'
    postMsgType.value = 'message-success'
    fetchStats()
  } catch (err) {
    postMsg.value = err.response?.data?.message || '删除失败'
    postMsgType.value = 'message-error'
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchStats()
  fetchUsers()
  fetchCategories()
  fetchAdminPosts()
})
</script>

<style scoped>
.admin-title {
  font-size: 24px;
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--card-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 36px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.stat-sub {
  font-size: 12px;
  color: var(--success);
  margin-top: 2px;
}

.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
  background: var(--card-bg);
  border-radius: var(--radius);
  padding: 4px;
  box-shadow: var(--shadow);
}

.tabs button {
  flex: 1;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.tabs button.active {
  background: var(--primary);
  color: white;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.admin-table th {
  text-align: left;
  padding: 12px;
  background: var(--bg);
  font-weight: 600;
  border-bottom: 2px solid var(--border);
  white-space: nowrap;
}

.admin-table td {
  padding: 12px;
  border-bottom: 1px solid var(--border);
}

.admin-table tr:hover td {
  background: #fafafa;
}

.action-btns {
  display: flex;
  gap: 6px;
  align-items: center;
}

.post-link {
  color: var(--primary);
  font-weight: 500;
  max-width: 200px;
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .admin-table {
    display: block;
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
