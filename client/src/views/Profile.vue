<template>
  <div class="container" style="max-width:800px">
    <!-- 加载中 -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <template v-else-if="profileUser">
      <!-- 用户信息卡片 -->
      <div class="card profile-header">
        <div class="profile-info">
          <div class="profile-avatar-lg">
            {{ profileUser.username?.charAt(0)?.toUpperCase() }}
          </div>
          <div class="profile-details">
            <h2 class="profile-name">
              {{ profileUser.username }}
              <span v-if="profileUser.role === 'admin'" class="tag tag-red">管理员</span>
            </h2>
            <p class="text-secondary text-sm">📧 {{ profileUser.email }}</p>
            <p v-if="profileUser.bio" class="mt-2">{{ profileUser.bio }}</p>
            <p class="text-secondary text-sm mt-2">
              🗓️ 注册于 {{ formatDate(profileUser.created_at) }}
            </p>
          </div>
        </div>

        <!-- 编辑资料按钮（仅本人） -->
        <button
          v-if="isOwner"
          class="btn btn-outline btn-sm"
          @click="showEditForm = !showEditForm"
        >
          {{ showEditForm ? '取消编辑' : '✏️ 编辑资料' }}
        </button>
      </div>

      <!-- 编辑资料表单 -->
      <div v-if="showEditForm && isOwner" class="card">
        <h3 class="mb-4">编辑个人资料</h3>
        <div v-if="editError" class="message message-error">{{ editError }}</div>
        <div v-if="editSuccess" class="message message-success">{{ editSuccess }}</div>

        <div class="form-group">
          <label class="form-label">个人简介</label>
          <textarea v-model="editForm.bio" class="form-textarea" style="min-height:80px" placeholder="介绍下自己..."></textarea>
        </div>
        <button class="btn btn-primary" @click="updateProfile" :disabled="editLoading">保存</button>

        <hr style="margin:20px 0;border-color:var(--border)" />
        <h4 class="mb-4">🔒 修改密码</h4>
        <div v-if="pwdError" class="message message-error">{{ pwdError }}</div>
        <div v-if="pwdSuccess" class="message message-success">{{ pwdSuccess }}</div>
        <div class="form-group">
          <label class="form-label">旧密码</label>
          <input v-model="pwdForm.oldPassword" type="password" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">新密码</label>
          <input v-model="pwdForm.newPassword" type="password" class="form-input" />
        </div>
        <button class="btn btn-primary" @click="updatePassword" :disabled="pwdLoading">修改密码</button>
      </div>

      <!-- 用户帖子列表 -->
      <div class="card">
        <h3 class="mb-4">📝 发布的帖子</h3>
        <div v-if="userPosts.length > 0">
          <PostCard v-for="post in userPosts" :key="post.id" :post="post" />
        </div>
        <div v-else class="text-center" style="padding:30px;color:var(--text-secondary)">
          暂无帖子
        </div>
        <Pagination
          v-if="postPagination.totalPages > 1"
          :page="postPagination.page"
          :total-pages="postPagination.totalPages"
          :total="postPagination.total"
          @change="changePostPage"
        />
      </div>
    </template>

    <!-- 用户不存在 -->
    <div v-else class="card text-center" style="padding:60px">
      <p style="font-size:48px">👤</p>
      <p class="text-secondary mt-4">用户不存在</p>
      <router-link to="/" class="btn btn-primary mt-4">返回首页</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api'
import PostCard from '../components/PostCard.vue'
import Pagination from '../components/Pagination.vue'

const route = useRoute()
const authStore = useAuthStore()

const profileUser = ref(null)
const loading = ref(true)
const userPosts = ref([])
const postPagination = ref({ page: 1, pageSize: 10, total: 0, totalPages: 0 })

const showEditForm = ref(false)
const editForm = ref({ bio: '' })
const editLoading = ref(false)
const editError = ref('')
const editSuccess = ref('')

const pwdForm = ref({ oldPassword: '', newPassword: '' })
const pwdLoading = ref(false)
const pwdError = ref('')
const pwdSuccess = ref('')

