<template>
  <nav class="navbar">
    <div class="container nav-inner">
      <div class="nav-left">
        <router-link to="/" class="nav-brand">💬 简易论坛</router-link>
        <div class="nav-links">
          <router-link to="/" class="nav-link">首页</router-link>
        </div>
      </div>

      <div class="nav-center">
        <form class="search-form" @submit.prevent="doSearch">
          <input
            v-model="searchText"
            type="text"
            class="search-input"
            placeholder="搜索帖子..."
          />
          <button type="submit" class="search-btn">🔍</button>
        </form>
      </div>

      <div class="nav-right">
        <template v-if="authStore.isLoggedIn">
          <router-link to="/post/create" class="btn btn-primary btn-sm">✏️ 发帖</router-link>
          <div class="user-dropdown">
            <button class="user-btn" @click="toggleDropdown">
              <span class="user-avatar">{{ authStore.user?.username?.charAt(0)?.toUpperCase() }}</span>
              <span class="user-name">{{ authStore.user?.username }}</span>
            </button>
            <div v-if="showDropdown" class="dropdown-menu" @click.stop>
              <router-link :to="`/profile/${authStore.user?.id}`" class="dropdown-item" @click="showDropdown = false">
                👤 个人中心
              </router-link>
              <router-link v-if="authStore.isAdmin" to="/admin" class="dropdown-item" @click="showDropdown = false">
                ⚙️ 管理后台
              </router-link>
              <div class="dropdown-divider"></div>
              <a href="#" class="dropdown-item" @click.prevent="handleLogout">🚪 退出登录</a>
            </div>
          </div>
        </template>
        <template v-else>
          <router-link to="/login" class="btn btn-outline btn-sm">登录</router-link>
          <router-link to="/register" class="btn btn-primary btn-sm">注册</router-link>
        </template>
      </div>

      <!-- 移动端菜单按钮 -->
      <button class="mobile-menu-btn" @click="showMobileMenu = !showMobileMenu">☰</button>
    </div>

    <!-- 移动端搜索 -->
    <div v-if="showMobileMenu" class="mobile-menu">
      <form class="mobile-search" @submit.prevent="doSearch">
        <input v-model="searchText" type="text" class="form-input" placeholder="搜索帖子..." />
        <button type="submit" class="btn btn-primary btn-sm mt-2" style="width:100%">搜索</button>
      </form>
      <div class="mobile-links">
        <router-link to="/" class="mobile-link" @click="showMobileMenu = false">首页</router-link>
        <template v-if="authStore.isLoggedIn">
          <router-link to="/post/create" class="mobile-link" @click="showMobileMenu = false">发帖</router-link>
          <router-link :to="`/profile/${authStore.user?.id}`" class="mobile-link" @click="showMobileMenu = false">个人中心</router-link>
          <router-link v-if="authStore.isAdmin" to="/admin" class="mobile-link" @click="showMobileMenu = false">管理后台</router-link>
          <a href="#" class="mobile-link" @click.prevent="handleLogout">退出登录</a>
        </template>
        <template v-else>
          <router-link to="/login" class="mobile-link" @click="showMobileMenu = false">登录</router-link>
          <router-link to="/register" class="mobile-link" @click="showMobileMenu = false">注册</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const searchText = ref('')
const showDropdown = ref(false)
const showMobileMenu = ref(false)

function doSearch() {
  const q = searchText.value.trim()
  if (q) {
    showDropdown.value = false
    showMobileMenu.value = false
    router.push({ name: 'Home', query: { search: q } })
  }
}

function toggleDropdown() {
  showDropdown.value = !showDropdown.value
}

function handleLogout() {
  authStore.logout()
  showDropdown.value = false
  showMobileMenu.value = false
  router.push('/')
}

// 点击外部关闭下拉菜单
if (typeof window !== 'undefined') {
  window.addEventListener('click', () => {
    showDropdown.value = false
  })
}
</script>

<style scoped>
.navbar {
  background: var(--card-bg);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  gap: 16px;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-brand {
  font-size: 20px;
  font-weight: 700;
  color: var(--text) !important;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  gap: 4px;
}

.nav-link {
  padding: 6px 14px;
  border-radius: var(--radius);
  color: var(--text-secondary) !important;
  font-size: 14px;
  transition: all 0.2s;
}

.nav-link:hover,
.nav-link.router-link-active {
  background: var(--bg);
  color: var(--primary) !important;
}

.nav-center {
  flex: 1;
  max-width: 400px;
}

.search-form {
  display: flex;
  gap: 0;
}

.search-input {
  flex: 1;
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-right: none;
  border-radius: var(--radius) 0 0 var(--radius);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: var(--primary);
}

.search-btn {
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-left: none;
  border-radius: 0 var(--radius) var(--radius) 0;
  background: var(--bg);
  cursor: pointer;
  font-size: 16px;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-dropdown {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.user-btn:hover {
  border-color: var(--primary);
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 160px;
  background: white;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  z-index: 200;
  padding: 4px;
}

.dropdown-item {
  display: block;
  padding: 8px 14px;
  border-radius: 4px;
  font-size: 14px;
  color: var(--text) !important;
  transition: background 0.15s;
}

.dropdown-item:hover {
  background: var(--bg);
}

.dropdown-divider {
  height: 1px;
  background: var(--border);
  margin: 4px 0;
}

.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  padding: 4px 8px;
}

.mobile-menu {
  display: none;
  padding: 16px;
  border-top: 1px solid var(--border);
  background: white;
}

@media (max-width: 768px) {
  .nav-links,
  .nav-center,
  .nav-right {
    display: none;
  }

  .mobile-menu-btn {
    display: block;
  }

  .mobile-menu {
    display: block;
  }

  .mobile-links {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 12px;
  }

  .mobile-link {
    display: block;
    padding: 10px 14px;
    border-radius: var(--radius);
    color: var(--text) !important;
    font-size: 14px;
  }

  .mobile-link:hover {
    background: var(--bg);
  }
}
</style>
