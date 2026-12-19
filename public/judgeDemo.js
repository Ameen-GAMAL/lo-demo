import { companySeed, collected, compareCompany, operating } from './company.js'
import { example, progress } from './quick.js'
import { btn, cash, groupedCash, icon, pressed, t, pretty, esc } from './ui.js'
import { dateAt, decimal } from './core.js'
import { project, stress } from './planning.js'

export function judgeQuestion(track) {
  return track === 'company'
    ? t(
        'Six hires in January or two groups?',
        'هل نوظف ستة أشخاص في يناير أم نقسم التوظيف على دفعتين؟'
      )
    : t(
        'Can I buy a laptop this Thursday?',
        'هل أستطيع شراء لابتوب الخميس قبل استحقاق رسوم الدورة؟'
      )
}

function personal(alt, shock) {
  const { sample, item, laterItem, income, fee } = example('laptop')
  const amount = alt ? 200000 : item.amount
  const buy = (date) => project(sample, [{ ...item, date, amount }]).after
  const early = buy(item.date)
  const late = buy(laterItem.date)
  const revised = dateAt(income.day + 8, sample.start)
  const fixed = shock ? stress(sample, late).delay : early
  const better = shock ? stress(sample, buy(revised)).delay : late
  return {
    reserve: sample.reserve,
    fixed,
    better,
    metrics: [
      [t('Starting balance', 'رصيد البداية'), sample.opening],
      [t('Friday fee', 'رسوم الجمعة'), -fee.value],
      [t('Payday', 'الدخل المتوقع'), income.value],
      [t('Reserve', 'الاحتياطي'), sample.reserve],
    ],
    clarify: t('How much is the laptop?', 'كم سعر اللابتوب؟'),
    answers: [cash(item.amount), cash(200000)],
    test: t('Buy a laptop on Thursday', 'شراء لابتوب يوم الخميس') + ' · ' + cash(amount),
    detail: t(
      'Friday’s fee comes first. Buy now or after payday?',
      'تستحق رسوم الجمعة قبل نزول الدخل. قارن الشراء الآن بالانتظار إلى اليوم التالي لنزول الدخل.'
    ),
    title: shock
      ? t('Payday slips by a week.', 'تأخر الدخل أسبوعًا.')
      : t('Same ending balance. Different timing.', 'الرصيد النهائي نفسه، لكن التوقيت يختلف.'),
    reason: shock
      ? t(
          'The old date now falls before payday.',
          'أصبح موعد الشراء قبل نزول الدخل. أجّل الشراء مع تأخر الدخل.'
        )
      : t('Both end at ', 'الرصيد النهائي للخيارين ') +
        cash(late.close) +
        t(
          '. Buying Thursday leaves too little for Friday’s fee.',
          '، لكن الشراء الخميس لا يترك ما يكفي لرسوم الجمعة.'
        ),
    labels: shock
      ? [pretty(laterItem.date), pretty(revised)]
      : [t('Buy Thursday', 'الشراء الخميس'), t('After payday', 'بعد نزول الدخل')],
    action: t('Wait until ', 'انتظر حتى ') + pretty(shock ? revised : laterItem.date),
    stress: t('Delay income 7 days', 'أخّر الدخل أسبوعًا'),
    horizon: t('30 days', '٣٠ يومًا'),
  }
}

