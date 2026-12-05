export function toDateKey(value) {
  const date = value instanceof Date ? value : new Date(value)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function addDays(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export function computeStreak(records) {
  const days = new Set(records.map((record) => toDateKey(record.completedAt)))
  const totalSessions = records.length
  const totalDays = days.size

  if (days.size === 0) {
    return { current: 0, longest: 0, totalSessions, totalDays }
  }

  const today = new Date()
  let cursor = days.has(toDateKey(today)) ? today : addDays(today, -1)
  let current = 0

  while (days.has(toDateKey(cursor))) {
    current += 1
    cursor = addDays(cursor, -1)
  }

  const sorted = Array.from(days).sort()
  let longest = 1
  let run = 1
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = new Date(`${sorted[index - 1]}T12:00:00`)
    const currentDay = new Date(`${sorted[index]}T12:00:00`)
    if (toDateKey(addDays(previous, 1)) === toDateKey(currentDay)) {
      run += 1
      longest = Math.max(longest, run)
    } else {
      run = 1
    }
  }

  return { current, longest, totalSessions, totalDays }
}

export function buildWeek(records) {
  const practised = new Set(records.map((record) => toDateKey(record.completedAt)))
  const today = new Date()
  const days = []

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset)
    const key = toDateKey(date)
    days.push({
      key,
      date,
      label: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date),
      dayNumber: date.getDate(),
      practised: practised.has(key),
      isToday: key === toDateKey(today),
    })
  }

  return days
}

export function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatDayHeading(value) {
  const date = new Date(value)
  const today = new Date()
  const yesterday = addDays(today, -1)

  if (toDateKey(date) === toDateKey(today)) return 'Today'
  if (toDateKey(date) === toDateKey(yesterday)) return 'Yesterday'

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Under a minute'
  const minutes = Math.max(1, Math.round(seconds / 60))
  return `${minutes} min`
}
