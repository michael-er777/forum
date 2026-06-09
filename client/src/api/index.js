import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器：自动附带 Token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('forum_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：处理 401 自动登出
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // 清除登录状态
      localStorage.removeItem('forum_token')
      localStorage.removeItem('forum_user')
      // 如果不在登录页则跳转
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