function company(alt, shock) {
  const x = { ...companySeed, wave: alt ? 5 : 4 }
  const r = compareCompany(x, 'hire', 6, shock ? 'late' : 'normal')
  const fixed = shock ? r.alternative : r.now
  const better = shock ? r.delayed : r.alternative
  const answers = [t('April', 'أبريل'), t('May', 'مايو')]
  const month = answers[Number(!!alt)]
  const launch = shock && pretty(`2027-${String(better.start + 1).padStart(2, '0')}-01`)
  const action = shock
    ? t('Hire all six on ', 'وظّف الستة في ') + launch
    : t('Hire three in January and three in ', 'وظّف ثلاثة في يناير وثلاثة في ') + month
  const reason = shock
    ? t(
        'The first payment is 30 days late. Even staged hiring breaches reserve.',
        'تأخر دفعة العميل الأولى ٣٠ يومًا يخفض الرصيد عن الاحتياطي حتى مع التقسيم. أجّل توظيف الفريق بالكامل.'
      )
    : t(
        'Staging reduces early payroll and equipment costs.',
        'التوظيف على دفعتين يقلل تكاليف الرواتب والتجهيز المبكرة.'
      )
  const labels = shock
    ? [t('Keep stages', 'أبقِ الدفعتين'), t('All on ', 'الجميع في ') + launch]
    : [t('All in January', 'الجميع في يناير'), t('January + ', 'يناير و') + month]
  const brief = [
    t('LŌ • Fictional hiring decision • Jan–Jun 2027', 'لو • قرار توظيف افتراضي • يناير–يونيو ٢٠٢٧'),
    t('Six hires • second group: ', 'ستة موظفين • الدفعة الثانية: ') + month,
    reason,
    t('Reserve', 'الاحتياطي') + ' KD ' + decimal(x.reserve),
    ...[fixed, better].map(
      (plan, i) =>
        labels[i] +
        ' • ' +
        t('lowest cash', 'أقل رصيد') +
        ' KD ' +
        decimal(plan.low) +
        ' • ' +
        plan.lowest.date
    ),
    action,
    t('Simulation only. No changes applied.', 'محاكاة فقط. لم تُطبّق أي تغييرات.'),
  ].join('\n')
  return {
    fixed,
    better,
    labels,
    action,
    reason,
    answers,
    reserve: x.reserve,
    brief,
    metrics: [
      [t('Opening cash', 'رصيد البداية'), x.opening],
      [t('Monthly collections', 'التحصيل الشهري'), collected(x)],
      [t('Monthly costs', 'التكاليف الشهرية'), operating(x)],
      [t('Reserve', 'الاحتياطي'), x.reserve],
    ],
    clarify: t('When should the second group start?', 'متى تبدأ الدفعة الثانية؟'),
    test: t('Add six people to the team', 'إضافة ستة أشخاص للفريق'),
    detail:
      t(
        'Six in January or three each in January and ',
        'قارن توظيف الستة في يناير بثلاثة في يناير وثلاثة في '
      ) + month,
    title: shock
      ? t('The client pays 30 days late.', 'تأخرت دفعة العميل ٣٠ يومًا.')
      : t('The hiring schedule changes the low point.', 'توقيت التوظيف يغيّر أدنى رصيد.'),
    stress: t('Delay client payment 30 days', 'أخّر دفعة العميل ٣٠ يومًا'),
    horizon: t('Jan–Jun 2027', 'يناير–يونيو ٢٠٢٧'),
  }
}

function review(d) {
  return `<div class="judgeResultCard">
    <p class="judgeCaption">${t('Lowest cash', 'أقل رصيد')} · ${d.horizon} · ${t('Reserve', 'الاحتياطي')} ${cash(d.reserve)}</p>
    <div class="judgeCompareRows">${[d.fixed, d.better]
      .map(
        (p, i) => `<div class="judgeCompareRow ${p.feasible ? 'protected' : 'atRisk'}">
      <span>${d.labels[i]}<small>${p.feasible ? t('Above reserve', 'فوق الاحتياطي') : t('Reserve gap', 'فجوة الاحتياطي')} · ${cash(Math.abs(p.low - d.reserve))}</small></span>
      <strong>${cash(p.low)}</strong></div>`
      )
      .join('')}</div>
    <p class="judgeAdvice">${icon('protect')} ${d.action}</p>
    ${d.brief ? `<a download="LO-decision.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent(d.brief)}">${t('Download decision brief', 'تنزيل ملخص القرار')}</a>` : ''}
    </div>`
}

function bookendHeader() {
  return `<header class="judgeBrand">
    <div class="quickLogo" dir="ltr">LŌ <i>|</i> <span lang="ar">لو</span></div>
    ${btn('lang',t('العربية','English'),'globe','quickLang')}
  </header>`
}

