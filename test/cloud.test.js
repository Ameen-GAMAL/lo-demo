import assert from 'node:assert/strict'
import test from 'node:test'
import { workspace } from '../public/overview.js'
import { normalizeProfiles, snapshot } from '../public/profiles.js'
import { dateAt, PERSONAL_START } from '../public/core.js'
import { buildTwin, setupDraft } from '../public/twinSetup.js'

test('saved savings goals survive profile validation and safe forecast restore', () => {
  const deadline = dateAt(180, PERSONAL_START)
  const draft = setupDraft('salary')
  const saved = snapshot({ draft }, 'Example', [{ target: '30', deadline }])
  const profile = normalizeProfiles({ personal: saved, active: 'personal' })
  assert.deepEqual(profile.personal.goals, [{ target: '30', deadline }])

  const scenario = buildTwin(draft).s
  const original = workspace()
  const preview = original.previewGoal(scenario, 30000, deadline)
  assert.equal(preview.goal.feasible, true)
  original.applyGoal(preview, false)
  assert.deepEqual(original.savedGoals(), [{ target: '30', deadline }])

  const restored = workspace()
  assert.deepEqual(restored.restoreGoals(scenario, profile.personal.goals), { restored: 1, skipped: 0 })
  assert.deepEqual(restored.savedGoals(), profile.personal.goals)
})

test('profile validation drops unsafe or out-of-range goal schedules', () => {
  const saved = snapshot({ draft: setupDraft('salary') }, 'Example', [
    { target: '30', deadline: dateAt(180, PERSONAL_START) },
    { target: '0', deadline: dateAt(180, PERSONAL_START) },
    { target: '30', deadline: '2020-01-01' },
    { target: '999999999999999999999999', deadline: dateAt(180, PERSONAL_START) },
  ])
  const profile = normalizeProfiles({ personal: saved, active: 'personal' })
  assert.deepEqual(profile.personal.goals, [
    { target: '30', deadline: dateAt(180, PERSONAL_START) },
  ])
})

test('a saved deadline before today is no longer restored into a rolling plan', () => {
  const saved = snapshot({ draft: setupDraft('salary') }, 'Example', [
    { target: '30', deadline: dateAt(-1, PERSONAL_START) },
  ])
  const profile = normalizeProfiles({ personal: saved, active: 'personal' })
  assert.deepEqual(profile.personal.goals, [])
})
