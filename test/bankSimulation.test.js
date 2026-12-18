import test from 'node:test'
import assert from 'node:assert/strict'
import { bankAccount, bankAccounts, projectBankCashflow } from '../public/bankSimulation.js'

test('bank previews use fictional accounts and a deterministic 30-day cash-flow', () => {
  const personal = projectBankCashflow('everyday')
  assert.equal(personal.openingBalance, 230000)
  assert.equal(personal.income, 700000)
  assert.equal(personal.outflow, 206500)
  assert.equal(personal.closingBalance, 723500)
  assert.equal(personal.lowestBalance, 92000)
  assert.equal(personal.lowestDay, 5)
  assert.equal(personal.reserveGap, 8000)
  assert.equal(personal.daysBelowReserve, 3)

  const business = projectBankCashflow('small-business')
  assert.equal(business.income, 1250000)
  assert.equal(business.outflow, 2225000)
  assert.equal(business.closingBalance, 1425000)
  assert.equal(business.lowestBalance, 450000)
  assert.equal(business.reserveGap, 50000)
  assert.equal(business.daysBelowReserve, 4)
  assert.equal(bankAccounts.every((account) => account.institution === 'LŌ Sandbox'), true)
})

test('scenario changes recalculate the reserve risk and exclude delayed income past the horizon', () => {
  const baseline = projectBankCashflow('everyday')
  const stressed = projectBankCashflow('everyday', {
    incomeDelayDays: 7,
    plannedExpense: 150000,
    plannedExpenseDay: 10,
  })

  assert.equal(stressed.income, 350000)
  assert.ok(stressed.lowestBalance < baseline.lowestBalance)
  assert.ok(stressed.reserveGap > baseline.reserveGap)
  assert.equal(stressed.days[10].balance, -58000)
})

test('bank simulation rejects unknown accounts and invalid scenario values', () => {
  assert.equal(bankAccount('not-a-demo'), null)
  assert.throws(() => projectBankCashflow('not-a-demo'), /account/)
  assert.throws(() => projectBankCashflow('everyday', { incomeDelayDays: 31 }), /incomeDelayDays/)
  assert.throws(() => projectBankCashflow('everyday', { plannedExpense: -1 }), /plannedExpense/)
  assert.throws(() => projectBankCashflow('everyday', { plannedExpenseDay: 31 }), /plannedExpenseDay/)
})
