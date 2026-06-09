<template>
  <div class="container" style="max-width:440px">
    <div class="card auth-card">
      <h2 class="auth-title">📝 注册账号</h2>
      <p class="auth-subtitle">创建你的论坛账号</p>

      <div v-if="errorMsg" class="message message-error">{{ errorMsg }}</div>

      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input
            v-model="form.username"
            type="text"
            class="form-input"
            placeholder="2-20个字符"
            required
            minlength="2"
            maxlength="20"
          />
        </div>

        <div class="form-group">
          <label class="form-label">邮箱</label>
          <input
            v-model="form.email"
            type="email"
            class="form-input"
            placeholder="请输入邮箱地址"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            placeholder="至少6位密码"
            required
            minlength="6"
          />
        </div>

        <div class="form-group">
          <label class="form-label">确认密码</label>
          <input
            v-model="form.confirmPassword"
            type="password"
            class="form-input"
            placeholder="再次输入密码"
            required
          />
          <p v-if="form.confirmPassword && form.password !== form.confirmPassword" class="form-error">
            两次密码输入不一致
          </p>
        </div>

        <button
          type="submit"
          class="btn btn-primary btn-lg"
          style="width:100%"
          :disabled="loading || form.password !== form.confirmPassword"
        >
          <span v-if="loading" class="spinner" style="width:18px;height:18px;border-width:2px"></span>
          <span v-else>注册</span>
        </button>
      </form>

      <p class="auth-footer">
        已有账号？<router-link to="/login">立即登录 →</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({ username: '', email: '', password: '', confirmPassword: '' })
const loading = ref(false)
const errorMsg = ref('')

async function handleRegister() {
  errorMsg.value = ''
  if (form.value.password !== form.value.confirmPassword) {
    errorMsg.value = '两次密码输入不一致'
    return
  }
  loading.value = true
  try {
    await authStore.register(form.value.username, form.value.password, form.value.email)
    router.push('/')
  } catch (err) {
    errorMsg.value = err.response?.data?.message || '注册失败，请重试'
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
</style>
