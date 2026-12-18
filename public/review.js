import { t, ar, esc, kd, dayName, digits, cash, btn, pretty, icon } from './ui.js'
import {
  occurrences,
  fils,
  indexOfDay,
  dateAt,
  check,
  getDateContext,
} from './core.js'
export const examples = (phone = false, home = false, start = getDateContext(), incomeDay = 25) => {
  const nextPay =
      occurrences({ day: incomeDay, from: start, clamp: true }, start)[0] || dateAt(7, start),
    delayedPay = dateAt(indexOfDay(nextPay, start) + 7, start)
  if (home)
    return [
      t(`Buy a laptop for KD 150 on ${dateAt(3, start)}`, `بشتري لابتوب بـ 150 د.ك بتاريخ ${dateAt(3, start)}`),
      t(`Monthly cost KD 8 from ${dateAt(0, start)}`, `مصروف شهري 8 د.ك من ${dateAt(0, start)}`),
      t(`Monthly income KD 90 from ${nextPay}`, `دخل شهري 90 د.ك من ${nextPay}`),
      t(`Delay income to ${delayedPay}`, `تأخير الدخل إلى ${delayedPay}`),
      t(`Save KD 600 by ${dateAt(180, start)}`, `ادّخر 600 د.ك إلى ${dateAt(180, start)}`),
    ]
  if (phone)
    return [
      t('Buy a phone for KD 250 on Monday', 'بشتري هاتف بـ 250 د.ك الاثنين'),
      t('Buy a phone for KD 190 on Tuesday', 'بشتري تلفون بـ 190 د.ك الثلاثاء'),
    ]
  return [
    'أنا بحوّل حصتي السبت مو الأربعاء، والباجي بيحوّلون الأربعاء.',
    t(
      'Two friends بيدفعون السبت and the rest on Wednesday.',
      'اثنين من الربع بيدفعون السبت، والثلاثة الباقين الأربعاء.'
    ),
    t('Books KD 25 on Thursday', 'الخميس بشتري كتب بـ25 د.ك.'),
    t('All five will pay on Wednesday', 'الخمسة كلهم بيدفعون الأربعاء.'),
    t('Monthly cost KD 8 from 2026-12-18', 'مصروف شهري 8 د.ك من 2026-12-18'),
  ]
}
export function errorText(code) {
  return (
    {
      booking: t(
        'Use Shared booking for changes to friends’ payments.',
        'استخدم الحجز الجماعي لتغيير دفعات الأصدقاء.'
      ),
      private: t(
        'Use fictional text only, up to 450 characters. Remove personal details, credentials and account numbers.',
        'استخدم نص افتراضي فقط إلى 450 حرف. احذف البيانات الشخصية وكلمات السر وأرقام الحسابات.'
      ),
      unclear: t(
        'What single payment is expected, and on which exact date?',
        'شنو الدفعة المتوقّعة بالضبط، وبأي تاريخ؟'
      ),
      unsupported: t(
        'Can you try one of the examples or use the manual controls?',
        'تقدر تجرّب مثال أو تستخدم التحكم اليدوي؟'
      ),
      receipt: t(
        'I can only model expected payments. Which future day should I test?',
        'أقدر أحاكي الدفعات المتوقّعة فقط. أي يوم قادم أجرّب؟'
      ),
      currency: t(
        'Only KD is supported. How much in Kuwaiti dinars?',
        'ندعم الدينار الكويتي بس. جم المبلغ بالدينار؟'
      ),
      amount: t(
        'Enter a valid KD amount with up to six whole digits and three decimal places.',
        'أدخل مبلغ صحيح بالدينار، بحد أقصى 6 خانات صحيحة و3 عشرية.'
      ),
      date: t(
        `Choose a date from ${dateAt(0)} to ${dateAt(364)}. Use YYYY-MM-DD for monthly changes.`,
        `اختر تاريخاً من ${dateAt(0)} إلى ${dateAt(364)}. للتغيير الشهري اكتب السنة ثم الشهر ثم اليوم بالشرطات.`
      ),
      multiple: t(
        'Can you give one change and one common payment date at a time?',
        'ممكن تغيير واحد وموعد دفع واحد للجميع كل مرة؟'
      ),
      duplicate: t(
        'That payment is already included. Check the amount and date.',
        'الدفعة موجودة من قبل. راجع المبلغ والتاريخ.'
      ),
      clamp: t(
        'Confirm use of the last day in shorter months.',
        'وافق على استخدام آخر يوم بالشهور الأقصر.'
      ),
      provider: t(
        'AI unavailable or evidence not verified. Nothing changed. Retry or use the offline reader.',
        'الذكاء الاصطناعي غير متاح أو الدليل غير مطابق. ما تغير شي. حاول مرة ثانية أو استخدم القراءة المحلية.'
      ),
      invalid: t('Check the input values and try again.', 'راجع القيم وحاول مرة ثانية.'),
    }[code] || t('Check the input values and try again.', 'راجع القيم وحاول مرة ثانية.')
  )
}
export function activity(r, live) {
  const chosen = {
    minimum: t('Minimum verified', 'تم التحقق من الحد الأدنى'),
    earlier: r.proposal
      ? t(
          `${digits(r.s.late - r.proposal.late)} earlier tested`,
          `اختبرنا تقديم ${digits(r.s.late - r.proposal.late)}`
        )
      : t('Earlier payments failed', 'الدفع المبكر ما كفى'),
    compare: t('Paths compared', 'تمت المقارنة'),
    revisit: t('Revisit dates', 'راجع المواعيد'),
    stop: t('Stopped at initial checks', 'توقف عند الفحص الأولي'),
  }
  return [
    live ? t('Live AI', 'ذكاء اصطناعي مباشر') : t('Offline rules', 'قواعد محلية'),
    t('Note reviewed', 'تمت المراجعة'),
    t(`${r.s.late} late`, `التأخير ${digits(r.s.late)}`),
    r.front.feasible
      ? t('Goal met', 'تحقق الهدف')
      : r.max.feasible
        ? t('Cap sufficient', 'الحد يكفي')
        : t('Cap insufficient', 'الحد ما يكفي'),
    chosen[r.operation],
  ].join(t(' → ', ' ← '))
}
function reading(n, s, phone) {
  const r = n.read
  if (r.intent === 'friends')
    return (
      t(
        r.count
          ? `${r.count} of 5 friends will pay on ${dayName(indexOfDay(r.date))} after bills. ${r.count === 5 ? '' : r.count === 4 ? 'One will pay Wednesday.' : 'The other ' + (5 - r.count) + ' will pay Wednesday.'}`
          : 'All five will pay Wednesday.',
        r.count
          ? `${digits(r.count)} من 5 بيدفعون يوم ${dayName(indexOfDay(r.date))} بعد الفواتير. الباقي ${digits(5 - r.count)} بيدفعون الأربعاء.`
          : 'الخمسة بيدفعون الأربعاء.'
      ) +
      '<p>' +
      t(
        `Replaces ${s.late} late${s.late ? ' on ' + dayName(s.lateDay) : ''}. Expected only, no receipt recorded.`,
        `بدل تأخير ${digits(s.late)}${s.late ? ' يوم ' + dayName(s.lateDay) : ''}. دفعات متوقعة، ما سجّلنا أي استلام.`
      ) +
      '</p>'
    )
  if (phone)
    return t(
      `Replace the ${cash(s.price)} phone purchase with ${cash(fils(r.amount))} on ${pretty(r.date, true)}. Keep the bill and income unchanged.`,
      `بدّل شراء الهاتف بسعر ${cash(s.price)} إلى ${cash(fils(r.amount))} بتاريخ ${pretty(r.date, true)}. الفاتورة والدخل ما يتغيرون.`
    )
  if (r.intent === 'expense')
    return t(
      `Add one expense of ${cash(fils(r.amount))} on ${pretty(r.date, true)}. Existing costs stay.`,
      `أضف مصروف لمرة واحدة بقيمة ${cash(fils(r.amount))} بتاريخ ${pretty(r.date, true)}. المصاريف الحالية تبقى.`
    )
  const rule =
    r.intent === 'cost' ? n.updates.rules.at(-1) : n.updates.rules.find((x) => x.key === 'income')
  if (r.intent === 'delay')
    return t(
      `Move the ${cash(rule.value)} top-up from ${pretty(rule.move.date)} to ${pretty(r.date, true)}. Remove the original receipt.`,
      `انقل التعبئة ${cash(rule.value)} من ${pretty(rule.move.date)} إلى ${pretty(r.date, true)} واحذف الموعد الأصلي.`
    )
  const dates = occurrences(rule, dateAt(0), 440)
    .slice(0, 2)
    .map((d) => pretty(d, true))
    .join(' · ')
  return (
    (r.intent === 'cost'
      ? t('Add monthly cost', 'إضافة مصروف شهري')
      : t('Replace monthly income', 'استبدال الدخل الشهري') +
        ' ' +
        cash(s.rules.find((x) => x.key === 'income').value) +
        t(' with', ' إلى')) +
    ' ' +
    cash(Math.abs(rule.value)) +
    '<p>' +
    t('First and next', 'الأولى والتالية') +
    ' · ' +
    dates +
    '</p>' +
    (r.day > 28
      ? t(
          'Apply also confirms the last day in shorter months.',
          'التطبيق يعني الموافقة على آخر يوم بالشهور القصيرة.'
        )
      : '')
  )
}
export function notePanel(n, s, configured, phone = false, plan = null) {
  if (n.guided) {
    const g = n.guided
    const amountField = ['target', 'amount'].includes(g.focus)
    const label =
      g.focus === 'target'
        ? t('Target amount in KD', 'مبلغ الهدف بالدينار')
        : g.focus === 'amount'
          ? t('Purchase price in KD', 'سعر الشراء بالدينار')
          : t('Exact date', 'التاريخ المحدد')
    const range = `min="${dateAt(0)}" max="${dateAt(364)}"`
    return `<div class="tag">${t('LŌ · One detail at a time', 'لو · تفصيل واحد كل مرة')}</div>
      <blockquote dir="auto">${esc(n.raw)}</blockquote>
      <section class="guidedClarification">
        <div class="agentAsk"><div>${icon('spark')}${g.kind === 'goal' ? t('Savings goal', 'هدف ادخار') : t('Purchase check', 'فحص شراء')}</div><p dir="auto">${esc(g.question)}</p></div>
        <label for="guidedValue">${label}
          <input id="guidedValue" dir="ltr" ${amountField ? 'inputmode="decimal" maxlength="10" placeholder="Example: 1500"' : `type="date" ${range}`} value="${esc(g.value || (amountField ? g.fields[g.focus] || '' : ''))}" autocomplete="off">
        </label>
        <small>${amountField ? t('KD only · up to six whole digits and three decimal places.', 'الدينار الكويتي فقط · حتى 6 أرقام صحيحة و3 عشرية.') : t('Choose a date within the one-year forecast.', 'اختر تاريخاً ضمن توقعات السنة.')}</small>
        ${g.error ? `<p class="amber" role="alert">${errorText(g.error)}</p>` : ''}
        <div class="guidedActions">${btn('guideContinue', t('Continue', 'متابعة'), 'next', 'primary')}${btn('guideEdit', t('Edit request', 'عدّل الطلب'), 'sliders', 'border')}${btn('close', t('Cancel', 'إلغاء'), 'close', 'link')}</div>
      </section>`
  }
  if (n.goalPlan) {
    return `<div class="tag">${n.goalPlan.goal?.feasible ? t('Savings plan · ready to review', 'خطة ادخار · جاهزة للمراجعة') : t('Savings plan · adjust before adding', 'خطة ادخار · عدّلها قبل الإضافة')}</div>
      <blockquote dir="auto">${esc(n.raw)}</blockquote>
      ${plan.goalImpact(n.goalPlan)}
      ${n.error ? `<p class="amber" role="alert">${errorText(n.error)}</p>` : ''}
      <div class="guidedActions">${btn('goalRecalculate', t('Recalculate plan', 'أعد حساب الخطة'), 'chart', 'border')}${n.goalPlan.goal?.feasible ? btn('goalApply', t('Add savings plan', 'أضف خطة الادخار'), 'check', 'primary') : ''}${btn('close', t('Cancel', 'إلغاء'), 'close', 'link')}</div>`
  }
  if (n.read) {
    const purchase = plan && n.read.intent === 'expense'
    const date = purchase && pretty(n.updates.next[n.updates.at].date)
    const compare = purchase && (n.original ? n.read.date : n.updates.later?.date)
    const apply = purchase
      ? t(`Add ${date} purchase to plan`, `أضف شراء ${date} للخطة`)
      : t('Apply to the simulation', 'طبّق التغيير على المحاكاة')
    return `<div class="tag">${n.live ? t('Live AI · Review needed', 'ذكاء اصطناعي مباشر · راجع النتيجة') : t('Offline reading · Review needed', 'قراءة محلية · راجع النتيجة')}</div>
 ${n.original ? '<small>' + t('Original request · Testing a different date', 'الطلب الأصلي · نجرّب تاريخًا مختلفًا') + '</small>' : ''}
 <blockquote dir="auto">${esc(n.read.quote)}</blockquote>
 ${n.read.quote !== n.raw ? `<small dir="auto">${esc(n.raw)}</small>` : ''}
 <article class="info">${plan ? plan.description(n.updates.next[n.updates.at]) : reading(n, s, phone)}</article>
 ${plan ? plan.impact(n.updates) : ''}
 ${compare ? btn('compareDate', t(`Try ${pretty(compare)} instead`, `جرّب ${pretty(compare)} بدلًا منه`), 'calendar', 'border', n.busy ? 'disabled' : '') : ''}
 ${n.error ? `<p class="amber">${errorText(n.error)}</p>` : ''}
 ${btn('apply', n.busy ? t('Checking alternative…', 'جاري فحص البديل…') : apply, 'check', 'primary', n.busy ? 'disabled' : '')}
 ${n.error ? btn('applyLocal', t('Apply with offline rules', 'طبّق بالقواعد المحلية'), 'offline', 'border') : ''}
 ${btn('close', t('Cancel', 'إلغاء'), '', 'border')}`
  }
  const start = s?.start || getDateContext(),
    incomeDay = s?.rules?.find((rule) => rule.value > 0)?.day || 25,
    chips = examples(phone, !!plan, start, incomeDay)
  return `<div class="tag">${configured ? t('Private AI configured · optional', 'الذكاء الاصطناعي مهيأ · اختياري') : t('Offline rehearsal · guided changes and savings goals', 'تجربة بدون اتصال · تغييرات وأهداف ادخار موجهة')}</div>
 <label for="note">${t('Describe one fictional purchase, change, or savings goal. I’ll ask for missing details.', 'اكتب شراء أو تغيير أو هدف ادخار افتراضي واحد. سأسأل عن التفاصيل الناقصة.')}</label>
 <textarea id="note" dir="auto" rows="3" maxlength="450" ${n.busy ? 'readonly' : ''} placeholder="${plan ? t('I want to buy a car', 'أبي أشتري سيارة') : phone ? examples(true)[0] : t('A friend will pay on Saturday', 'واحد من الربع بيدفع السبت')}">${esc(n.raw)}</textarea>
  <div class="chips">${chips
   .map((x, i) => btn('eg-' + i, esc(x), '', 'chip', 'dir="auto"'))
   .join('')}</div>
  <small>${plan ? t(`A weekday means its next occurrence. Goal dates use YYYY-MM-DD within the forecast.`, `يوم الأسبوع يعني أقرب موعد قادم. اكتب تاريخ الهدف بصيغة YYYY-MM-DD ضمن التوقعات.`) : t('Weekdays mean 14–20 Dec. Goal dates must use YYYY-MM-DD within the forecast.', 'أيام الأسبوع تعني 14 إلى 20 ديسمبر. اكتب تاريخ الهدف YYYY-MM-DD ضمن فترة التوقع.')}</small>
 ${n.error ? `<p class="amber" role="alert">${errorText(n.error)}</p>` : ''}
 ${configured ? `<small>${t('AI sends this fictional note to free models and, after review, anonymous scenario flags. No CSV.', 'تُرسل الملاحظة الافتراضية لنماذج مجانية وبعد المراجعة ملخص حالة بدون بيانات شخصية. ما نرسل الملف.')}</small>` : ''}
 ${btn('read', n.busy ? t('Reading note…', 'جاري القراءة…') : configured ? t('Read with AI', 'اقرأ بالذكاء الاصطناعي') : t('Review the assumption', 'راجع الافتراض'), 'spark', 'primary', n.busy ? 'disabled' : '')}
 ${configured ? btn('readLocal', t('Read offline', 'اقرأ محليًا'), 'offline', 'border', n.busy ? 'disabled' : '') : ''}
 ${btn(plan ? 'newDecision' : phone ? 'phoneEdit' : 'assumptions', t('Edit manually', 'عدّل يدويًا'), 'sliders', 'link')}`
}
export async function post(path, input, signal) {
  const res = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.any([signal, AbortSignal.timeout(26500)]),
  })
  check(res.ok, 'provider')
  const data = await res.json()
  check(data.revision === input.revision, 'provider')
  return data
}
