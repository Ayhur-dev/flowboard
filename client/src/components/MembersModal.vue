<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBoardStore } from '@/stores/board'
import type { Role } from '@/types'

const emit = defineEmits<{ close: [] }>()
const store = useBoardStore()
const auth = useAuthStore()
const router = useRouter()

const roles: Role[] = ['admin', 'member', 'viewer']
const email = ref('')
const role = ref<Role>('member')
const inviting = ref(false)
const confirmingId = ref<string | null>(null)
let confirmTimer: number | undefined

const members = computed(() => store.board?.members ?? [])
const ownerId = computed(() => store.board?.owner)
const myId = computed(() => auth.user?.id)

async function invite() {
  const value = email.value.trim()
  if (!value || inviting.value) return

  inviting.value = true
  const ok = await store.inviteMember(value, role.value)
  inviting.value = false

  if (ok) email.value = ''
}

function onRole(userId: string, event: Event) {
  const value = (event.target as HTMLSelectElement).value as Role
  void store.changeMemberRole(userId, value)
}

function arm(id: string) {
  confirmingId.value = id
  window.clearTimeout(confirmTimer)
  confirmTimer = window.setTimeout(() => {
    confirmingId.value = null
  }, 3000)
}

async function remove(userId: string) {
  if (confirmingId.value !== userId) {
    arm(userId)
    return
  }

  window.clearTimeout(confirmTimer)
  confirmingId.value = null
  await store.removeMember(userId)
}

async function leave() {
  if (confirmingId.value !== 'leave') {
    arm('leave')
    return
  }

  window.clearTimeout(confirmTimer)
  confirmingId.value = null

  if (myId.value && (await store.removeMember(myId.value))) {
    emit('close')
    await router.push({ name: 'boards' })
  }
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.clearTimeout(confirmTimer)
})
</script>

<template>
  <div class="modal-backdrop" @mousedown.self="emit('close')">
    <div class="modal-card" role="dialog" aria-modal="true" aria-label="Board members">
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 class="flex items-center gap-2 text-lg font-bold">
          Members <span class="count">{{ members.length }}</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="Close" @click="emit('close')">
          &times;
        </button>
      </div>

      <form v-if="store.isAdmin" class="mb-6 flex flex-wrap gap-2" @submit.prevent="invite">
        <input
          v-model="email"
          type="email"
          required
          class="input min-w-0 flex-1"
          placeholder="Invite by email"
        />
        <select v-model="role" class="input w-auto capitalize" aria-label="Role for the invite">
          <option v-for="item in roles" :key="item" :value="item">{{ item }}</option>
        </select>
        <button type="submit" class="btn btn-primary" :disabled="inviting || !email.trim()">
          {{ inviting ? 'Inviting...' : 'Invite' }}
        </button>
      </form>

      <TransitionGroup name="tile" tag="ul" class="space-y-2">
        <li
          v-for="(member, index) in members"
          :key="member.id"
          class="flex items-center gap-3 rounded-xl border border-line px-3 py-2"
          :style="{ '--i': index }"
        >
          <span class="avatar">{{ member.name.charAt(0).toUpperCase() }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold">
              {{ member.name }}
              <span v-if="member.id === myId" class="ml-1 font-normal text-muted">(you)</span>
            </p>
            <p class="truncate text-xs text-muted">{{ member.email }}</p>
          </div>

          <span v-if="member.id === ownerId" class="pill">owner</span>
          <select
            v-else-if="store.isAdmin && member.id !== myId"
            class="input w-auto py-1 text-sm capitalize"
            :value="member.role"
            :aria-label="`Role for ${member.name}`"
            @change="onRole(member.id, $event)"
          >
            <option v-for="item in roles" :key="item" :value="item">{{ item }}</option>
          </select>
          <span v-else class="pill">{{ member.role }}</span>

          <button
            v-if="store.isAdmin && member.id !== myId && member.id !== ownerId"
            type="button"
            class="icon-btn"
            :class="{ danger: confirmingId === member.id }"
            :aria-label="`Remove ${member.name}`"
            :title="confirmingId === member.id ? 'Click again to remove' : 'Remove from board'"
            @click="remove(member.id)"
          >
            &times;
          </button>
        </li>
      </TransitionGroup>

      <div class="mt-6">
        <button
          v-if="!store.isOwner"
          type="button"
          class="btn btn-ghost w-full"
          :class="{ 'text-danger': confirmingId === 'leave' }"
          @click="leave"
        >
          {{ confirmingId === 'leave' ? 'Click again to leave this board' : 'Leave board' }}
        </button>
        <p v-else class="text-center text-xs text-muted">
          You own this board, so you can't leave it. You can delete it instead.
        </p>
      </div>
    </div>
  </div>
</template>
