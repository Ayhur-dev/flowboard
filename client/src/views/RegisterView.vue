<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import BaseInput from '@/components/BaseInput.vue'
import { errorMessage } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.register(name.value, email.value, password.value)
    await router.push('/')
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Create your account" subtitle="Start organising work in real time.">
    <form class="space-y-4" @submit.prevent="submit">
      <BaseInput v-model="name" label="Name" autocomplete="name" />
      <BaseInput v-model="email" label="Email" type="email" autocomplete="email" />
      <BaseInput
        v-model="password"
        label="Password (min 8 characters)"
        type="password"
        autocomplete="new-password"
      />
      <p v-if="error" class="text-sm text-danger">{{ error }}</p>
      <button type="submit" :disabled="loading" class="btn btn-primary w-full">
        {{ loading ? 'Creating account...' : 'Register' }}
      </button>
    </form>
    <p class="mt-5 text-center text-sm text-muted">
      Already registered?
      <RouterLink to="/login" class="font-medium text-accent hover:underline">Log in</RouterLink>
    </p>
  </AuthLayout>
</template>
