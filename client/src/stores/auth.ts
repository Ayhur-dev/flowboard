import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/lib/api'
import { socket } from '@/lib/socket'
import type { User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const ready = ref(false)
  let initPromise: Promise<void> | null = null

  function connectSocket() {
    if (!socket.connected) {
      socket.connect()
    }
  }

  function clear() {
    user.value = null
    socket.disconnect()
  }

  function init() {
    if (!initPromise) {
      initPromise = (async () => {
        try {
          const { data } = await api.get<{ user: User }>('/auth/me')
          user.value = data.user
          connectSocket()
        } catch {
          user.value = null
        } finally {
          ready.value = true
        }
      })()
    }
    return initPromise
  }

  async function register(name: string, email: string, password: string) {
    const { data } = await api.post<{ user: User }>('/auth/register', { name, email, password })
    user.value = data.user
    connectSocket()
  }

  async function login(email: string, password: string) {
    const { data } = await api.post<{ user: User }>('/auth/login', { email, password })
    user.value = data.user
    connectSocket()
  }

  async function logout() {
    await api.post('/auth/logout').catch(() => null)
    clear()
  }

  return { user, ready, init, register, login, logout, clear }
})
