const USERS_KEY = 'praypal.users.v1'
const SESSION_KEY = 'praypal.session.v1'
const HISTORY_PREFIX = 'praypal.history.v1.'
const PLACE_KEY = 'praypal.place.v1'
export const PLACE_EVENT = 'praypal:place-changed'

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function removeItem(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // A blocked storage area is already in a safe state.
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function randomSalt() {
  const cryptoApi = globalThis.crypto
  if (cryptoApi?.getRandomValues) {
    const bytes = new Uint8Array(16)
    cryptoApi.getRandomValues(bytes)
    return bytesToHex(bytes)
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
}

async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`)
  const cryptoApi = globalThis.crypto
  if (cryptoApi?.subtle) {
    const digest = await cryptoApi.subtle.digest('SHA-256', bytes)
    return bytesToHex(new Uint8Array(digest))
  }
  // Insecure origins do not expose SubtleCrypto. This fallback is for the
  // prototype only and must not be treated as production password storage.
  let hash = 2166136261
  for (const byte of bytes) {
    hash ^= byte
    hash = Math.imul(hash, 16777619)
  }
  return `fallback-${(hash >>> 0).toString(16)}`
}

export function createId() {
  const cryptoApi = globalThis.crypto
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email }
}

function getUsers() {
  const users = readJson(USERS_KEY, [])
  return Array.isArray(users) ? users : []
}

export function getSessionUser() {
  const session = readJson(SESSION_KEY, null)
  if (!session?.userId) return null
  const user = getUsers().find((item) => item.id === session.userId)
  if (!user) {
    removeItem(SESSION_KEY)
    return null
  }
  return toPublicUser(user)
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const users = getUsers()

  if (users.some((user) => user.email === normalizedEmail)) {
    return { error: 'An account with this email already exists.' }
  }

  const salt = randomSalt()
  const passwordHash = await hashPassword(password, salt)
  const user = {
    id: createId(),
    name: name.trim(),
    email: normalizedEmail,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  }

  if (!writeJson(USERS_KEY, [...users, user])) {
    return { error: 'This browser could not save the account. Storage may be full or blocked.' }
  }

  if (!writeJson(SESSION_KEY, { userId: user.id })) {
    return { error: 'The account was saved, but this browser could not start a session.' }
  }

  return { user: toPublicUser(user) }
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = getUsers().find((item) => item.email === normalizedEmail)
  if (!user) {
    return { error: 'Email or password is not correct.' }
  }

  const passwordHash = await hashPassword(password, user.salt)
  if (passwordHash !== user.passwordHash) {
    return { error: 'Email or password is not correct.' }
  }

  if (!writeJson(SESSION_KEY, { userId: user.id })) {
    return { error: 'This browser could not start a session. Storage may be blocked.' }
  }

  return { user: toPublicUser(user) }
}

export function logoutUser() {
  removeItem(SESSION_KEY)
}

export function getHistory(userId) {
  const records = readJson(`${HISTORY_PREFIX}${userId}`, [])
  if (!Array.isArray(records)) return []
  return records
    .filter((record) => record && typeof record.completedAt === 'string' && typeof record.prayerId === 'string')
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
}

export function addHistoryRecord(userId, record) {
  const records = getHistory(userId)
  const next = [record, ...records].slice(0, 500)
  return writeJson(`${HISTORY_PREFIX}${userId}`, next)
}

export function getSavedPlace() {
  const place = readJson(PLACE_KEY, null)
  if (!place || typeof place.name !== 'string') return null
  if (!Number.isFinite(place.lat) || !Number.isFinite(place.lng)) return null
  return { name: place.name, lat: place.lat, lng: place.lng }
}

export function savePlace(place) {
  return writeJson(PLACE_KEY, {
    name: place.name,
    lat: place.lat,
    lng: place.lng,
  })
}