function opening(track, choice) {
  const business = track === 'company'
  const hook = !track ? t('Rehearse a money decision', 'جرّب قرارك المالي')
    : business ? t('Hire now or in stages?', 'توظّف الآن أم على مراحل؟')
    : t('Buy now or after payday?', 'تشتري الآن أم بعد نزول الراتب؟')
  return `<div class="quick judgeDemo judgeBookend">
    ${bookendHeader()}
    <main class="judgeMain"><section class="judgeStepCard judgeIntro" aria-labelledby="judgeTitle">
      <div class="judgeHero">
        <span>${icon('clock')} ${t('Under 2 minutes · No sign-up','أقل من دقيقتين · دون تسجيل')}</span>
        <h1 tabindex="-1" id="judgeTitle" aria-live="polite">${hook}</h1>
        <p>${t('See how timing changes your lowest balance.','اكتشف أثر التوقيت على أدنى رصيد لك.')}</p>
      </div>
      <div class="judgeChoices">
        ${choice('personal',t('Personal','شخصي'),t('Buy a laptop','شراء لابتوب'),'laptop')}
        ${choice('company',t('Company','شركة'),t('Hire six people','توظيف ستة أشخاص'),'users')}
      </div>
      <div class="judgeStart">${track ? btn('judgeNext',business?t('Test hiring','جرّب التوظيف'):t('Test the purchase','جرّب الشراء'),'next','primary') : t('Choose your scenario','اختر السيناريو')}</div>
    </section>
    <div class="judgeLinks">${track?btn('judgeChat',t('AI chat','محادثة ذكية'),'spark','link'):''}${btn('leaveSpace',t('Explore LŌ','استكشف لو'),'prev','link')}</div>
    <p class="judgePrivacy">${icon('shield')}${t('Fictional data · No bank access','بيانات افتراضية · دون ربط بنكي')}</p>
    </main></div>`
}

function finale(d, business, live) {
  const headline = business
    ? t('Same team. Better timing.', 'الفريق نفسه. توقيت أفضل.')
    : t('Same laptop. More breathing room.', 'اللابتوب نفسه. هامش أمان أكبر.')
  return `<div class="quick judgeDemo judgeBookend">
    ${bookendHeader()}
    <main class="judgeMain"><section class="judgeStepCard judgeFinal">
      <div class="judgeStepEyebrow">${icon('protect')}${t('DECISION REHEARSED','اكتملت المحاكاة')}</div>
      <h1 tabindex="-1" id="judgeTitle">${headline}</h1>
      <div class="judgeGain"><strong>+${groupedCash(d.better.low - d.fixed.low)}</strong>
      <span>${t('increase in minimum cash','تحسّن في أدنى رصيد بعد التأخير')}</span>
      <div class="judgeDelta"><div>${t('Original timing','التوقيت الأول')}<b>${groupedCash(d.fixed.low)}</b></div>
        <div>${t('Revised timing','التوقيت المعدّل')}<b>${groupedCash(d.better.low)}</b></div></div></div>
      <p class="judgeAdvice">${d.action} · ${groupedCash(d.better.low - d.reserve)} ${t('above reserve','فوق الاحتياطي')}</p>
      <p>${live?t('AI clarification','استيضاح بالذكاء الاصطناعي'):t('Guided example','مثال إرشادي')} · ${t('Local simulation · Stress test','محاكاة محلية · اختبار ضغط')}</p>
      <p>${t('Test the timing. Then decide.', 'اختبر التوقيت ثم قرّر.')}</p>
      <div class="judgeActions">${btn('judgeReset',business?t('Try personal','جرّب الشخصي'):t('Try company','جرّب الشركة'),'reset','border')}${btn('leaveSpace',t('Explore LŌ','استكشف لو'),'next','primary')}</div>
      <div class="judgeLinks">${btn('judgeResults',t('Review','راجع'),'prev','link')}${btn('judgeChat',t('AI chat','محادثة ذكية'),'spark','link')}</div>
    </section></main></div>`
}

