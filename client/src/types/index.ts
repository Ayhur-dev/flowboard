export type Role = 'admin' | 'member' | 'viewer'

export interface User {
  id: string
  name: string
  email: string
}

export interface BoardSummary {
  id: string
  title: string
  background: string
  role: Role
}

export interface Member {
  id: string
  name: string
  email: string
  role: Role
}

export interface BoardDetail extends BoardSummary {
  owner: string
  members: Member[]
}

export interface Card {
  id: string
  board: string
  list: string
  title: string
  description: string
  position: number
  assignees: string[]
  labels: string[]
  dueDate: string | null
}

export interface ListWithCards {
  id: string
  board: string
  title: string
  position: number
  cards: Card[]
}
