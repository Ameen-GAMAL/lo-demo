import { ar, btn, t, esc, icon, cash, pretty, digits } from './ui.js'
import {
  dateAt,
  check,
  decimal,
  fils,
  indexOfDay,
  validDate,
  getDateContext,
} from './core.js'
import { stress } from './planning.js'
import { compareCompany, riskFlags, testCompanyPlan } from './company.js'
import { cleanNote, draftWeekday, localRead } from './intent.js'
import { post } from './review.js'

export function agentNotice(configured) {
  return configured
    ? t(
        'Free AI · If one model fails, another may receive the same fictional question or anonymous result flags.',
        'ذكاء اصطناعي مجاني · عند التعذر قد يستلم نموذج آخر نفس السؤال الافتراضي أو مؤشرات النتيجة المجهولة.'
      )
    : t('Local mode · AI is off', 'وضع محلي · الذكاء الاصطناعي غير متصل')
}
export const runLabel = () => t('Compare & explain', 'قارن واشرح')
export const askLabel = () => icon('spark') + t('Ask LŌ', 'اسأل لو')
export const unavailable = () =>
  t(
    'AI could not verify a response. Your input is still here. Try the local calculation or ask again.',
    'تعذّر التحقق من رد الذكاء الاصطناعي. سؤالك محفوظ، تقدر تحسب محليًا أو تسأل من جديد.'
  )
export const loading = (agent) => `<main class="agentWait">
 <div class="quickEyebrow">${icon('spark')}LŌ</div>
 <h1 role="status">${agent.stage === 'read' ? t('Reading your question…', 'جاري فهم سؤالك…') : t('Comparing the results…', 'جاري مقارنة النتائج…')}</h1>
 <p>${agent.stage === 'read' ? t('Checking which details are missing.', 'نتحقق من التفاصيل الناقصة.') : t('Cash flows calculated locally. Waiting for the explanation.', 'تم حساب السيولة محليًا. ننتظر التفسير.')}</p>
 ${btn('agentCancel', t('Cancel', 'إلغاء'), 'close', 'border')}</main>`

let revision = 0
export function guidedDraft(note, days = 365, start = getDateContext()) {
  const text = cleanNote(note)
  const explicitDate = text.match(/\d{4}-\d\d-\d\d/g) || []
  const weekdayDate = draftWeekday(note, start)
  let date = ''
  if (
    explicitDate.length === 1 &&
    validDate(explicitDate[0]) &&
    indexOfDay(explicitDate[0], start) >= 0 &&
    indexOfDay(explicitDate[0], start) < days
  )
    date = explicitDate[0]
  else if (
    weekdayDate &&
    indexOfDay(weekdayDate, start) >= 0 &&
    indexOfDay(weekdayDate, start) < days
  )
    date = weekdayDate

  const withoutDates = text.replace(/\d{4}-\d\d-\d\d/g, ' ')
  const numbers = withoutDates.match(/\d+(?:\.\d{1,3})?/g) || []
  let amount = ''
  if (numbers.length === 1) {
    try {
      const value = fils(numbers[0])
      if (value > 0) amount = decimal(value)
    } catch {}
  }
  const saving =
    /\b(?:save|saving|save up|savings goal|financial goal|set aside|put away)\b|ادخر|أدخر|ادخار|هدف مالي|أجمع|اجمع|أوفر|اوفر/.test(
      text
    )
  const futurePurchase =
    /\b(?:i want to buy|i'd like to buy|i would like to buy|i plan to buy|hope to buy)\b|أبي أشتري|ابي اشتري|ودي أشتري|ودي اشتري/.test(
      text
    )
  const purchase =
    /\b(?:buy|purchase|spend|pay for|car|laptop|phone)\b|أشتري|اشتري|بشتري|شراء|سيارة|سياره|لابتوب|هاتف|تلفون/.test(
      text
    )
  const kind = saving || (futurePurchase && !date) ? 'goal' : purchase ? 'expense' : ''
  if (!kind) return null

  const fields = kind === 'goal' ? { target: amount, date } : { amount, date }
  const required = kind === 'goal' ? ['target', 'date'] : ['amount', 'date']
  const missing = required.filter((field) => !fields[field])
  const focus = missing[0] || 'confirm'
  const question =
    focus === 'target'
      ? t('What total amount are you aiming to save?', 'كم المبلغ الإجمالي الذي تريد ادخاره؟')
      : focus === 'amount'
        ? t('What price should I use in KD?', 'ما السعر الذي أستخدمه بالدينار؟')
        : focus === 'date' && kind === 'goal'
          ? t(
              'By what exact date would you like to reach the goal?',
              'ما التاريخ المحدد الذي تريد بلوغ الهدف فيه؟'
            )
          : focus === 'date'
            ? t('On what date do you plan to pay?', 'ما التاريخ الذي تخطط للدفع فيه؟')
            : ''
  return { local: true, guided: true, note, kind, fields, missing, focus, question }
}

