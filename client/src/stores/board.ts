import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api, errorMessage } from '@/lib/api'
import { socket } from '@/lib/socket'
import { useAuthStore } from '@/stores/auth'
import type { BoardDetail, Card, ListWithCards, Member, Role } from '@/types'

type ListDto = Omit<ListWithCards, 'cards'>
type CardPatch = Partial<Pick<Card, 'title' | 'description' | 'labels' | 'dueDate' | 'assignees'>>

const GAP = 1000

function byPosition(a: { position: number }, b: { position: number }) {
  return a.position - b.position
}

function between(prev: number | null, next: number | null) {
  if (prev === null && next === null) return GAP
  if (prev === null) return (next as number) - GAP
  if (next === null) return prev + GAP
  return (prev + next) / 2
}

export const useBoardStore = defineStore('board', () => {
  const board = ref<BoardDetail | null>(null)
  const lists = ref<ListWithCards[]>([])
  const loading = ref(true)
  const error = ref('')
  const notice = ref('')
  const closed = ref<'deleted' | 'revoked' | null>(null)
  const online = ref(socket.connected)
  const flashing = ref(new Set<string>())
  let boardId = ''
  let noticeTimer: number | undefined
  let leaving = false

  const canEdit = computed(() => board.value !== null && board.value.role !== 'viewer')
  const isAdmin = computed(() => board.value?.role === 'admin')
  const isOwner = computed(
    () => board.value !== null && board.value.owner === useAuthStore().user?.id,
  )

  function showNotice(message: string) {
    notice.value = message
    window.clearTimeout(noticeTimer)
    noticeTimer = window.setTimeout(() => {
      notice.value = ''
    }, 4000)
  }

  function flash(id: string) {
    flashing.value.add(id)
    window.setTimeout(() => flashing.value.delete(id), 1600)
  }

  function findList(id: string) {
    return lists.value.find((list) => list.id === id)
  }

  function findCard(id: string) {
    for (const list of lists.value) {
      const card = list.cards.find((item) => item.id === id)
      if (card) return { list, card }
    }
    return null
  }

  function upsertList(dto: ListDto) {
    const existing = findList(dto.id)
    if (existing) {
      existing.title = dto.title
      existing.position = dto.position
    } else {
      lists.value.push({ ...dto, cards: [] })
    }
    lists.value.sort(byPosition)
  }

  function dropList(id: string) {
    lists.value = lists.value.filter((list) => list.id !== id)
  }

  function placeCard(card: Card) {
    const found = findCard(card.id)

    if (found && found.list.id === card.list) {
      Object.assign(found.card, card)
      found.list.cards.sort(byPosition)
      return
    }

    const destination = findList(card.list)
    if (found) {
      found.list.cards = found.list.cards.filter((item) => item.id !== card.id)
    }
    if (!destination) return

    destination.cards.push(found ? Object.assign(found.card, card) : card)
    destination.cards.sort(byPosition)
  }

  function dropCard(id: string) {
    const found = findCard(id)
    if (found) {
      found.list.cards = found.list.cards.filter((item) => item.id !== id)
    }
  }

  function setCards(listId: string, cards: Card[]) {
    const list = findList(listId)
    if (list) list.cards = cards
  }

  function addMember(member: Member) {
    if (board.value && !board.value.members.some((item) => item.id === member.id)) {
      board.value.members.push(member)
    }
  }

  function updateMember(member: { id: string; role: Role }) {
    if (!board.value) return

    const found = board.value.members.find((item) => item.id === member.id)
    if (found) found.role = member.role

    if (member.id === useAuthStore().user?.id) {
      board.value.role = member.role
    }
  }

  function dropMember(userId: string) {
    if (board.value) {
      board.value.members = board.value.members.filter((item) => item.id !== userId)
    }
  }

  async function load(id: string, silent = false) {
    boardId = id
    if (!silent) loading.value = true

    try {
      const [detail, content] = await Promise.all([
        api.get<{ board: BoardDetail }>(`/boards/${id}`),
        api.get<{ lists: ListWithCards[] }>(`/boards/${id}/content`),
      ])
      board.value = detail.data.board
      lists.value = content.data.lists
      error.value = ''
    } catch (err) {
      if (!silent) error.value = errorMessage(err)
    } finally {
      loading.value = false
    }
  }

  async function createList(title: string) {
    try {
      const { data } = await api.post<{ list: ListDto }>(`/boards/${boardId}/lists`, { title })
      upsertList(data.list)
      return true
    } catch (err) {
      showNotice(errorMessage(err))
      return false
    }
  }

  async function renameList(id: string, title: string) {
    const list = findList(id)
    if (!list) return

    const previous = list.title
    list.title = title

    try {
      await api.patch(`/lists/${id}`, { title })
    } catch (err) {
      list.title = previous
      showNotice(errorMessage(err))
    }
  }

  async function deleteList(id: string) {
    try {
      await api.delete(`/lists/${id}`)
      dropList(id)
    } catch (err) {
      showNotice(errorMessage(err))
    }
  }

  async function commitListMove(id: string) {
    const index = lists.value.findIndex((list) => list.id === id)
    const list = lists.value[index]
    if (!list) return

    const prev = lists.value[index - 1] ?? null
    const next = lists.value[index + 1] ?? null
    list.position = between(prev?.position ?? null, next?.position ?? null)

    try {
      const { data } = await api.patch<{ list: ListDto }>(`/lists/${id}/move`, {
        prevId: prev?.id ?? null,
        nextId: next?.id ?? null,
      })
      list.position = data.list.position
    } catch (err) {
      showNotice(errorMessage(err))
      await load(boardId, true)
    }
  }

  async function createCard(listId: string, title: string) {
    try {
      const { data } = await api.post<{ card: Card }>(`/lists/${listId}/cards`, { title })
      placeCard(data.card)
      return true
    } catch (err) {
      showNotice(errorMessage(err))
      return false
    }
  }

  async function updateCard(id: string, patch: CardPatch) {
    try {
      const { data } = await api.patch<{ card: Card }>(`/cards/${id}`, patch)
      placeCard(data.card)
      return true
    } catch (err) {
      showNotice(errorMessage(err))
      return false
    }
  }

  async function deleteCard(id: string) {
    try {
      await api.delete(`/cards/${id}`)
      dropCard(id)
      return true
    } catch (err) {
      showNotice(errorMessage(err))
      return false
    }
  }

  async function commitCardMove(id: string, listId: string) {
    const destination = findList(listId)
    if (!destination) return

    const index = destination.cards.findIndex((card) => card.id === id)
    const card = destination.cards[index]
    if (!card) return

    const prev = destination.cards[index - 1] ?? null
    const next = destination.cards[index + 1] ?? null
    card.list = listId
    card.position = between(prev?.position ?? null, next?.position ?? null)

    try {
      const { data } = await api.patch<{ card: Card }>(`/cards/${id}/move`, {
        listId,
        prevId: prev?.id ?? null,
        nextId: next?.id ?? null,
      })
      card.position = data.card.position
    } catch (err) {
      showNotice(errorMessage(err))
      await load(boardId, true)
    }
  }

  async function renameBoard(title: string) {
    if (!board.value) return

    const previous = board.value.title
    board.value.title = title

    try {
      await api.patch(`/boards/${boardId}`, { title })
    } catch (err) {
      if (board.value) board.value.title = previous
      showNotice(errorMessage(err))
    }
  }

  async function deleteBoard() {
    try {
      await api.delete(`/boards/${boardId}`)
      leaving = true
      return true
    } catch (err) {
      showNotice(errorMessage(err))
      return false
    }
  }

  async function inviteMember(email: string, role: Role) {
    try {
      const { data } = await api.post<{ member: Member }>(`/boards/${boardId}/members`, {
        email,
        role,
      })
      addMember(data.member)
      return true
    } catch (err) {
      showNotice(errorMessage(err))
      return false
    }
  }

  async function changeMemberRole(userId: string, role: Role) {
    const found = board.value?.members.find((item) => item.id === userId)
    if (!found) return

    const previous = found.role
    updateMember({ id: userId, role })

    try {
      await api.patch(`/boards/${boardId}/members/${userId}`, { role })
    } catch (err) {
      updateMember({ id: userId, role: previous })
      showNotice(errorMessage(err))
    }
  }

  async function removeMember(userId: string) {
    const isSelf = userId === useAuthStore().user?.id
    if (isSelf) leaving = true

    try {
      await api.delete(`/boards/${boardId}/members/${userId}`)
      dropMember(userId)
      return true
    } catch (err) {
      leaving = false
      showNotice(errorMessage(err))
      return false
    }
  }

  async function setBackground(id: string) {
    if (!board.value || board.value.background === id) return

    const previous = board.value.background
    board.value.background = id

    try {
      await api.patch(`/boards/${boardId}/background`, { background: id })
    } catch (err) {
      if (board.value) board.value.background = previous
      showNotice(errorMessage(err))
    }
  }

  const listeners: Record<string, (payload: unknown) => void> = {
    'list:created': (p) => upsertList((p as { list: ListDto }).list),
    'list:updated': (p) => upsertList((p as { list: ListDto }).list),
    'list:moved': (p) => upsertList((p as { list: ListDto }).list),
    'list:deleted': (p) => dropList((p as { id: string }).id),
    'card:created': (p) => {
      const card = (p as { card: Card }).card
      placeCard(card)
      flash(card.id)
    },
    'card:updated': (p) => {
      const card = (p as { card: Card }).card
      placeCard(card)
      flash(card.id)
    },
    'card:moved': (p) => {
      const card = (p as { card: Card }).card
      placeCard(card)
      flash(card.id)
    },
    'card:deleted': (p) => dropCard((p as { id: string }).id),
    'board:updated': (p) => {
      if (board.value) board.value.title = (p as { title: string }).title
    },
    'board:background': (p) => {
      if (board.value) board.value.background = (p as { background: string }).background
    },
    'board:deleted': () => {
      closed.value = 'deleted'
    },
    'board:access-revoked': (p) => {
      if (!leaving && (p as { boardId: string }).boardId === boardId) closed.value = 'revoked'
    },
    'member:added': (p) => addMember((p as { member: Member }).member),
    'member:updated': (p) => updateMember((p as { member: { id: string; role: Role } }).member),
    'member:removed': (p) => dropMember((p as { userId: string }).userId),
  }

  function join() {
    if (!boardId || !socket.connected) return
    socket.emit('board:join', boardId, (reply: { ok: boolean }) => {
      if (!reply.ok) closed.value = 'revoked'
    })
  }

  function onConnect() {
    online.value = true
    join()
    void load(boardId, true)
  }

  function onDisconnect() {
    online.value = false
  }

  function listen(id: string) {
    boardId = id
    online.value = socket.connected

    for (const [event, handler] of Object.entries(listeners)) {
      socket.on(event, handler)
    }
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    join()
  }

  function unlisten() {
    for (const [event, handler] of Object.entries(listeners)) {
      socket.off(event, handler)
    }
    socket.off('connect', onConnect)
    socket.off('disconnect', onDisconnect)

    if (boardId && socket.connected) {
      socket.emit('board:leave', boardId)
    }
    boardId = ''
  }

  function reset() {
    board.value = null
    lists.value = []
    loading.value = true
    error.value = ''
    closed.value = null
    notice.value = ''
  }

  return {
    board,
    lists,
    loading,
    error,
    notice,
    closed,
    online,
    flashing,
    canEdit,
    isAdmin,
    isOwner,
    showNotice,
    findCard,
    setCards,
    load,
    listen,
    unlisten,
    reset,
    createList,
    renameList,
    deleteList,
    commitListMove,
    createCard,
    updateCard,
    deleteCard,
    commitCardMove,
    renameBoard,
    deleteBoard,
    inviteMember,
    changeMemberRole,
    removeMember,
    setBackground,
  }
})