export function judgeDemoPage({ step, track, alt = false, shock = false, finished, pending, reply }) {
  const business = track === 'company'
  const d = step ? (business ? company : personal)(alt, shock) : null
  if (finished) return finale(d, business, !!reply)
  const steps = [t('Choose', 'اختر'), t('Ask', 'اسأل'), t('Test', 'جرّب'), t('Review', 'راجع')]
  const titles = [
    null,
    judgeQuestion(track),
    t('Check the assumptions', 'راجع الافتراضات'),
    d?.title,
  ]
  const descriptions = [
    null,
    pending ? t('Connecting to LŌ…','جارٍ الاتصال بلو…') : reply
      ? t('LŌ · Live AI','لو · ذكاء اصطناعي مباشر')
      : t('AI unavailable · Scripted fallback','الذكاء الاصطناعي غير متاح · سؤال معدّ مسبقًا'),
    t('Calculated locally.', 'يحسب متصفحك الخيارين محليًا.'),
    d?.reason,
  ]
  const choice = (id, name, question, ic) =>
    btn(
      'judgeTrack-' + id,
      `<strong>${name}</strong><small>${question}</small>`,
      ic,
      'judgeChoice' + (track === id ? ' selected' : ''),
      pressed(track === id)
    )
  if (!step) return opening(track, choice)
  const metrics = () =>
    `<dl class="judgeMetrics">${d.metrics.map(([label, value]) => `<div class="judgeMetric"><dt>${label}</dt><dd>${groupedCash(value)}</dd></div>`).join('')}</dl>`
  const content = [
    null,
    () => `<div class="judgeTestCard">${icon('spark')}<strong>${pending ? t('Preparing your question…','جارٍ إعداد السؤال…') : reply ? esc(reply) : d.clarify}</strong></div>`,
    () =>
      `<div class="judgeTestCard">${icon(business ? 'users' : 'laptop')}<div><strong>${d.test}</strong><p>${d.detail}</p></div></div>${metrics()}`,
    () => review(d),
  ][step]()
  const back = btn('judgeBack', t('Back', 'رجوع'), 'prev', 'border')
  const chat = btn('judgeChat', t('AI chat', 'محادثة ذكية'), 'spark', 'link')
  const next = (label) => btn('judgeNext', label + icon('next'), '', 'primary')
  const actions = [
    null,
    () => pending ? back : back + btn('judgeAlt', d.answers[1], '', 'border') + next(d.answers[0]),
    () => back + next(t('Simulate', 'حاكِ الخيارين')),
    () =>
      shock
        ? btn('judgeUnstress', t('Original results', 'النتائج الأصلية'), 'prev', 'border') + btn('judgeFinish',t('See takeaway','عرض الخلاصة'),'next','primary')
        : back + btn('judgeStress', d.stress, 'flow', 'primary'),
  ][step]()
  return `<div class="quick judgeDemo">
 <header class="quickBar"><div class="quickLogo" dir="ltr">LŌ <i>|</i> <span lang="ar">لو</span></div>
 ${progress(step, steps)}
 <div class="quickTools">${track ? chat : ''}${btn('lang', t('العربية', 'English'), 'globe', 'quickLang')}${btn('leaveSpace', t('Exit demo', 'إنهاء التجربة'), 'prev', 'link')}</div></header>
 <main class="judgeMain"><section class="judgeStepCard" aria-labelledby="judgeTitle">
 <div class="judgeStepEyebrow">${icon('twin')}<span>${t('DEMO', 'تجربة')} · ${shock ? t('Stress test', 'اختبار الضغط') : steps[step]}</span>
 ${track ? `<b>${business ? t('Company', 'شركة') : t('Personal', 'شخصي')}</b>` : ''}</div>
 <h1 id="judgeTitle" tabindex="-1">${titles[step]}</h1><p class="judgeDescription">${descriptions[step]}</p>
 <div class="judgeStageContent">${content}</div>
 <div class="judgeActions">${actions}</div>
 ${step === 3 && !shock ? `<div class="judgeLinks">${btn('judgeReset', t('Switch paths', 'جرّب مسارًا آخر'), 'reset', 'link')}</div>` : ''}
 </section><p class="judgePrivacy">${icon('shield')}${t('Simulation only · Plan unchanged', 'محاكاة فقط · خطتك لم تتغير')}</p></main></div>`
}