export function purchaseDraft(note, start = getDateContext()) {
  const text = cleanNote(note)
  if (
    !/^(?:(?:can|could) i (?:afford to )?)?buy |^(?:هل )?(?:(?:أقدر|اقدر) )?(?:أشتري|اشتري|بشتري) /.test(
      text
    )
  )
    return
  if (
    /\d|[$€£]|\b(?:usd|eur|aed|sar|or|and|not|monthly|weekly|yearly)\b|دولار|درهم|ريال|أو |شهري|أسبوعي|سنوي|أقساط/.test(
      text
    )
  )
    return
  const date = draftWeekday(note, start)
  return {
    local: true,
    note,
    kind: 'expense',
    fields: { date, amount: '' },
    focus: 'amount',
    question: date
      ? t('How much does it cost in KD?', 'كم سعره بالدينار؟')
      : t('How much does it cost and when would you pay?', 'كم السعر ومتى بتدفع؟'),
  }
}
export async function interpret(note, track, signal, start = getDateContext()) {
  cleanNote(note)
  const language = ar ? 'ar' : 'en'
  if (track === 'personal') {
    const guidance = guidedDraft(note, 365, start)
    if (guidance?.kind === 'goal') return { ...guidance, note, track, language }
  }
  let read
  try {
    read = await post('agent-read', { revision: ++revision, language, track, note }, signal)
  } catch (err) {
    if (signal.aborted || track !== 'personal') throw err
    const guidance = guidedDraft(note, 365, start)
    if (guidance && (guidance.kind === 'goal' || guidance.missing.length))
      return { ...guidance, note, track, language }
    const { intent, amount, date } = localRead(note, 365, start)
    if (!['cost', 'expense', 'income', 'delay'].includes(intent)) {
      const draft = purchaseDraft(note, start)
      if (draft) return draft
      throw err
    }
    read = {
      kind: intent,
      fields: { amount, date },
      local: true,
      focus: 'confirm',
      question: t(
        'AI unavailable. Check the details found locally.',
        'تعذّر الرد. راجع التفاصيل المستخرجة محليًا.'
      ),
    }
  }
  if (track === 'personal' && !read.fields.date) {
    const date = draftWeekday(note, start)
    if (date) read.fields.date = date
    if (date && read.kind !== 'delay' && !read.fields.amount) {
      read.focus = 'amount'
      read.question = t('What is the amount in KD?', 'كم المبلغ بالدينار؟')
      read.guided = true
    }
  }
  if (track === 'personal') {
    const required = read.kind === 'delay' ? ['date'] : ['amount', 'date']
    const missing = required.filter((field) => !read.fields[field])
    if (missing.length) {
      read.missing = missing
      read.guided = true
      read.focus = missing[0]
      if (!read.question || read.question === 'Are these details right?')
        read.question =
          read.focus === 'date'
            ? t('What exact date should I use?', 'ما التاريخ المحدد الذي أستخدمه؟')
            : t('What amount should I use in KD?', 'ما المبلغ الذي أستخدمه بالدينار؟')
    }
  }
  return { ...read, note, track, language }
}

