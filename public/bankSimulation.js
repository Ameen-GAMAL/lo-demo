const makeTransaction = (id, day, category, amount, label, labelAr) => ({
  id,
  day,
  category,
  amount,
  label,
  labelAr,
})

export const bankAccounts = [
  {
    id: 'everyday',
    institution: 'LŌ Sandbox',
    name: 'Everyday account',
    nameAr: 'الحساب اليومي',
    kind: 'personal',
    openingBalance: 230000,
    reserve: 100000,
    transactions: [
      makeTransaction('groceries', 2, 'daily', -18000, 'Groceries', 'مشتريات منزلية'),
      makeTransaction('rent', 5, 'housing', -120000, 'Housing payment', 'دفعة السكن'),
      makeTransaction('salary-1', 8, 'income', 350000, 'Salary', 'راتب'),
      makeTransaction('utilities', 14, 'utilities', -26000, 'Utilities', 'خدمات'),
      makeTransaction('subscription', 19, 'recurring', -7500, 'Subscription', 'اشتراك'),
      makeTransaction('school', 24, 'education', -35000, 'School costs', 'مصاريف مدرسية'),
      makeTransaction('salary-2', 28, 'income', 350000, 'Salary', 'راتب'),
    ],
  },
  {
    id: 'small-business',
    institution: 'LŌ Sandbox',
    name: 'Small business account',
    nameAr: 'حساب شركة صغيرة',
    kind: 'business',
    openingBalance: 2400000,
    reserve: 500000,
    transactions: [
      makeTransaction('office-rent', 3, 'housing', -250000, 'Office rent', 'إيجار المكتب'),
      makeTransaction('supplier', 5, 'supplier', -800000, 'Supplier payment', 'دفعة مورد'),
      makeTransaction('payroll', 9, 'payroll', -900000, 'Payroll', 'رواتب'),
      makeTransaction('invoice', 13, 'income', 1250000, 'Client invoice', 'فاتورة عميل'),
      makeTransaction('business-utilities', 20, 'utilities', -95000, 'Utilities', 'خدمات'),
      makeTransaction('tax-reserve', 26, 'reserve', -180000, 'Tax reserve', 'احتياطي ضريبي'),
    ],
  },
]

const HORIZON_DAYS = 30

export function bankAccount(id) {
  return bankAccounts.find((account) => account.id === id) || null
}

export function projectBankCashflow(accountOrId, options = {}) {
  const account = typeof accountOrId === 'string' ? bankAccount(accountOrId) : accountOrId
  if (!account) throw new Error('account')

  const incomeDelayDays = options.incomeDelayDays ?? 0
  const plannedExpense = options.plannedExpense ?? 0
  const plannedExpenseDay = options.plannedExpenseDay ?? 10
  if (!Number.isInteger(incomeDelayDays) || incomeDelayDays < 0 || incomeDelayDays > 30)
    throw new Error('incomeDelayDays')
  if (!Number.isInteger(plannedExpense) || plannedExpense < 0) throw new Error('plannedExpense')
  if (!Number.isInteger(plannedExpenseDay) || plannedExpenseDay < 0 || plannedExpenseDay > 30)
    throw new Error('plannedExpenseDay')

  const events = account.transactions
    .map((transaction) => ({
      ...transaction,
      day:
        transaction.day + (transaction.category === 'income' ? incomeDelayDays : 0),
    }))
    .filter((transaction) => transaction.day <= HORIZON_DAYS)

  if (plannedExpense > 0) {
    events.push({
      id: 'planned-expense',
      day: plannedExpenseDay,
      category: 'planned',
      amount: -plannedExpense,
      label: 'Planned expense',
      labelAr: 'مصروف مخطط',
    })
  }

  const byDay = new Map()
  for (const event of events) {
    const bucket = byDay.get(event.day) || []
    bucket.push(event)
    byDay.set(event.day, bucket)
  }

  let balance = account.openingBalance
  let income = 0
  let outflow = 0
  const days = []
  for (let day = 0; day <= HORIZON_DAYS; day++) {
    const dayEvents = byDay.get(day) || []
    for (const event of dayEvents) {
      balance += event.amount
      if (event.amount > 0) income += event.amount
      else outflow += Math.abs(event.amount)
    }
    days.push({ day, balance, events: dayEvents })
  }

  const lowest = days.reduce((minimum, row) => (row.balance < minimum.balance ? row : minimum))
  const daysBelowReserve = days.filter(
    (row) => row.day > 0 && row.balance < account.reserve
  ).length

  return {
    accountId: account.id,
    openingBalance: account.openingBalance,
    reserve: account.reserve,
    income,
    outflow,
    closingBalance: balance,
    lowestBalance: lowest.balance,
    lowestDay: lowest.day,
    reserveGap: Math.max(0, account.reserve - lowest.balance),
    daysBelowReserve,
    days,
  }
}
