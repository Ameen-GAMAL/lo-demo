import assert from 'node:assert/strict'
import test from 'node:test'
import {
  AUTH_RETURN_KEY,
  clearAuthReturn,
  restoreAuthReturn,
  saveAuthReturn,
} from '../public/authReturn.js'

function storage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
}

test('auth return state is one-use and only consumed by a callback', () => {
  const local = storage()
  const context = { mode: 'setup', setup: { step: 1, draft: { fields: { balance: '245' } } } }
  assert.equal(saveAuthReturn(context, local, 1000), true)
  assert.equal(restoreAuthReturn(false, local, 1500), null)
  assert.ok(local.getItem(AUTH_RETURN_KEY))
  assert.deepEqual(restoreAuthReturn(true, local, 2000), context)
  assert.equal(local.getItem(AUTH_RETURN_KEY), null)
  assert.equal(restoreAuthReturn(true, local, 2500), null)
})

test('expired and malformed auth return state is discarded', () => {
  const local = storage()
  assert.equal(saveAuthReturn({ mode: 'twin', s: { opening: 1 } }, local, 0), true)
  assert.equal(restoreAuthReturn(true, local, 60 * 60 * 1000 + 1), null)
  assert.equal(local.getItem(AUTH_RETURN_KEY), null)
  local.setItem(AUTH_RETURN_KEY, '{not-json')
  assert.equal(restoreAuthReturn(true, local), null)
  assert.equal(local.getItem(AUTH_RETURN_KEY), null)
})

test('transient controllers are omitted and storage failures are reported', () => {
  const local = storage()
  assert.equal(
    saveAuthReturn({ mode: 'setup', setup: { working: { controller: {} }, step: 1 } }, local, 100),
    true
  )
  assert.deepEqual(restoreAuthReturn(true, local, 200), {
    mode: 'setup',
    setup: { step: 1 },
  })
  assert.equal(
    saveAuthReturn({ mode: 'setup' }, { setItem() { throw Error('storage blocked') } }),
    false
  )
  const broken = { getItem() { throw Error('storage blocked') } }
  clearAuthReturn(broken)
  assert.equal(restoreAuthReturn(true, broken), null)
})