export function followUp(a) {
  const label = a.local
    ? t('Local review', 'مراجعة محلية')
    : a.guided
      ? t('LŌ · Check details', 'لو · مراجعة التفاصيل')
      : t('LŌ · Live AI', 'لو · ذكاء اصطناعي مباشر')
  return `<section class="agentAsk"><div>${icon('spark')}${label}</div><p dir="auto">${esc(a.question)}</p></section>`
}

function observed(a, run, alt, flags) {
  const driver = run.lowest
  const kind =
    driver.key === 'opening'
      ? 'opening'
      : driver.item != null
        ? 'purchase'
        : ['payroll', 'newPay', 'burden'].includes(driver.key)
          ? 'payroll'
          : [
                'rent',
                'systems',
                'contracts',
                'course',
                'cost',
                'bill',
                'expense',
                'housing',
                'studio',
              ].includes(driver.key)
            ? 'bill'
            : driver.value > 0
              ? 'collection'
              : 'operations'
  return {
    revision: ++revision,
    language: a.language,
    track: a.track,
    kind: a.kind,
    status: run.feasible ? 'fits' : run.gap ? 'unfunded' : 'reserve',
    alternative: alt,
    driver: kind,
    ...flags,
  }
}

const scenarios = () => ({
  late: t('First client payment arrives 30 days late', 'تأخر تحصيل أول دفعة من العميل 30 يومًا'),
  higher: t('Existing costs rise by 10%', 'زيادة المصروفات الحالية 10٪'),
  lower: t('Collections drop by 10%', 'انخفاض التحصيل 10٪'),
  expense: t('Unexpected KD 25 bill today', 'فاتورة مفاجئة اليوم بقيمة 25 د.ك'),
  delay: t('Next income arrives a week late', 'تأخر الدخل القادم أسبوعًا'),
})

export async function explainCompany(b, a, signal) {
  const r = compareCompany(b.x, b.kind, b.months)
  const obs = observed(a, r.now, !!r.choice && r.choice !== r.now, {
    strategy: !r.choice
      ? 'none'
      : r.choice === r.now
        ? 'original'
        : r.choice === r.alternative && b.kind === 'software'
          ? 'monthly'
          : r.choice === r.alternative && b.kind === 'hire' && r.staff.first.n
            ? 'staged'
            : 'otherDate',
    burn: (r.choice || r.now).net < 0,
    concentrated: riskFlags(r).concentrated,
    receipt: r.x.client > 0,
    short: r.months === 6,
  })
  const answer = await post('agent-explain', obs, signal)
  check(['late', 'lower', 'higher'].includes(answer.operation))
  // Keep the proposed launch fixed while testing the model-selected risk.
  const plan = r.choice || r.now
  const stressed = testCompanyPlan(r, plan, answer.operation)
  return {
    ...answer,
    baseline: plan.low,
    low: stressed.low,
    missing: stressed.missing,
    plan: plan.variant,
    start: plan.start,
  }
}
export async function explainPersonal(a, s, signal) {
  const { calculated, later, n } = a.preview
  const run = calculated.after
  const obs = observed(a, run, !!later, {
    strategy: later ? 'otherDate' : run.feasible ? 'original' : 'none',
    burn: false,
    concentrated: false,
    short: n <= 90,
    receipt: run.days.some((d) => d.events.some((e) => e.value > 0)),
  })
  const answer = await post('agent-explain', obs, signal)
  check(['expense', 'delay'].includes(answer.operation))
  const tested = stress(s, run)[answer.operation]
  check(tested)
  return { ...answer, baseline: run.low, low: tested.low, missing: tested.missing }
}

