import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('forum_user') || 'null'))
  const token = ref(localStorage.getItem('forum_token') || '')

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  function setAuth(data) {
    token.value = data.token
    user.value = data.user
    localStorage.setItem('forum_token', data.token)
    localStorage.setItem('forum_user', JSON.stringify(data.user))
  }

  async function login(username, password) {
    const res = await api.post('/auth/login', { username, password })
    setAuth(res.data)
    return res.data
  }

  async function register(username, password, email) {
    const res = await api.post('/auth/register', { username, password, email })
    setAuth(res.data)
    return res.data
  }

  async function fetchUser() {
    try {
      const res = await api.get('/auth/me')
      user.value = res.data.user
      localStorage.setItem('forum_user', JSON.stringify(res.data.user))
    } catch {
      logout()
    }
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('forum_token')
    localStorage.removeItem('forum_user')
  }

  return { user, token, isLoggedIn, isAdmin, login, register, fetchUser, logout, setAuth }
})
