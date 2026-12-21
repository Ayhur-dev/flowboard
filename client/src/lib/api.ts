import axios from 'axios'
import { socket } from './socket'

export const api = axios.create({ baseURL: '/api', withCredentials: true })

let unauthorizedHandler: (() => void) | null = null

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

api.interceptors.request.use((config) => {
  if (socket.id) {
    config.headers.set('x-socket-id', socket.id)
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? ''
    if (error.response?.status === 401 && !url.startsWith('/auth/')) {
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)

export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      { message?: string; details?: { field: string; message: string }[] } | undefined

    if (data?.details?.length) {
      return data.details.map((item) => `${item.field}: ${item.message}`).join(', ')
    }
    if (data?.message) {
      return data.message
    }
    if (!err.response) {
      return 'Cannot reach the server'
    }
  }
  return 'Something went wrong'
}
