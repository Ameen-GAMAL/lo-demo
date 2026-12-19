import test from 'node:test'
import assert from 'node:assert/strict'
import { setupJourneyStage } from '../public/journey.js'

test('personal setup maps to the shared four-step decision journey', () => {
  assert.equal(setupJourneyStage({ step: 0 }), 0)
  assert.equal(setupJourneyStage({ step: 1 }), 1)
  assert.equal(setupJourneyStage({ step: 2 }), 2)
  assert.equal(setupJourneyStage({ dashboard: true }), 2)
})

test('decision interpretation and result review occupy separate journey stages', () => {
  assert.equal(setupJourneyStage({ agent: { missing: ['date'] } }), 2)
  assert.equal(setupJourneyStage({ agent: { preview: {} } }), 3)
  assert.equal(setupJourneyStage({ agent: { answer: {} } }), 3)
  assert.equal(setupJourneyStage({ working: { stage: 'read' } }), 2)
  assert.equal(setupJourneyStage({ working: { stage: 'explain' } }), 3)
})

test('company setup, custom decision inputs, and comparison results map correctly', () => {
  assert.equal(setupJourneyStage({ business: { edit: 'base' } }), 1)
  assert.equal(setupJourneyStage({ business: { edit: 'custom' } }), 2)
  assert.equal(setupJourneyStage({ business: { edit: 'hire' } }), 2)
  assert.equal(setupJourneyStage({ business: { edit: 'software' } }), 2)
  assert.equal(setupJourneyStage({ business: { edit: 'branch' } }), 2)
  assert.equal(setupJourneyStage({ business: {} }), 2)
  assert.equal(setupJourneyStage({ business: { kind: 'hire' } }), 3)
  assert.equal(setupJourneyStage({ business: { kind: 'software' } }), 3)
  assert.equal(setupJourneyStage({ business: { kind: 'branch' } }), 3)
  assert.equal(setupJourneyStage({ business: { kind: 'custom' } }), 3)
})
