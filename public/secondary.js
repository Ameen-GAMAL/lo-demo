import { ar, t, esc, pretty, btn, ico, icon, cash, kd, digits, when, dayName } from './ui.js'
import { dateField, amt, evidence } from './assumptions.js'
import { dateAt as profileDateAt, indexOfDay, fils, PERSONAL_START } from './core.js'
import { training, score } from './replay.js'
import { labels } from './copy.js'
import { bankAccounts, bankAccount, projectBankCashflow } from './bankSimulation.js'
export function phoneEditor(s) {
  return `<form id="phoneTerms" novalidate><div class="tag">${t('Separate fictional purchase · KD', 'عملية شراء افتراضية منفصلة · د.ك')}</div>
 <div class="pair">${amt('opening', t('Available cash', 'المتاح'), s.opening)}${amt('reserve', t('Reserve', 'الاحتياطي'), s.reserve)}
 ${amt('price', t('Phone price', 'سعر الهاتف'), s.price)}${dateField('buy', t('Purchase date', 'موعد الشراء'), profileDateAt(s.buy))}
 ${amt('bill', t('Bill', 'الفاتورة'), s.bill)}${dateField('billDay', t('Due date', 'تاريخ الاستحقاق'), profileDateAt(s.billDay))}
 ${amt('income', t('Income', 'الدخل'), s.income)}${dateField('incomeDay', t('Expected date', 'التاريخ المتوقع'), profileDateAt(s.incomeDay))}</div>
 <small>${t('Test the day after income clears. Only events in the selected range count.', 'نجرّب اليوم التالي لوصول الدخل. نحسب فقط الحركات خلال الفترة المحددة.')}</small>
 <p id="formError" role="alert" class="amber"></p>${btn('savePhone', t('Apply to the simulation', 'طبّق التغيير على المحاكاة'), 'check', 'primary')}</form>`
}
export function phoneValues(form) {
  const f = new FormData(form)
  return Object.fromEntries(
    [...f].map(([name, value]) => [
      name,
      ['buy', 'billDay', 'incomeDay'].includes(name) ? indexOfDay(value) : fils(value),
    ])
  )
}
export const phoneDraft = (s, r) =>
  r.plan
    ? t(
        `Plan to buy the phone for ${kd(s.price)} on ${pretty(profileDateAt(r.plan.buy), true)} if the scheduled cash flows hold. Check available cash before buying.`,
        `خطة شراء الهاتف بمبلغ ${kd(s.price)} بتاريخ ${pretty(profileDateAt(r.plan.buy), true)} إذا تمت الدفعات حسب الجدول. تأكد من الرصيد قبل الشراء.`
      )
    : t(
        'Hold off on the phone. Review the purchase date when income is confirmed.',
        'أجّل شراء الهاتف وراجع الموعد بعد تأكيد الدخل.'
      )
