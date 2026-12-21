const DAY = 86_400_000

function localDayStamp(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

export function toDateInput(iso: string | null) {
  return iso ? iso.slice(0, 10) : ''
}

export function fromDateInput(value: string) {
  return value ? `${value}T12:00:00.000Z` : null
}

export function dueInfo(iso: string | null) {
  if (!iso) return null

  const [year = 0, month = 1, day = 1] = iso.slice(0, 10).split('-').map(Number)
  const due = Date.UTC(year, month - 1, day)
  const days = Math.round((due - localDayStamp(new Date())) / DAY)

  return {
    label: new Date(due).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }),
    tone: days < 0 ? 'late' : days <= 1 ? 'soon' : 'ok',
  }
}