export function narrative(answer, plan) {
  if (answer.error)
    return `<p class="agentFallback" role="status">${t('AI explanation unavailable. Showing the verified local comparison.', 'شرح الذكاء الاصطناعي غير متاح. نعرض المقارنة المحسوبة محليًا.')}</p>`
  const impact = answer.baseline - answer.low
  const comparison =
    impact === 0
      ? t('Lowest balance unchanged', 'أدنى رصيد لم يتغيّر')
      : impact > 0
        ? t('Lowest balance falls by ', 'يتراجع أدنى رصيد بمقدار ') + cash(impact)
        : t('Lowest balance rises by ', 'يرتفع أدنى رصيد بمقدار ') + cash(-impact)
  return `<div class="agentReply">${answer.explanation ? `<p dir="auto">${esc(answer.explanation)}</p>` : ''}
 <div><strong>${t('Extra test', 'اختبار إضافي')} · ${plan}</strong>
 <p>${scenarios()[answer.operation]} · ${comparison}</p>
 <span>${t('Lowest cash', 'أدنى رصيد')} · ${cash(answer.low)} · ${answer.missing ? t('Reserve gap ', 'نقص الاحتياطي ') + cash(answer.missing) : t('Reserve intact', 'الاحتياطي محفوظ')}</span></div></div>`
}

