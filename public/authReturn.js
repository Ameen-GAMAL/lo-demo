export const AUTH_RETURN_KEY = 'lo.auth-return.v1'
const AUTH_RETURN_TTL = 60 * 60 * 1000
const MAX_SNAPSHOT_LENGTH = 2_000_000

function browserStorage() {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

function clear(storage) {
  try {
    storage?.removeItem(AUTH_RETURN_KEY)
  } catch {}
}

export function saveAuthReturn(context, storage = browserStorage(), now = Date.now()) {
  if (!context || !storage?.setItem) return false
  try {
    const serialized = JSON.stringify(
      { version: 1, expiresAt: now + AUTH_RETURN_TTL, context },
      (key, value) => (key === 'working' || key === 'controller' ? undefined : value)
    )
    if (!serialized || serialized.length > MAX_SNAPSHOT_LENGTH) return false
    storage.setItem(AUTH_RETURN_KEY, serialized)
    return true
  } catch {
    return false
  }
}

export function restoreAuthReturn(callback, storage = browserStorage(), now = Date.now()) {
  if (!storage?.getItem) return null
  let serialized
  try {
    serialized = storage.getItem(AUTH_RETURN_KEY)
  } catch {
    return null
  }
  if (!serialized) return null

  let saved
  try {
    saved = JSON.parse(serialized)
  } catch {
    clear(storage)
    return null
  }
  if (
    saved?.version !== 1 ||
    !Number.isFinite(saved.expiresAt) ||
    saved.expiresAt <= now ||
    !['setup', 'twin'].includes(saved.context?.mode)
  ) {
    clear(storage)
    return null
  }
  if (!callback) return null
  clear(storage)
  return saved.context
}

export function clearAuthReturn(storage = browserStorage()) {
  clear(storage)
}