export function phoneHero(s, returnHome = false) {
  return `<section class="hero alternate"><div class="intro"><div class="row">${btn('chalet', returnHome ? t('Back to overview', 'العودة للنظرة العامة') : t('Back to chalet', 'العودة للشاليه'), 'prev', 'link')}<span class="demo">${t('Separate demo', 'تجربة منفصلة')}</span></div>
 <h1>${t('When can I buy the phone?', 'متى أقدر أشتري الهاتف؟')}</h1>
 <div class="context"><span>${icon('wallet')}${cash(s.opening)} ${t('available', 'متاح')}</span><span>${icon('phone')}${cash(s.price)} ${t('phone', 'الهاتف')}</span></div></div>
 <div class="actions">${btn('note', t('Test a change', 'جرّب تغيير'), 'spark', 'primary')}${btn('phoneEdit', t('Assumptions', 'الافتراضات'), 'sliders', 'border')}</div></section>`
}
export function phoneTips(s, r) {
  return `<div class="stress"><h3>${icon('calendar')}${t('Purchase timing', 'موعد الشراء')}</h3>
 <p>${t('Bill', 'الفاتورة')} · ${when(s.billDay)} · ${cash(s.bill)}</p>
 <p>${t('Expected income', 'دخل متوقّع')} · ${when(s.incomeDay)} · ${cash(s.income)}</p>
 <p>${t('Lowest available cash', 'أقل رصيد متاح')} · <span class="bad">${cash(r.front.low)}</span> / <span class="good">${r.alternative ? cash(r.shared.low) : '—'}</span></p></div>
 <div class="tip">${icon('bulb')}<div>${r.plan ? t(`Buying on <strong>${when(r.plan.buy)}</strong> protects the reserve under these assumptions.`, `الشراء بتاريخ <strong>${when(r.plan.buy)}</strong> يحمي الاحتياطي حسب الافتراضات.`) : t('No tested date protects the reserve in this range. Revisit the purchase.', 'ما في موعد مجرّب يحمي الاحتياطي بهالفترة. راجع الشراء.')}${!r.alternative ? ' ' + t('No later date tested.', 'ما اختبرنا تاريخ لاحق.') : ''}</div></div>
 ${btn('draft', t('Review purchase plan', 'راجع خطة الشراء'), 'file', 'primary')}`
}
export function replayView(predicted, actual, i) {
  const a = predicted.days[i],
    b = actual?.days[i],
    m = actual && score(predicted, actual)
  const title = t('June 2026', 'يونيو 2026')
  const metrics = (r) =>
    `<p>${t('Low', 'الأدنى')} <b>${cash(r.low)}</b></p><p>${t('Close', 'الإغلاق')} <b>${cash(r.close)}</b></p><p>${t('First breach', 'أول مخالفة')} <b>${r.breach ? pretty(r.breach.date) : t('None', 'لا يوجد')}</b></p>`
  return `<section class="hero alternate"><div><div class="tag">${t('Backtest · Independent fictional profile', 'اختبار سابق · ملف افتراضي مستقل')}</div>
 <h1>${t('Did the forecast hold up?', 'هل صدق التوقع؟')}</h1>
 <p>${t('January–May history · Forecast frozen on 31 May 2026', 'سجل يناير إلى مايو · ثبّتنا التوقع في 31 مايو 2026')}</p></div>
 ${btn('twin', t('Return to my twin', 'العودة لتوأمي'), 'prev', 'border')}</section>
 <div class="mainrow replay"><section class="panel timeline">
 <div class="spread"><h2>${icon('chart')}${title}</h2><span class="badge">${actual ? t('June revealed', 'تم كشف يونيو') : t('June hidden', 'يونيو مخفي')}</span></div>
 <div class="legend"><span class="key bad"><i></i>${t('Forecast close', 'الإغلاق المتوقع')}</span>${actual ? `<span class="key good"><i></i>${t('Actual close', 'الإغلاق الفعلي')}</span>` : ''}
 <span class="key reserve"><i></i>${t('Reserve', 'الاحتياطي')} ${cash(30000)}</span></div>
 <div class="graph" dir="ltr"></div>
 <div class="spread daybar">${ico('prev', t('Previous', 'السابق'), 'prev', i === 0 ? 'hidden' : '')}<h3>${pretty(a.date, true)}</h3>${ico('next', t('Next', 'التالي'), 'next', i === 29 ? 'hidden' : '')}</div>
 <div class="pair">${[a, b].map((d, j) => `<article><strong class="${j ? 'good' : 'bad'}">${d ? cash(d.close) : t('Hidden', 'مخفي')}</strong><small>${d ? d.events.map((e) => labels()[e.key] + ' ' + (e.key === 'opening' ? '' : cash(e.value))).join(' · ') || t('No events', 'لا حركات') : t('Actual close', 'الإغلاق الفعلي')}</small></article>`).join('')}</div>
 </section>
 <section class="panel results"><h2>${icon('time')}${t('The withheld month', 'الشهر المخفي')}</h2>
 <p>${t('Opening', 'البداية')} · ${cash(200000)}</p>
 <div class="pair"><article><strong class="bad">${t('Forecast', 'التوقع')}</strong>${metrics(predicted)}</article>
 <article><strong class="good">${t('Actual', 'الفعلي')}</strong>${actual ? metrics(actual) : `<p>${t('Hidden until reveal', 'مخفي حتى الكشف')}</p>`}</article></div>
 ${
   actual
     ? `<div class="info"><strong class="amber">${t(`Reserve missed by ${cash(actual.missing)} on 18 June`, `نقص الاحتياطي ${cash(actual.missing)} في 18 يونيو`)}</strong><p>${t('Allowance arrived on the 19th instead of the 15th. The month-end forecast was exact, yet it missed a shortage.', 'المكافأة وصلت يوم 19 بدل 15. توقع نهاية الشهر كان دقيق، لكن فاتنا نقص الرصيد.')}</p></div>
 <p>${t('Mean absolute daily error', 'متوسط الخطأ المطلق اليومي')} · <b>${cash(m.mae)}</b></p>
 <small>${t('15–18 June', '15 إلى 18 يونيو')} · ${cash(m.errors[14])} ${t('per day, zero on the other 26 days. One fictional month cannot establish real-world accuracy.', 'يوميًا وصفر في 26 يوم ثاني. شهر افتراضي واحد ما يثبت الدقة بالواقع.')}</small>`
     : `<p>${t('Three consecutive matches suggest a monthly payment. What happens if a payment moves?', 'ثلاث دفعات شهرية متطابقة تقترح تكرار شهري. شنو يصير لو تغيّر الموعد؟')}</p>`
 }
 ${btn(actual ? 'hideJune' : 'reveal', actual ? t('Hide June again', 'إخفاء يونيو من جديد') : t('Reveal June', 'اكشف يونيو'), 'calendar', actual ? 'border' : 'primary')}</section></div>
 <section class="panel below">${evidence(training())}<details><summary>${t('Daily closing ledger and errors', 'الإغلاقات اليومية والأخطاء')}</summary>
 <div class="scroll"><table><thead><tr>${[t('June', 'يونيو'), t('Forecast', 'توقع'), t('Actual', 'فعلي'), t('Absolute error', 'الخطأ المطلق')].map((x) => `<th>${x}</th>`).join('')}</tr></thead>
 <tbody>${predicted.days.map((d, j) => `<tr class="${m && j === 17 ? 'amber' : ''}"><td>${btn('jump-' + j, pretty(d.date), '', 'link')}</td><td>${cash(d.close)}</td><td>${m ? cash(actual.days[j].close) : '—'}</td><td>${m ? cash(m.errors[j]) : '—'}</td></tr>`).join('')}</tbody></table></div></details></section>`
}
export function bankPanel(state) {
  // Bank examples stay current even while the separate app demo uses a fixed calendar.
  const dateAt = (offset) => profileDateAt(offset, PERSONAL_START)
  const step = state.step || 0
  const account = bankAccount(state.accountId)
  const steps = [
    t('Select account', 'اختيار الحساب'),
    t('Permission', 'الإذن'),
    t('Sample data', 'بيانات العينة'),
    t('Cash-flow view', 'التدفق النقدي'),
    t('Scenario', 'السيناريو'),
  ]
  const header = `<div class="bank-safety"><span>${icon('shield')}${t('Fictional sandbox · read-only', 'مساحة افتراضية · قراءة فقط')}</span><strong>${t('No bank connected. No money can move.', 'لا يوجد بنك متصل. لا يمكن تحريك الأموال.')}</strong></div>
   <nav class="bank-steps" aria-label="${esc(t('Bank simulation steps', 'خطوات محاكاة البنك'))}">${steps.map((label, i) => `<span class="${i === step ? 'current' : i < step ? 'done' : ''}" ${i === step ? 'aria-current="step"' : ''}><i>${i + 1}</i>${label}</span>`).join('')}</nav>`
  const accountCards = bankAccounts.map((a) => `<button type="button" class="bank-account-card" data-act="bankAccount-${esc(a.id)}">
    <span class="bank-account-icon">${icon(a.kind === 'personal' ? 'wallet' : 'grid')}</span><span class="bank-account-copy"><small>${t(a.kind === 'personal' ? 'PERSONAL · FICTIONAL' : 'SMALL BUSINESS · FICTIONAL', a.kind === 'personal' ? 'شخصي · افتراضي' : 'شركة صغيرة · افتراضي')}</small><strong>${esc(ar ? a.nameAr : a.name)}</strong><span>${esc(a.institution)} · ${t('sample balance', 'رصيد تجريبي')}</span></span><b>${cash(a.openingBalance)}</b>${icon('next')}</button>`).join('')
  const scenario = state.scenario || { delay: 7, expense: '150', day: 10 }
  let baseline, stressed, scenarioError = '', scenarioExpense = 0
  if (account) {
    try {
      baseline = projectBankCashflow(account)
      scenarioExpense = fils(scenario.expense || '0')
      stressed = projectBankCashflow(account, { incomeDelayDays: Number(scenario.delay), plannedExpense: scenarioExpense, plannedExpenseDay: Number(scenario.day) })
    } catch (error) {
      scenarioError = error.message === 'amount' ? t('Enter a valid planned expense amount.', 'أدخل مبلغاً صالحاً للمصروف المخطط.') : t('This scenario could not be calculated. Check the values and try again.', 'تعذر حساب هذا السيناريو. تحقق من القيم وحاول مرة أخرى.')
      baseline ||= projectBankCashflow(account)
    }
  }
  const transactionTable = account ? `<div class="bank-table-wrap"><table class="bank-table"><caption>${t('Fictional scheduled cash flows', 'تدفقات نقدية مجدولة وافتراضية')}</caption><thead><tr><th>${t('Date', 'التاريخ')}</th><th>${t('Description', 'الوصف')}</th><th>${t('Type', 'النوع')}</th><th>${t('Amount', 'المبلغ')}</th></tr></thead><tbody>${account.transactions.map((tx) => `<tr><td>${esc(pretty(dateAt(tx.day), true))}</td><td>${esc(ar ? tx.labelAr : tx.label)}</td><td>${esc(t(tx.category === 'income' ? 'Income' : 'Outflow', tx.category === 'income' ? 'دخل' : 'مصروف'))}</td><td class="${tx.amount > 0 ? 'positive' : ''}">${cash(tx.amount)}</td></tr>`).join('')}</tbody></table></div>` : ''
  const kpi = (label, value, note = '', cls = '') => `<article class="bank-kpi"><span>${label}</span><strong class="${cls}">${value}</strong>${note ? `<small>${note}</small>` : ''}</article>`
  const chart = (result, comparison = false, bounds = null) => {
    const min = bounds?.min ?? Math.min(0, account.reserve, ...result.days.map((row) => row.balance))
    const max = bounds?.max ?? Math.max(account.openingBalance, ...result.days.map((row) => row.balance))
    const reserveTop = Math.max(0, Math.min(100, ((max - account.reserve) / Math.max(1, max - min)) * 100))
    return `<div class="bank-chart" role="img" aria-label="${esc(t('Daily projected closing balance for 30 days', 'الرصيد الختامي المتوقع يومياً لمدة 30 يوماً'))}"><div class="bank-chart-bars">${result.days.filter((_, i) => i % 2 === 0 || i === 30).map((d) => {
    const height = Math.max(4, ((d.balance - min) / Math.max(1, max - min)) * 100)
    return `<span class="bank-bar ${d.balance < account.reserve ? 'at-risk' : ''} ${comparison ? 'scenario-bar' : ''}" style="--bar-height:${height}%" title="${esc(pretty(dateAt(d.day), true))}: ${esc(digits(kd(d.balance)))}"><i></i></span>`
  }).join('')}</div><div class="bank-chart-axis"><span>${esc(pretty(dateAt(0)))}</span><span>${esc(pretty(dateAt(15)))}</span><span>${esc(pretty(dateAt(30)))}</span></div><div class="bank-reserve-line" style="--reserve-top:${reserveTop}%"><span>${t('Reserve threshold', 'حد الاحتياطي')} · ${cash(account.reserve)}</span></div></div>`
  }
  let content = ''
  if (step === 0) content = `<div class="bank-intro"><div><span class="eyebrow">${t('SIMULATED BANK EXPERIENCE', 'تجربة مصرفية محاكاة')}</span><h3>${t('Choose a sample account', 'اختر حساباً تجريبياً')}</h3><p>${t('Explore how dated transactions shape the next 30 days. These accounts and all activity are fictional.', 'استكشف أثر الحركات المؤرخة على الثلاثين يوماً القادمة. الحسابات والحركات افتراضية بالكامل.')}</p></div><div class="bank-count">${t('2 SAMPLE ACCOUNTS', 'حسابان تجريبيان')}</div></div><div class="bank-account-list">${accountCards}</div><div class="bank-inline-note">${icon('offline')}<span>${t('Nothing is linked to a financial institution. Selecting an account only loads a local sample.', 'لا يوجد أي ارتباط بمؤسسة مالية. اختيار الحساب يعرض عينة محلية فقط.')}</span></div>`
  if (step === 1 && account) content = `<div class="bank-stage-heading"><span class="eyebrow">${t('STEP 02 / PERMISSIONS', 'الخطوة 02 / الأذونات')}</span><h3>${t('Review the simulated permission', 'راجع الإذن الافتراضي')}</h3><p>${t('A future read-only permission could make a cash-flow preview more relevant. This sandbox does not request or grant access.', 'قد يجعل إذن القراءة فقط مستقبلاً معاينة التدفق النقدي أكثر ملاءمة. هذه المساحة لا تطلب ولا تمنح أي صلاحية.')}</p></div><article class="bank-permission"><span class="permission-mark">${icon('shield')}</span><div><strong>${t('Read-only sample data', 'بيانات تجريبية للقراءة فقط')}</strong><p>${t('Balance and dated transactions for planning. No credentials, account access, payments, transfers, or control.', 'الرصيد والحركات المؤرخة للتخطيط. لا بيانات دخول أو وصول للحساب أو مدفوعات أو تحويلات أو تحكم.')}</p></div><span class="permission-state">${t('SIMULATED', 'محاكاة')}</span></article><div class="bank-selected-preview"><span>${esc(ar ? account.nameAr : account.name)}</span><strong>${cash(account.openingBalance)}</strong></div><div class="bank-actions">${btn('bankBack', t('Back to accounts', 'العودة للحسابات'), 'prev', 'border')}${btn('bankConsent', t('Continue with sample data', 'المتابعة بالبيانات التجريبية'), 'arrow', 'primary')}</div>`
  if (step === 2) content = `<div class="bank-stage-heading"><span class="eyebrow">${t('STEP 03 / LOCAL SAMPLE', 'الخطوة 03 / عينة محلية')}</span><h3>${t('Ready to simulate an import', 'جاهزون لمحاكاة الاستيراد')}</h3><p>${t('A small, fictional transaction history will be shown in this browser session. No information is sent or fetched.', 'سيُعرض سجل حركات افتراضي في جلسة المتصفح. لن تُرسل أو تُجلب أي معلومات.')}</p></div><div class="bank-import-card"><span class="import-symbol">${icon('download')}</span><div><strong>${t('Sample transaction file', 'ملف حركات تجريبي')}</strong><span>${esc(ar ? account?.nameAr || '' : account?.name || '')} · ${t('30-day planning window', 'فترة تخطيط 30 يوماً')}</span></div><span class="file-type">DEMO</span></div>${state.loading ? `<div class="bank-loading" role="status"><span class="loading-track"><i></i></span><strong>${t('Preparing fictional data…', 'جارٍ تجهيز البيانات الافتراضية…')}</strong></div>` : `${state.error ? `<p class="bank-error" role="alert">${esc(state.error)}</p>` : ''}<div class="bank-actions">${btn('bankBack', t('Back', 'رجوع'), 'prev', 'border')}${btn('bankImport', t('Import sample data', 'استيراد البيانات التجريبية'), 'download', 'primary')}</div>`}`
  if (step >= 3 && account && baseline) {
    const comparisonBounds = step === 4 && stressed
      ? {
          min: Math.min(0, account.reserve, ...baseline.days.map((row) => row.balance), ...stressed.days.map((row) => row.balance)),
          max: Math.max(account.openingBalance, ...baseline.days.map((row) => row.balance), ...stressed.days.map((row) => row.balance)),
        }
      : null
    content = `<div class="bank-workspace-heading"><div><span class="eyebrow">${t(step === 4 ? 'STEP 05 / SCENARIO LAB' : 'STEP 04 / CASH-FLOW INSIGHTS', step === 4 ? 'الخطوة 05 / مختبر السيناريوهات' : 'الخطوة 04 / رؤى التدفق النقدي')}</span><h3>${esc(ar ? account.nameAr : account.name)}</h3><p>${t('30-day forecast · starts', 'توقع 30 يوماً · يبدأ')} ${esc(pretty(dateAt(0), true))} <span class="read-only-pill">${t('SAMPLE · READ ONLY', 'عينة · قراءة فقط')}</span></p></div><div class="bank-heading-actions">${step === 4 ? btn('bankInsights', t('Back to insights', 'العودة للرؤى'), 'prev', 'border') : btn('bankScenario', t('Test a scenario', 'اختبر سيناريو'), 'sliders', 'primary')}</div></div>`
    if (step === 3) content += `<div class="bank-kpis">${kpi(t('Opening balance', 'الرصيد الافتتاحي'), cash(baseline.openingBalance))}${kpi(t('Projected income', 'الدخل المتوقع'), cash(baseline.income), t('Within 30 days', 'خلال 30 يوماً'), 'positive')}${kpi(t('Projected outflow', 'المصروفات المتوقعة'), cash(baseline.outflow), t('Within 30 days', 'خلال 30 يوماً'))}${kpi(t('Closing balance', 'الرصيد الختامي'), cash(baseline.closingBalance), t('Day 30', 'اليوم 30'))}</div>
      <div class="bank-analysis-grid"><section class="bank-section"><div class="bank-section-title"><div><span class="eyebrow">${t('BASELINE', 'الأساس')}</span><h4>${t('Daily projected balance', 'الرصيد اليومي المتوقع')}</h4></div><span class="micro-label">${t('KD · daily close', 'د.ك · إغلاق يومي')}</span></div>${chart(baseline)}<div class="reserve-explainer ${baseline.reserveGap ? 'reserve-warning' : ''}"><span>${icon(baseline.reserveGap ? 'alert' : 'protect')}</span><div><strong>${baseline.reserveGap ? t('Reserve pressure in this sample', 'ضغط على الاحتياطي في هذه العينة') : t('Reserve held in this sample', 'الاحتياطي محفوظ في هذه العينة')}</strong><p>${baseline.reserveGap ? t(`The projected balance falls ${kd(baseline.reserveGap)} below the ${kd(account.reserve)} reserve on ${pretty(dateAt(baseline.lowestDay), true)}. ${baseline.daysBelowReserve} days close below reserve.`, `ينخفض الرصيد المتوقع ${kd(baseline.reserveGap)} عن الاحتياطي البالغ ${kd(account.reserve)} بتاريخ ${pretty(dateAt(baseline.lowestDay), true)}. عدد الأيام دون الاحتياطي ${baseline.daysBelowReserve}.`) : t(`Lowest projected balance is ${kd(baseline.lowestBalance)}, above the ${kd(account.reserve)} reserve.`, `أقل رصيد متوقع هو ${kd(baseline.lowestBalance)}، أعلى من الاحتياطي البالغ ${kd(account.reserve)}.`)}</p><small>${t('A reserve gap is a planning signal, not an overdraft prediction or financial advice.', 'فجوة الاحتياطي إشارة للتخطيط وليست توقعاً للسحب على المكشوف أو نصيحة مالية.')}</small></div></section>
       <section class="bank-section bank-transactions"><div class="bank-section-title"><div><span class="eyebrow">${t('SOURCE SAMPLE', 'العينة')}</span><h4>${t('Scheduled cash flows', 'التدفقات النقدية المجدولة')}</h4></div><span class="micro-label">${account.transactions.length} ${t('entries', 'حركات')}</span></div>${transactionTable}</section></div>`
    if (step === 4) content += `<div class="bank-scenario-banner"><div><span class="eyebrow">${t('WHAT IF', 'ماذا لو')}</span><h4>${t('Test a change before it happens', 'اختبر التغيير قبل حدوثه')}</h4><p>${t('Adjust the assumptions below; the baseline remains unchanged.', 'عدّل الافتراضات أدناه؛ يبقى خط الأساس دون تغيير.')}</p></div><span class="scenario-badge">${icon('spark')}${t('LOCAL SIMULATION', 'محاكاة محلية')}</span></div>
      <div class="bank-scenario-controls"><label>${t('Delay incoming income', 'تأخير الدخل الوارد')}<span class="field-hint">${t('Days later than scheduled', 'أيام بعد الموعد')}</span><select id="bankDelay" aria-label="${esc(t('Income delay in days', 'تأخير الدخل بالأيام'))}">${[0,3,7,14,21,30].map((n) => `<option value="${n}" ${Number(scenario.delay) === n ? 'selected' : ''}>${n} ${t(n === 1 ? 'day' : 'days', 'يوم')}</option>`).join('')}</select></label><label>${t('Add planned expense', 'إضافة مصروف مخطط')}<span class="field-hint">${t('Fictional amount in KD', 'مبلغ افتراضي بالدينار')}</span><input id="bankExpense" type="number" min="0" max="999999" step="0.001" inputmode="decimal" value="${esc(scenario.expense)}" aria-label="${esc(t('Planned expense amount in KD', 'مبلغ المصروف المخطط بالدينار'))}"></label><label>${t('Expense timing', 'موعد المصروف')}<span class="field-hint">${t('Days from forecast start', 'أيام من بداية التوقع')}</span><select id="bankExpenseDay" aria-label="${esc(t('Planned expense day', 'يوم المصروف المخطط'))}">${[0,5,10,15,20,25,30].map((n) => `<option value="${n}" ${Number(scenario.day) === n ? 'selected' : ''}>${t('Day ', 'اليوم ')}${n} · ${esc(pretty(dateAt(n)))}</option>`).join('')}</select></label></div>
      ${scenarioError ? `<p class="bank-error" role="alert">${esc(scenarioError)}</p>` : ''}<div class="bank-kpis comparison">${kpi(t('Baseline low', 'أدنى رصيد أساسي'), cash(baseline.lowestBalance))}${kpi(t('Scenario low', 'أدنى رصيد بالسيناريو'), cash(stressed?.lowestBalance ?? baseline.lowestBalance), '', stressed && stressed.lowestBalance < baseline.lowestBalance ? 'negative' : 'positive')}${kpi(t('Baseline close', 'الإغلاق الأساسي'), cash(baseline.closingBalance))}${kpi(t('Scenario close', 'إغلاق السيناريو'), cash(stressed?.closingBalance ?? baseline.closingBalance))}</div>
       <div class="bank-analysis-grid"><section class="bank-section"><div class="bank-section-title"><div><span class="eyebrow">${t('COMPARE', 'مقارنة')}</span><h4>${t('Baseline and changed balance', 'الرصيد الأساسي والمعدّل')}</h4></div></div><div class="bank-legend"><span><i></i>${t('Baseline', 'الأساسي')}</span><span class="scenario-key"><i></i>${t('Scenario', 'السيناريو')}</span></div>${chart(baseline, false, comparisonBounds)}${chart(stressed || baseline, true, comparisonBounds)}<div class="reserve-explainer ${stressed?.reserveGap ? 'reserve-warning' : ''}"><span>${icon(stressed?.reserveGap ? 'alert' : 'protect')}</span><div><strong>${stressed?.reserveGap ? t('Scenario falls below reserve', 'السيناريو ينخفض عن الاحتياطي') : t('Scenario stays above reserve', 'السيناريو يحافظ على الاحتياطي')}</strong><p>${stressed?.reserveGap ? t(`Lowest balance is ${kd(stressed.lowestBalance)} on ${pretty(dateAt(stressed.lowestDay), true)} — ${kd(stressed.reserveGap)} below reserve, with ${stressed.daysBelowReserve} days below the threshold.`, `أقل رصيد ${kd(stressed.lowestBalance)} بتاريخ ${pretty(dateAt(stressed.lowestDay), true)} — أقل من الاحتياطي بمقدار ${kd(stressed.reserveGap)}، مع ${stressed.daysBelowReserve} أيام دون الحد.`) : t(`Lowest balance is ${kd(stressed?.lowestBalance ?? 0)}; no days below the reserve threshold.`, `أقل رصيد ${kd(stressed?.lowestBalance ?? 0)}؛ لا توجد أيام دون حد الاحتياطي.`)}</p><small>${t('This is a deterministic fictional projection. It does not move or forecast real money.', 'هذا توقع افتراضي ثابت. لا يحرك ولا يتنبأ بأموال حقيقية.')}</small></div></div></section>
      <section class="bank-section"><div class="bank-section-title"><div><span class="eyebrow">${t('SCENARIO INPUTS', 'مدخلات السيناريو')}</span><h4>${t('What changed', 'ما الذي تغير')}</h4></div></div><div class="scenario-summary"><p>${icon('time')}<span>${t('Income delay', 'تأخير الدخل')}<strong>${Number(scenario.delay)} ${t('days', 'أيام')}</strong></span></p><p>${icon('down')}<span>${t('Planned expense', 'المصروف المخطط')}<strong>${cash(scenarioExpense)}</strong></span></p><p>${icon('calendar')}<span>${t('Expense date', 'تاريخ المصروف')}<strong>${esc(pretty(dateAt(Number(scenario.day)), true))}</strong></span></p></div><div class="bank-insight-note">${icon('bulb')}<p>${t('Income delayed beyond the 30-day window is excluded from projected income. Compare the timing of cash, not just the closing balance.', 'يُستبعد الدخل المؤجل لما بعد فترة الثلاثين يوماً من إجمالي الدخل المتوقع. قارن توقيت السيولة، وليس الرصيد الختامي فقط.')}</p></div></section></div>`
  }
  return `<div class="bank-shell">${header}<div class="bank-content">${content}</div><footer class="bank-footer"><span>${icon('offline')}${t('Local fictional data only · Read-only sandbox', 'بيانات افتراضية محلية فقط · مساحة للقراءة فقط')}</span>${step > 0 ? btn('disconnect', t('Reset and disconnect', 'إعادة ضبط وفصل'), 'reset', 'bank-reset') : ''}</footer></div>`
}