export const personalKinds = () => ({
  expense: t('One-time purchase', 'شراء لمرة واحدة'),
  cost: t('Monthly bill', 'فاتورة شهرية'),
  extra: t('Extra income, once', 'دخل إضافي مرة واحدة'),
  income: t('Change monthly income', 'تعديل الدخل الشهري'),
  delay: t('Delay next income', 'تأجيل الدخل القادم'),
  goal: t('Savings goal', 'هدف ادخار'),
})
export function personalReview(a, s, plan) {
  if (a.goalPreview) {
    const goal = a.goalPreview.goal
    return `<main class="agentReview">
      <div class="quickEyebrow">${icon('spark')}${t('LŌ · Savings plan', 'لو · خطة ادخار')}</div>
      <h1>${goal?.feasible ? t('This goal fits the current forecast.', 'هذا الهدف يناسب التوقعات الحالية.') : t('Adjust this goal before adding it.', 'عدّل الهدف قبل إضافته.')}</h1>
      <blockquote dir="auto">${esc(a.note)}</blockquote>
      ${plan.goalImpact(a.goalPreview)}
      <div class="setupActions">${btn('agentGoalRecalculate', t('Recalculate plan', 'أعد حساب الخطة'), 'chart', 'border')}${goal?.feasible ? btn('agentGoalApply', t('Add savings plan', 'أضف خطة الادخار'), 'check', 'primary') : ''}</div>
      ${btn('agentBack', t('Reject plan', 'ارفض الخطة'), 'close', 'link')}
    </main>`
  }
  if (a.missing?.length) {
    const field = a.missing[0]
    const isAmount = ['target', 'amount'].includes(field)
    const label =
      field === 'target'
        ? t('Goal amount in KD', 'مبلغ الهدف بالدينار')
        : field === 'amount'
          ? t('Amount in KD', 'المبلغ بالدينار')
          : a.kind === 'goal'
            ? t('Target date', 'تاريخ الهدف')
            : t('Exact date', 'التاريخ المحدد')
    const value = a.fields[field] || ''
    return `<main class="agentReview"><h1>${t('One detail at a time', 'تفصيل واحد كل مرة')}</h1>
      <form id="personalReview" class="setupForm">
        <blockquote dir="auto">${esc(a.note)}</blockquote>
        ${followUp(a)}
        <label>${label}<input name="${field}" dir="ltr" ${isAmount ? 'inputmode="decimal" maxlength="10" placeholder="Example: 1500"' : `type="date" min="${dateAt(0)}" max="${dateAt(364)}"`} value="${esc(digits(value))}" required></label>
        <small>${isAmount ? t('KD only · up to six whole digits and three decimal places.', 'الدينار الكويتي فقط · حتى 6 أرقام صحيحة و3 عشرية.') : t('Choose a date within the one-year forecast.', 'اختر تاريخاً ضمن توقعات السنة.')}</small>
        ${a.local ? t('Local calculation · No AI calls', 'حساب محلي · بدون اتصال بالذكاء الاصطناعي') : t('The financial calculation stays local.', 'يظل الحساب المالي محلياً.')}
        <div id="agentError" role="alert" class="amber"></div>
        <div class="setupActions">${btn('agentBack', t('Back', 'رجوع'), 'prev', 'border')}<button class="primary" type="submit">${t('Continue', 'متابعة')}</button></div>
      </form></main>`
  }
  if (a.preview) {
    const {
      calculated: { before, after },
      later,
      n,
    } = a.preview
    const outcome = after.feasible
      ? t('Your reserve holds.', 'احتياطيك محفوظ.')
      : after.gap
        ? t(`You’d be ${cash(after.gap)} short.`, `ينقصك ${cash(after.gap)}.`)
        : t('This dips into your reserve.', 'هذا القرار يمسّ احتياطيك.')
    return `<main class="agentReview"><div class="quickEyebrow">${icon('spark')}${a.answer.error ? t('Local comparison', 'مقارنة محلية') : a.answer.explanation ? t('LŌ · AI explanation', 'لو · تفسير الذكاء الاصطناعي') : t('LŌ · AI-selected test', 'لو · اختبار اختاره الذكاء الاصطناعي')}</div>
   <h1>${outcome}</h1><p>${t('Lowest balance over', 'أدنى رصيد خلال')} ${digits(n)} ${t('days', 'يومًا')} · ${t('Reserve', 'الاحتياطي')} ${cash(s.reserve)}</p>
   <div class="agentValues">
   <div>${t('Before', 'قبل القرار')}<b>${cash(before.low)}</b></div>
   <div>${pretty(a.fields.date)}<b>${cash(after.low)}</b><small>${t('Low on ', 'الأدنى في ') + pretty(after.lowest.date)}</small></div>
   ${later ? `<div>${t('Wait until ', 'انتظر حتى ') + pretty(later.date)}<b>${cash(later.low)}</b></div>` : ''}
   </div>
   ${a.local ? '' : narrative(a.answer, t('Your original date', 'موعدك الأصلي'))}
   <div class="setupActions">${later ? btn('agentLater', t('Use ', 'اختَر ') + pretty(later.date), 'calendar', 'primary') : ''}
   ${btn('agentApply', t('Add to plan · ', 'أضف للخطة · ') + pretty(a.fields.date), 'check', later ? 'border' : 'primary')}</div>
   ${btn('agentBack', t('Ask another question', 'اسأل سؤالًا آخر'), 'prev', 'link')}</main>`
  }
  const date = a.fields.date || ''
  const goal = a.kind === 'goal'
  return `<main class="agentReview"><h1>${t('Check your decision', 'راجع قرارك')}</h1>
 <form id="personalReview" class="setupForm">
 <blockquote dir="auto">${esc(a.note)}</blockquote>
 ${followUp(a)}
 <label>${t('Decision', 'القرار')}<select name="kind">${Object.entries(personalKinds())
   .map(([id, name]) => `<option value="${id}" ${a.kind === id ? 'selected' : ''}>${name}</option>`)
   .join('')}</select></label>
 <div class="setupPair">
 <label ${a.kind === 'delay' ? 'hidden' : ''}>${goal ? t('Goal amount in KD', 'مبلغ الهدف بالدينار') : t('Amount in KD', 'المبلغ بالدينار')}<input name="amount" dir="ltr" inputmode="decimal" value="${esc(digits(a.fields.amount || a.fields.target || ''))}" ${a.kind === 'delay' ? 'disabled' : 'required'}></label>
 <label>${goal ? t('Target date', 'تاريخ الهدف') : t('Payment date', 'تاريخ الدفعة')}<input name="date" dir="ltr" required type="date" min="${dateAt(0)}" max="${dateAt(364)}" value="${esc(date)}"></label></div>
 <small>${a.local ? t('Local calculation · No AI calls', 'حساب محلي · بدون اتصال بالذكاء الاصطناعي') : t('LŌ calculates locally. Only result flags go to free AI models for explanation.', 'نحسب محليًا ونرسل مؤشرات النتيجة فقط للنماذج المجانية لشرحها.')}</small>
 <div id="agentError" role="alert" class="amber"></div>
 <div class="setupActions">${btn('agentBack', t('Back', 'رجوع'), 'prev', 'border')}<button class="primary" type="submit">${a.local ? t('Compare locally', 'قارن محليًا') : runLabel()}</button></div>
 </form></main>`
}
