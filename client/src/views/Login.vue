<template>
  <div class="container" style="max-width:440px">
    <div class="card auth-card">
      <h2 class="auth-title">🔐 登录论坛</h2>
      <p class="auth-subtitle">欢迎回来，请登录你的账号</p>

      <div v-if="errorMsg" class="message message-error">{{ errorMsg }}</div>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input
            v-model="form.username"
            type="text"
            class="form-input"
            placeholder="请输入用户名"
            required
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            placeholder="请输入密码"
            required
            autocomplete="current-password"
          />
        </div>

        <button type="submit" class="btn btn-primary btn-lg" style="width:100%" :disabled="loading">
          <span v-if="loading" class="spinner" style="width:18px;height:18px;border-width:2px"></span>
          <span v-else>登录</span>
        </button>
      </form>

      <p class="auth-footer">
        还没有账号？<router-link to="/register">立即注册 →</router-link>
      </p>

      <div class="demo-hint">
        <p>🔑 演示账号</p>
        <p>管理员: admin / admin123</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = ref({ username: '', password: '' })
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true
  try {
    await authStore.login(form.value.username, form.value.password)
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (err) {
    errorMsg.value = err.response?.data?.message || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-card {
  padding: 40px;
  margin-top: 40px;
}

.auth-title {
  font-size: 24px;
  text-align: center;
}

.auth-subtitle {
  text-align: center;
  color: var(--text-secondary);
  margin-top: 8px;
  font-size: 14px;
}

.auth-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: var(--text-secondary);
}

.demo-hint {
  margin-top: 20px;
  padding: 12px;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: var(--radius);
  font-size: 13px;
  color: #92400e;
  text-align: center;
}

.demo-hint p {
  margin: 2px 0;
}
</style>