const isOwner = computed(() => {
  return authStore.user?.id === profileUser.value?.id
})

async function fetchProfile() {
  loading.value = true
  try {
    // 获取用户信息
    const userId = route.params.id || authStore.user?.id
    if (!userId) {
      loading.value = false
      return
    }

    // 通过帖子作者信息获取用户资料
    const res = await api.get('/posts', {
      params: { page: 1, pageSize: 1 }
    })

    // 获取用户发布的帖子来获取用户信息
    const postsRes = await api.get('/posts', {
      params: { page: postPagination.value.page, pageSize: 10 }
    })

    // 找到目标用户的帖子
    const targetId = parseInt(userId)
    const userPostsData = postsRes.data.posts.filter(p => p.user_id === targetId)

    if (userPostsData.length > 0 || postsRes.data.posts.length > 0) {
      // 从第一条帖子获取用户基础信息
      const firstPost = postsRes.data.posts.find(p => p.user_id === targetId)
      if (firstPost) {
        profileUser.value = {
          id: targetId,
          username: firstPost.username,
          avatar: firstPost.avatar
        }
      }

      userPosts.value = userPostsData
      postPagination.value = {
        page: 1,
        pageSize: 10,
        total: userPostsData.length,
        totalPages: Math.ceil(userPostsData.length / 10)
      }
    }

    // 如果是当前用户自己，使用 store 中的数据
    if (isOwner.value && authStore.user) {
      profileUser.value = {
        ...profileUser.value || {},
        ...authStore.user,
        id: authStore.user.id,
        username: authStore.user.username,
        email: authStore.user.email,
        role: authStore.user.role,
        bio: authStore.user.bio,
        avatar: authStore.user.avatar,
        created_at: authStore.user.created_at
      }
      editForm.value.bio = authStore.user.bio || ''
    }
  } catch (err) {
    console.error('获取用户信息失败:', err)
  } finally {
    loading.value = false
  }
}

async function fetchUserPosts() {
  // 简单实现：获取所有帖子并过滤
  try {
    const res = await api.get('/posts', {
      params: { page: postPagination.value.page, pageSize: 10 }
    })
    const targetId = parseInt(route.params.id) || authStore.user?.id
    const filtered = res.data.posts.filter(p => p.user_id === targetId)
    userPosts.value = filtered
    postPagination.value = {
      page: postPagination.value.page,
      pageSize: 10,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / 10)
    }
  } catch (err) {
    console.error('获取用户帖子失败:', err)
  }
}

function changePostPage(page) {
  postPagination.value.page = page
  fetchUserPosts()
}

async function updateProfile() {
  editError.value = ''
  editSuccess.value = ''
  editLoading.value = true
  try {
    const res = await api.put('/auth/profile', { bio: editForm.value.bio })
    authStore.user = res.data.user
    profileUser.value.bio = res.data.user.bio
    localStorage.setItem('forum_user', JSON.stringify(res.data.user))
    editSuccess.value = '资料已更新'
    showEditForm.value = false
  } catch (err) {
    editError.value = err.response?.data?.message || '更新失败'
  } finally {
    editLoading.value = false
  }
}

async function updatePassword() {
  pwdError.value = ''
  pwdSuccess.value = ''
  if (!pwdForm.value.oldPassword || !pwdForm.value.newPassword) {
    pwdError.value = '请填写完整'
    return
  }
  pwdLoading.value = true
  try {
    await api.put('/auth/password', pwdForm.value)
    pwdSuccess.value = '密码修改成功'
    pwdForm.value = { oldPassword: '', newPassword: '' }
  } catch (err) {
    pwdError.value = err.response?.data?.message || '修改失败'
  } finally {
    pwdLoading.value = false
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchProfile()
  fetchUserPosts()
})
</script>

<style scoped>
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.profile-info {
  display: flex;
  gap: 20px;
  align-items: center;
}

.profile-avatar-lg {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), #8b5cf6);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  flex-shrink: 0;
}

.profile-details {
  flex: 1;
}

.profile-name {
  font-size: 22px;
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 480px) {
  .profile-info {
    flex-direction: column;
    text-align: center;
  }
}
</style>
