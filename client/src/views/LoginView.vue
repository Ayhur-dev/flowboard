<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import BaseInput from '@/components/BaseInput.vue'
import { errorMessage } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

function safeRedirect() {
  const target = route.query.redirect
  if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')) {
    return target
  }
  return '/'
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    await router.push(safeRedirect())
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Welcome back" subtitle="Log in to pick up where you left off.">
    <form class="space-y-4" @submit.prevent="submit">
      <BaseInput v-model="email" label="Email" type="email" autocomplete="email" />
      <BaseInput
        v-model="password"
        label="Password"
        type="password"
        autocomplete="current-password"
      />
      <p v-if="error" class="text-sm text-danger">{{ error }}</p>
      <button type="submit" :disabled="loading" class="btn btn-primary w-full">
        {{ loading ? 'Logging in...' : 'Log in' }}
      </button>
    </form>
    <p class="mt-5 text-center text-sm text-muted">
      No account?
      <RouterLink to="/register" class="font-medium text-accent hover:underline"
        >Register</RouterLink
      >
    </p>
  </AuthLayout>
</template>
