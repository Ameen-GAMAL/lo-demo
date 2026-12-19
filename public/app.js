import { saveAuthReturn, restoreAuthReturn, clearAuthReturn } from './authReturn.js'
import { loadProfiles, normalizeProfiles, persist, snapshot, restoreDraft } from './profiles.js'
import {
  cloudPanel,
  cloudState,
  deleteCloudProfile,
  initializeCloud,
  readCloudProfiles,
  sendSignInLink,
  setCloudMessage,
  signOutCloud,
  writeCloudProfiles,
} from './cloud.js'
import {
  interpret,
  guidedDraft,
  explainCompany,
  explainPersonal,
  unavailable,
  purchaseDraft,
} from './decisionAgent.js'
import { workspace } from './overview.js'
import {
  newCompany,
  companyAction,
  storeCompany,
  reviewQuestion,
  openAgentDraft,
} from './companyView.js'
import { example, quickPage } from './quick.js'
const newDemo = (replay) => ({ key: 'laptop', step: 0, replay })
const authCallbackPending =
  new URLSearchParams(location.search).has('code') ||
  new URLSearchParams(location.hash.slice(1)).has('access_token')
const authReturn = restoreAuthReturn(authCallbackPending)
import { setupPage } from './setup.js'
import { judgeDemoPage, judgeQuestion } from './judgeDemo.js'
import { setupDraft, buildTwin, personalIdeas } from './twinSetup.js'
let demo = ['#demo', '#tour'].includes(location.hash)
  ? { ...newDemo(false), tour: location.hash === '#tour' }
  : null
if (location.hash === '#judge')
  demo = { ...newDemo(true), tour: true, judge: true, track: null, company: 'hire' }
let setup =
  authReturn?.mode === 'setup'
    ? authReturn.setup
    : authReturn?.mode === 'twin'
      ? null
      : demo || ['#overview', '#chalet'].includes(location.hash)
        ? null
        : { step: 0, drafts: {} }
import { agreement, stressTable } from './trust.js'
import { phoneCase, purchase, preparePurchase, resolvePurchase } from './purchase.js'
import { forecast } from './replay.js'
import { observed } from './observations.js'
import {
  bankPanel,
  replayView,
  phoneDraft,
  phoneEditor,
  phoneValues,
  phoneHero,
  phoneTips,
} from './secondary.js'
import { presets } from './examples.js'
import { fromHistory, parseCSV, readCSV } from './history.js'
import { createPanel, importPanel, fileError, editor, hints, readEditor } from './assumptions.js'
import { collected, compareCompany, operating } from './company.js'
import { allowedFor, localRead, validateRead, changesFor, observe, verifyChoice } from './intent.js'
import { activity, errorText, examples, notePanel, post } from './review.js'
import {
  prepare,
  resolve,
  simulate,
  WINDOWS,
  dateAt,
  decimal,
  fils,
  indexOfDay,
  validDate,
  sensitive,
  DEMO_START,
  PERSONAL_START,
  setDateContext,
  getDateContext,
} from './core.js'
import {
  ar,
  language,
  t,
  esc,
  kd,
  cash,
  number,
  dayName,
  pretty,
  when,
  digits,
  btn,
  ico,
  icon,
  pressed,
} from './ui.js'
import { draft, suggestion, source, labels } from './copy.js'
import { draw, plotted } from './chart.js'
let profiles = loadProfiles()
let currentName = ''
let goalProfileTrack = null
if (setup && profiles.active) {
  setup.dashboard = true
  language(profiles.ar)
}
let returnHome = false
let home = location.hash !== '#chalet',
  plan = workspace()
const $ = (q) => document.querySelector(q),
  root = $('#app'),
  box = $('#drawer')
const predicted = forecast()
let actual = null,
  june = 17,
  bankStep = 0,
  bankAccountId = null,
  bankLoading = false,
  bankScenario = { delay: 7, expense: '150', day: 10 },
  bankError = '',
  stored = null
const phone = () => view === 'purchase'
let issue = '',
  lastModal = ''
let rows,
  staged,
  dialogRevision = 0,
  returnFocus
let profile,
  s,
  run,
  day = 4,
  modal = '',
  undo = [],
  revision = 0,
  mode = 'offline',
  notice = '',
  view = 'twin'
let authReturnPending = authCallbackPending
let configured = false,
  note,
  controller
let chat = {
  track: 'personal',
  messages: [],
  draft: '',
  busy: false,
  error: '',
  controller: null,
}
let chatRevision = 0
let cloudProfiles = null,
  cloudProfilesUser = null
function clearNote() {
  controller?.abort()
  note = { raw: '', rev: revision }
  controller = new AbortController()
}
function persistProfiles(next) {
  persist(next)
  if (cloudState().user) writeCloudProfiles(next).catch(() => {})
}
function persistGoalsForActiveProfile() {
  const track = goalProfileTrack
  if (track !== profiles.active) return
  if (!track || !profiles[track]) return
  const next = { ...profiles, [track]: { ...profiles[track], goals: plan.savedGoals() } }
  try {
    persist(next)
  } catch {
    setCloudMessage(
      '',
      t(
        'Goal saved in this session but not on this device.',
        'حُفظ الهدف في الجلسة فقط ولم يُحفظ على الجهاز.'
      )
    )
  }
  profiles = next
  if (cloudState().user) writeCloudProfiles(next).catch(() => {})
}
function start(id = 'mariam', data) {
  goalProfileTrack = null
  currentName = ''
  plan = workspace()
  returnHome = false
  actual = null
  june = 17
  bankStep = 0
  stored = null
  mode = 'offline'
  profile = id
  const startDate =
    data?.s?.start || (id === 'custom' || id === 'imported' ? PERSONAL_START : DEMO_START)
  rows = data?.rows ?? parseCSV(presets[id], startDate)
  s = data?.s ?? fromHistory(rows, id, startDate)
  s.start ||= startDate
  setDateContext(s.start)
  staged = null
  undo = []
  issue = ''
  day = 4
  view = 'twin'
  modal = ''
  notice = ''
  revision++
  clearNote()
  run = simulate(s)
}
function authReturnContext() {
  const savedGoals = plan.savedGoals()
  if (setup) return { mode: 'setup', setup, savedGoals, goalProfileTrack }
  if (s)
    return {
      mode: 'twin',
      profile,
      s,
      rows: ['custom', 'imported'].includes(profile) ? rows : undefined,
      currentName,
      home,
      view,
      day,
      notice,
      returnHome,
      undo,
      actual,
      june,
      bankStep,
      savedGoals,
      goalProfileTrack,
    }
  return { mode: 'setup', setup: { step: 0, drafts: {} }, savedGoals, goalProfileTrack }
}
async function requestCloudSignIn(email) {
  if (!saveAuthReturn(authReturnContext())) {
    setCloudMessage(
      '',
      t(
        'Could not temporarily save this setup on this device. The sign-in link was not sent.',
        'تعذّر حفظ الإعدادات مؤقتًا على هذا الجهاز، لذلك لم يُرسل رابط تسجيل الدخول.'
      )
    )
    return
  }
  try {
    await sendSignInLink(email)
  } catch {
    clearAuthReturn()
  }
}
const compactCash = (n) => (decimal(n).length >= 9 ? 'tiny' : decimal(n).length >= 6 ? 'smallMoney' : '')
const twinName = () =>
  currentName ||
  (profile === 'custom'
    ? t('My twin', 'توأمي')
    : profile === 'imported'
      ? t('My file', 'ملفي')
      : profile === 'mariam'
        ? t('Mariam', 'مريم')
        : t('Faisal', 'فيصل'))
const names = () =>
  phone()
    ? [
        t('Buy ', 'شراء ') + when(s.buy),
        run.alternative
          ? t('Wait until ', 'الانتظار إلى ') + when(run.shared.buy)
          : t('No later date', 'لا موعد لاحق'),
      ]
    : [t('I front the deposit', 'أدفع التأمين وحدي'), t('We share the deposit', 'نتقاسم التأمين')]
function change(updates, remember = true) {
  const next = { ...s, ...updates }
  setDateContext(next.start || getDateContext())
  const comparison = phone() ? purchase(next) : simulate(next)
  if (remember) undo.push(s)
  s = next
  run = comparison
  revision++
  notice = ''
  day = Math.min(s.days - 1, day)
}
const legend = (index, title) => `<span class="key ${index ? 'good' : 'bad'}"><i></i>${title}</span>`
function header() {
  const demo =
    profile === 'imported'
      ? t('Fictional CSV', 'ملف افتراضي')
      : profile === 'custom'
        ? t('Fictional data', 'بيانات افتراضية')
        : t('Demo twin', 'توأم تجريبي')
  const risk = !home && view === 'twin' && !run.front.feasible
  const status = configured
    ? mode === 'live'
      ? t('Live AI', 'ذكاء اصطناعي مباشر')
      : t('AI configured', 'الذكاء الاصطناعي مهيأ')
    : t('Offline rehearsal', 'تجربة بدون اتصال')
  return `<header>
  <div class="rail">
  <div class="logo"><span dir="ltr">LŌ</span><div><b dir="ltr">LŌ <i>|</i> <bdi lang="ar">لو</bdi></b><small>${t('Your money, in view', 'فلوسك قدّامك')}</small></div></div>
  <nav>
    <div class="navLabel">${t('Your space', 'مساحتك')}</div>
    ${btn('home', t('Overview', 'نظرة عامة'), 'house', '', pressed(home))}
    ${btn('flow', t('Cash flow', 'التدفق النقدي'), 'flow', 'secondaryNav')}
    ${btn('commitments', t('Commitments', 'الالتزامات'), 'card', 'secondaryNav')}
    ${btn('whatIf', t('What if?', 'ماذا لو؟') + (configured ? '<small class="badge">' + t('AI', 'ذكي') + '</small>' : ''), 'compass', 'secondaryNav')}
    <div class="navLabel explore">${t('Explore', 'استكشف')}</div>
    ${btn('backtest', t('Backtest', 'اختبار سابق'), 'time', '', pressed(view === 'backtest'))}
    ${home || view === 'backtest' ? '' : btn('twin', t('Shared booking', 'حجز جماعي'), 'users', 'secondaryNav', pressed(view === 'twin'))}
    ${home ? '' : btn('purchase', t('Phone purchase', 'شراء هاتف'), 'phone', 'phoneNav', pressed(phone()))}
    ${btn('bank', t('LŌ for Banks', 'للبنوك') + '<small class="badge">' + t('Preview', 'تصوّر') + '</small>', 'bank')}
  </nav>
  <div class="railFoot">
    ${btn('account', t('Cloud account', 'الحساب السحابي'), 'shield', 'secondaryNav')}
    ${home ? '' : btn('create', t('Create twin', 'إنشاء توأم'), 'plus', 'newTwin')}
    <div class="landmark" aria-hidden="true"></div>
  </div></div>
  <div class="top"><div class="wrap bar">
    <span class="eyebrow">${t('Your financial twin', 'توأمك المالي')}</span>
    <div class="tools">
    <span class="mode ${mode === 'live' ? 'live' : ''}">${status}</span>
    ${btn(
      'chat',
      t('Chat with LŌ', 'دردش مع لو'),
      'spark',
      'border chatLaunch',
      'aria-label="' +
        t('Chat with LŌ', 'دردش مع لو') +
        '" title="' +
        t('Chat with LŌ', 'دردش مع لو') +
        '"'
    )}
    ${btn('reset', '<span>' + t('Reset', 'إعادة ضبط') + '</span>', 'reset', 'resetBtn', 'aria-label="' + t('Reset', 'إعادة ضبط') + '"')}
    ${btn('lang', t('العربية', 'English') + icon('down'), 'globe', 'lang')}
    ${btn('profile', `<span class="avatar" aria-hidden="true">${esc([...twinName()][0])}</span><span class="profileName">${esc(twinName())} <small>${demo}</small></span>${risk ? '<span class="sr">' + t('Reserve at risk', 'الاحتياطي معرّض للخطر') + '</span>' : ''}${icon('down')}`, '', 'profile')}
    </div>
  </div></div></header>`
}
function hero() {
  if (phone()) return phoneHero(s, returnHome)
  return `<section class="hero chalet">
  <div class="intro">
  <h1>${t('Can I cover the chalet?', 'أقدر أغطي حجز الشاليه؟')}</h1>
  <div class="context"><span>${icon('wallet')}${t(`<b>${cash(s.opening)}</b> available`, `المتاح <b>${cash(s.opening)}</b>`)}</span>
  <span>${icon('house')}${t(`<b>${cash(run.organizer)}</b> rent share`, `حصتي من الإيجار <b>${cash(run.organizer)}</b>`)}</span>
  <span>${icon('users')}${t('6 people', '6 أشخاص')}</span></div>
  </div><div class="actions">
  ${btn('note', t('Test a change', 'جرّب تغيير'), 'spark', 'primary')}
  ${btn('assumptions', t('Assumptions', 'الافتراضات'), 'sliders', 'border')}
  ${undo.length ? btn('undo', t('Undo', 'تراجع'), 'undo', 'link') : ''}
  </div></section>`
}
const rangeLabels = () => [
  t('1 week', 'أسبوع'),
  t('1 month', 'شهر'),
  t('3 months', '3 أشهر'),
  t('1 year', 'سنة'),
]
function timeline() {
  const weekly = s.days === 7
  return `<section class="panel timeline">
  <div class="spread titleline"><div><h2>${t('Cash flow', 'التدفق النقدي')}</h2>
  <div class="dates">${new Intl.DateTimeFormat(ar ? 'ar-KW-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatRange(new Date(dateAt(0)), new Date(dateAt(s.days - 1)))}</div></div>
  <div class="switch windows">${WINDOWS.map((w, i) => btn('range-' + w, rangeLabels()[i], '', '', pressed(s.days === w))).join('')}</div>
  ${ico('expand', t('Expand chart', 'تكبير الرسم'), 'expand')}</div>
  <div class="legend">${names()
    .map((name, i) => legend(i, name))
    .join('')}
  <span class="key reserve"><i></i>${t('Reserve', 'الاحتياطي')} ${cash(s.reserve)}</span></div>
  <div class="graph" dir="ltr"></div>
  ${
    modal === 'expand'
      ? ''
      : btn(
          'selectedLedger',
          `<b>${when(day)}</b> <span class="bad">◆ ${cash(plotted(run.front.days[day]))}</span>
    <span class="good">● ${phone() && !run.alternative ? '—' : cash(plotted(run.shared.days[day]))}</span>` +
            icon('next'),
          '',
          'selection'
        )
  }
  ${s.days === 365 ? `<small class="amber">${t('Illustration only. Ordinary living costs are omitted.', 'للتوضيح فقط. المصاريف المعيشية اليومية مو محسوبة.')}</small>` : ''}
  <div class="endpoints">
  <div class="closeLabel">${icon('calendar')}<div>${weekly ? t('Sunday close', 'رصيد الأحد') : t('End balance', 'الرصيد النهائي')}
  <small>${t('If settled in full', 'إذا تمت التسوية بالكامل')}</small></div></div>
  <div class="closeValues"><button data-act="end"><span class="bad">◆</span> ${cash(run.front.close)}</button><span class="vs">/</span><button data-act="end"><span class="good">●</span> ${phone() && !run.alternative ? '—' : cash(run.shared.close)}</button></div>
  ${btn('summary', t('Compare paths', 'مقارنة المسارين') + icon('next'), '', 'link overview')}</div></section>`
}
// Both mini charts use a common vertical scale and mark the selected day.
function sparkline(i) {
  const series = [run.front.days.map(plotted), run.shared.days.map(plotted)]
  const min = Math.min(...series[0], ...series[1])
  const span = Math.max(1, Math.max(...series[0], ...series[1]) - min)
  const points = series[i].map((v, j, a) =>
    [5 + (j * 130) / (a.length - 1), 45 - ((v - min) * 38) / span].map((n) => n.toFixed(1))
  )
  const line = 'M' + points.join('L')
  const [x, y] = points[day]
  return `<svg class="sparkline" aria-hidden="true" viewBox="0 0 140 52">
    <defs><linearGradient id="wash${i}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}V51H5Z" fill="url(#wash${i})"/>
    <path d="${line}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="${x}" cy="${y}" r="4.1" fill="var(--card)" stroke="currentColor" stroke-width="2.4"/>
  </svg>`
}
function largeCash(amount) {
  return ar ? cash(amount) : `<bdi dir="ltr"><span>KD</span> ${number(amount)}</bdi>`
}
function amountCard(row, i) {
  if (phone() && i && !run.alternative)
    return `<div class="amount good">${legend(i, names()[1])}<strong>—</strong></div>`
  const amount = plotted(row)
  const suffix =
    amount < 0
      ? t(`${cash(-amount)} funding gap`, `عجز ${cash(-amount)}`)
      : amount < s.reserve
        ? t(
            `${cash(s.reserve - amount)} below reserve`,
            `أقل من الاحتياطي بـ ${cash(s.reserve - amount)}`
          )
        : amount === s.reserve
          ? t('At reserve', 'عند الاحتياطي')
          : t('Above reserve', 'فوق الاحتياطي')
  return `<button class="amount ${i ? 'good' : 'bad'}" data-act="ledger">${legend(i, names()[i])}${icon('diagonal')}<strong class="${compactCash(amount)}">${largeCash(amount)}</strong>${sparkline(i)}<small>${icon(amount < s.reserve ? 'alert' : 'tick')}${suffix}</small>${row.close !== amount ? `<small>${t('Close', 'الإغلاق')} ${cash(row.close)}</small>` : row.low !== amount ? `<small>${row.low < 0 ? t('Earlier gap', 'عجز سابق') + ' ' + cash(-row.low) : t('Low', 'الأدنى') + ' ' + cash(row.low)}</small>` : ''}</button>`
}
function daybar(i, n, date = dateAt(i)) {
  return `<div class="spread daybar">${ico('prev', t('Previous day', 'اليوم السابق'), 'prev', i === 0 ? 'hidden' : '')}<h2>${dayName(i)}<span>${t(', ', '، ')}${pretty(date)}</span></h2>${ico('next', t('Next day', 'اليوم التالي'), 'next', i === n - 1 ? 'hidden' : '')}</div>`
}
function eventSummary(d, e) {
  const events = [...new Map([...d.events, ...e.events].map((ev) => [ev.id, ev])).values()].sort(
    (a, b) => a.order - b.order
  )
  if (!events.length) return t('No scheduled activity', 'ما في حركة مجدولة')
  return events
    .map((v) => (labels()[v.key] || esc(v.label)) + (v.value ? ' ' + cash(Math.abs(v.value)) : ''))
    .join(' · ')
}
function selected() {
  const d = run.front.days[day],
    e = run.shared.days[day]
  return `<section class="chosen dayInfo"><div class="daySummary">${daybar(day, s.days)}
  <div class="spread detail"><span>${eventSummary(d, e)}</span>${btn('ledger', t('Show math', 'عرض الحسابات') + icon('next'), '', 'link')}</div>
  </div><div class="amounts">${amountCard(d, 0)}${amountCard(e, 1)}</div></section>`
}
function planner() {
  return `<section class="panel planner">${
    phone()
      ? phoneTips(s, run)
      : `<div class="stress"><h3>${icon('sliders')}${t('Reality check', 'اختبار الواقع')}</h3>
  <div class="spread"><span id="lateLabel">${icon('users')}${t('Late friends', 'أصدقاء متأخرون')} <small>· ${dayName(s.lateDay, true)}</small></span>
  <div class="switch" role="group" aria-labelledby="lateLabel">${[0, 1, 2, ...(s.late > 2 ? [s.late] : [])].map((i) => btn('late-' + i, digits(i), '', '', pressed(i === s.late))).join('')}</div></div>
  <button class="bookbtn spread" data-act="books" role="switch" aria-checked="${s.books}"><span>${icon('book')}${t('Books on Thursday', 'كتب يوم الخميس')} <small>· ${cash(25000)}</small></span><span class="toggle"></span></button></div>`
  }
  ${phone() ? '' : recommendation()}</section>`
}
function recommendation() {
  const failed = !run.shared.feasible
  const title = !run.plan
    ? t('Revisit the plan', 'راجع الخطة')
    : run.front.feasible
      ? t('Reserve protected', 'الاحتياطي محمي')
      : t('Protect your reserve', 'حافظ على احتياطيك')
  return `<section class="advice${failed ? ' warn' : ''}">
  <div class="tip"><span class="seal">${icon(failed ? 'alert' : 'protect')}</span>
  <div><h3>${title}</h3><p>${failed ? `<b>${t(`${cash(run.shared.missing)} below reserve at cap.`, `عند الحد الأعلى ينقص الاحتياطي ${cash(run.shared.missing)}.`)}</b> ` : ''}${suggestion(s, run)}</p></div></div>
  ${btn('draft', t('Review the draft', 'راجع نص الطلب') + icon('arrow'), 'message', 'primary')}</section>`
}
function purchaseActivity(r, live) {
  return [
    live ? t('Live AI', 'ذكاء اصطناعي مباشر') : t('Offline rules', 'قواعد محلية'),
    t('Price reviewed', 'تمت مراجعة السعر'),
    r.front.feasible ? t('Goal met', 'تحقق الهدف') : t('Below reserve', 'أقل من الاحتياطي'),
    r.alternative
      ? t('Later date tested', 'اختبرنا موعد لاحق')
      : t('No later date tested', 'ما اختبرنا موعد لاحق'),
  ].join(t(' → ', ' ← '))
}
function bottom() {
  const log = notice
    ? `<div class="record"><details><summary>${phone() ? purchaseActivity(run, notice.live) : activity(run, notice.live)}</summary><blockquote dir="auto">${esc(notice.quote)}</blockquote></details></div>`
    : ''
  return `${log}<div class="footer">
  ${phone() ? btn('chalet', returnHome ? t('Back to overview', 'العودة للنظرة العامة') : t('Back to chalet', 'العودة للشاليه'), 'prev', 'link') : ''}
  ${phone() && undo.length ? btn('undo', t('Undo last change', 'تراجع عن التغيير الأخير'), 'undo', 'link') : ''}
  <span>${t('Fictional money · No bank connected', 'أموال افتراضية · ما في اتصال بأي بنك')}</span></div>`
}
function summary() {
  return `<div class="pair">${[run.front, ...(phone() && !run.alternative ? [] : [run.shared])]
    .map(
      (r, i) => `<article>${legend(i, names()[i])}
 ${[
   [t('Lowest available cash', 'أقل رصيد متاح'), cash(r.low) + ' · ' + when(r.lowest.day)],
   [
     t('First breach', 'أول مخالفة'),
     r.breach
       ? btn(
           'event-' + r.breach.day,
           when(r.breach.day) + ' · ' + (labels()[r.breach.key] || esc(r.breach.label)),
           '',
           'link breach'
         )
       : '—',
   ],
   [t('Funding gap', 'العجز'), cash(r.gap)],
   [t('Reserve gap', 'نقص الاحتياطي'), cash(r.missing)],
   [t('Conditional net', 'الصافي المشروط'), cash(r.close)],
 ]
   .map(([k, v]) => `<p>${k}<br><b>${v}</b></p>`)
   .join('')}</article>`
    )
    .join('')}</div>`
}
function formula() {
  if (phone())
    return `<small>${t('Test the day after the expected income. No chalet costs included.', 'نجرّب اليوم التالي للدخل المتوقع بدون مصاريف الشاليه.')}</small>`
  const { cap, share, organizer, shared, proposal } = run
  const early = 5 - s.late
  return `<article class="info breakdown">
 <h3>${t('Where the numbers come from', 'طريقة الحساب')}</h3>
 <p>${t('Rent', 'الإيجار')} · ${cash(s.rent)} = ${cash(s.advance)} + ${cash(s.rent - s.advance)}</p>
 <p>${t('Friends + organizer', 'الأصدقاء + المنظّم')} · ${digits(5)} × ${cash(share)} + ${cash(organizer)}</p>
 <p>${t('Funding gap = amount below zero. Reserve gap = amount below the chosen reserve.', 'العجز هو المبلغ تحت الصفر. نقص الاحتياطي هو الفرق عن الحد اللي اخترته.')}</p>
 <p>${t('Cap per friend', 'الحد لكل شخص')} · ${cash(s.deposit)} ÷ ${digits(6)} ${s.deposit % 6 ? '≈' : '='} ${cash(cap)} ${t('(rounded down)', '(تقريب للأسفل)')}</p>
 <p>${t('Wednesday extra', 'مساهمة الأربعاء')} · ${digits(early)} × ${cash(shared.extra)} = ${cash(early * shared.extra)}</p>
 <p>${t('The line shows the close, except when cash dips below the starting balance and recovers that day. Then it shows the low.', 'الخط يبيّن الإغلاق، إلا إذا نزل الرصيد عن بداية اليوم وارتفع بنفس اليوم فيبيّن أدنى رصيد.')}</p>
 <p>${t('Negative cash is an unfunded obligation. No overdraft. Only the full Sunday refund is modeled.', 'الرصيد السالب التزام غير ممول. ما في سحب على المكشوف. نفترض استرجاع التأمين كامل الأحد فقط.')}</p>
 ${!shared.feasible && !proposal ? `<p class="amber">${shared.breach.day < 2 ? t('The first breach happens before Wednesday. Later receipts cannot undo it.', 'أول نقص قبل الأربعاء. ما يقدر الدفع المتأخر يعالج النقص السابق.') : t('This schedule cannot maintain the reserve.', 'هالجدول ما يحافظ على الاحتياطي.')}</p>` : ''}
 ${proposal ? `<p class="mint">${t('If agreed', 'إذا وافقوا')} · ${digits(5 - proposal.late)} × ${cash(proposal.extra)} · ${t('Low', 'الأدنى')} ${cash(proposal.low)}</p>` : ''}
 </article>`
}
function ledger(i) {
  const a = run.front.days[i],
    b = run.shared.days[i]
  const events = [...new Map([...a.events, ...b.events].map((e) => [e.id, e])).values()].sort(
    (x, y) => x.order - y.order
  )
  let x = a.start,
    y = b.start
  const noWait = phone() && !run.alternative
  const second = (value) => (noWait ? '—' : cash(value))
  return `${daybar(i, s.days)}<label class="datepick">${t('Inspect date', 'اختر تاريخ')}<input type="date" id="inspect" dir="ltr" min="${dateAt(0)}" max="${dateAt(s.days - 1)}" value="${dateAt(i)}"></label><div class="ledger"><div><span>${t('Event · KD', 'الحركة · د.ك')}</span><strong class="bad">${phone() ? t('Buy', 'شراء') : t('Alone', 'وحدي')}</strong><strong class="good">${phone() ? t('Wait', 'انتظار') : t('Shared', 'معاً')}</strong></div>
 <div><span>${t('Start', 'البداية')}</span>${cash(x)}${second(y)}</div>${events
   .map((e, j) => {
     const u = a.events.find((v) => v.id === e.id),
       v = b.events.find((v) => v.id === e.id)
     x += u?.value || 0
     y += v?.value || 0
     return `<div><span>${digits(j + 1)}. ${labels()[e.key] || esc(e.label)}${e.people ? ' · ' + digits(e.people) + ' × ' + cash(Math.abs(e.value) / e.people) : ''}<small>${source(e.source)}${e.original ? ' · ' + pretty(e.original) : ''}${e.rows ? ' · ' + t('Rows ', 'صفوف ') + digits(e.rows.join(', ')) : ''}</small></span>${[
       [u, x],
       [v, y],
     ]
       .map(([item, balance], column) =>
         noWait && column
           ? '<span>—</span>'
           : `<span><bdi dir="ltr">${item ? (item.value > 0 ? '+' : '') + number(item.value) : '—'}</bdi><small>${cash(balance)}</small></span>`
       )
       .join('')}</div>`
   })
   .join('')}
 <div><span>${t('Daily low', 'أقل رصيد يومي')}</span>${cash(a.low)}${second(b.low)}</div>
 <div><span>${t('Close', 'الإغلاق')}</span>${cash(a.close)}${second(b.close)}</div></div>`
}
function draftPanel() {
  return `${!home && run.proposal ? `<p class="amber">${t('Requires agreement to pay earlier.', 'يحتاج موافقة على الدفع المبكر.')}</p>` : ''}<p>${t('Private draft. Nothing is sent.', 'مسودة خاصة. ما راح نرسل شي.')}</p><textarea id="draft" aria-labelledby="dialogtitle" readonly rows="7">${esc(home ? plan.summary() : phone() ? phoneDraft(s, run) : draft(s, run))}</textarea><p role="status" id="copyStatus"></p>${btn('copy', t('Copy draft', 'نسخ المسودة'), 'copy', 'primary')}`
}
function activeChatTrack() {
  return setup?.business || (setup?.dashboard && profiles.active === 'company') ? 'company' : 'personal'
}
function chatContext() {
  if (chat.track === 'company') {
    const business = setup?.business
    const x = business?.x || (setup?.dashboard ? profiles.company?.base : null)
    if (!x) return null
    const scenario = ['hire', 'software', 'branch', 'custom'].includes(business?.kind)
      ? business.kind
      : 'none'
    const horizon = business?.months === 12 ? 12 : 6
    let result = null
    if (scenario !== 'none') {
      try {
        result = compareCompany(x, scenario, horizon, business.shock || 'normal').now
      } catch {
        return null
      }
    }
    return {
      stage: scenario === 'none' ? 'setup' : 'scenario',
      horizon,
      opening: decimal(x.opening),
      reserve: decimal(x.reserve),
      monthlyIncome: decimal(collected(x)),
      monthlyCosts: decimal(operating(x)),
      closing: result ? decimal(result.close) : null,
      lowest: result ? decimal(result.low) : null,
      reserveProtected: result ? result.feasible : null,
      changeCount: scenario === 'none' ? 0 : 1,
      scenario,
    }
  }
  if (!s) return null
  const active = home && !setup ? plan.context() : null
  const income = s.rules.filter((rule) => rule.value > 0).reduce((sum, rule) => sum + rule.value, 0)
  const costs = s.rules.filter((rule) => rule.value < 0).reduce((sum, rule) => sum - rule.value, 0)
  return {
    stage: active ? 'active' : 'setup',
    horizon: active?.horizon || s.days,
    opening: decimal(s.opening),
    reserve: decimal(s.reserve),
    monthlyIncome: decimal(income),
    monthlyCosts: decimal(costs),
    closing: decimal(active?.closing ?? run.front.close),
    lowest: decimal(active?.lowest ?? run.front.low),
    reserveProtected: active?.reserveProtected ?? run.front.feasible,
    changeCount: active?.changeCount || 0,
    scenario: 'none',
  }
}
function canTestChatIdea() {
  return (
    (!!s && !setup) ||
    !!setup?.business ||
    (!!setup && !setup.business && setup.step >= 2 && !!s)
  )
}
function chatPanel() {
  const context = chatContext()
  const starters =
    chat.track === 'company'
      ? [
          t('What pressure points should I review?', 'شنو أهم نقاط الضغط اللي أراجعها؟'),
          t('How could I stage a hiring decision?', 'شلون أقدر أوزّع قرار التوظيف؟'),
          t('What should I test before expanding?', 'شنو أختبر قبل التوسع؟'),
        ]
      : [
          t('How can I protect my reserve?', 'شلون أحافظ على احتياطيي؟'),
          t('What should I check before a purchase?', 'شنو أراجع قبل الشراء؟'),
          t('What changes could I test?', 'شنو التغييرات اللي أقدر أختبرها؟'),
        ]
  const messages = chat.messages
    .map(
      (message, messageIndex) => `<article class="chatMessage ${message.role}" dir="auto">
        <p>${esc(message.content)}</p>
        ${
          message.role === 'assistant' && message.suggestions?.length
            ? `<div class="chatSuggestions">${message.suggestions
                .map(
                  (suggestion, suggestionIndex) =>
                    `<div class="chatSuggestion"><span dir="auto">${esc(suggestion)}</span>${
                      canTestChatIdea()
                        ? btn(
                            `chatTest-${messageIndex}-${suggestionIndex}`,
                            t('Test idea', 'اختبر الفكرة'),
                            'spark',
                            'link'
                          )
                        : ''
                    }</div>`
                )
                .join('')}</div>`
            : ''
        }
      </article>`
    )
    .join('')
  return `<section class="loChat">
    <div class="chatTopline">
      <span class="chatContext">${icon(context ? 'protect' : 'spark')}${context ? t('Current plan linked', 'الخطة الحالية مرتبطة') : t('Start a conversation', 'ابدأ المحادثة')}</span>
      ${btn('chatClear', t('New chat', 'محادثة جديدة'), 'reset', 'link', chat.busy ? 'disabled' : '')}
    </div>
    <p class="chatPrivacy">${t('Your chat and a small fictional plan summary go to free AI models. CSV files and bank accounts are not sent. This chat stays in this browser session; nothing changes until you review and apply a local simulation.', 'تُرسل المحادثة وملخص افتراضي مختصر إلى نماذج ذكاء اصطناعي مجانية. لا نرسل ملفات CSV أو حسابات بنكية. تبقى المحادثة في جلسة المتصفح، ولا يتغير شيء حتى تراجع نتيجة المحاكاة المحلية وتوافق عليها.')}</p>
    ${
      chat.messages.length
        ? `<div class="chatLog" role="log" aria-live="polite" aria-relevant="additions text">${messages}</div>`
        : `<div class="chatWelcome">
          <strong>${t('Talk through a decision before testing it.', 'ناقش قرارك قبل ما تختبره.')}</strong>
          <p>${context ? t('I can use the current fictional plan to compare options. Choose a prompt or ask your own question.', 'أقدر أستخدم الخطة الافتراضية الحالية لمقارنة الخيارات. اختر سؤالًا أو اكتب سؤالك.') : t('Tell me whether you want to explore a personal or company decision. I can help you shape it into a local test.', 'قل لي إذا تبي تناقش قرارًا شخصيًا أو قرار شركة. أساعدك تحوله إلى تجربة محلية.')}</p>
          <div class="chatStarters">${starters.map((starter, i) => btn(`chatStarter-${i}`, starter, 'spark', 'chip')).join('')}</div>
        </div>`
    }
    ${chat.busy ? `<p class="chatStatus" role="status">${t('Thinking…', 'جاري التفكير…')} ${btn('chatCancel', t('Cancel', 'إلغاء'), '', 'link')}</p>` : ''}
    ${chat.error ? `<p class="amber chatError" role="alert">${esc(chat.error)}</p>` : ''}
    ${
      configured
        ? `<form id="loChatForm" class="chatComposer">
          <label class="sr" for="chatInput">${t('Message LŌ', 'اكتب رسالة إلى لو')}</label>
          <textarea id="chatInput" dir="auto" rows="2" maxlength="450" required placeholder="${t('Ask about your plan or an idea…', 'اسأل عن خطتك أو فكرة في بالك…')}">${esc(chat.draft)}</textarea>
          <button type="submit" class="primary" ${chat.busy ? 'disabled' : ''}>${t('Send', 'إرسال')}${icon('next')}</button>
        </form>`
        : `<p class="chatUnavailable" role="status">${t('AI chat is offline right now. Your local simulator still works without AI.', 'المحادثة الذكية غير متاحة الآن. تقدر تستخدم المحاكي المحلي بدون ذكاء اصطناعي.')}</p>`
    }
  </section>`
}
async function sendChat(raw) {
  const text = raw.trim()
  if (!text || chat.busy || !configured) return
  if (text.length > 450 || sensitive(text)) {
    chat.error = errorText('private')
    render()
    return
  }
  const session = chat
  session.draft = text
  session.error = ''
  session.busy = true
  const userMessage = { role: 'user', content: text }
  session.messages.push(userMessage)
  let history = session.messages.slice(-8)
  if (history[0]?.role === 'assistant') history = history.slice(1)
  const controller = new AbortController()
  session.controller = controller
  render()
  try {
    const answer = await post(
      'agent-chat',
      {
        revision: ++chatRevision,
        language: ar ? 'ar' : 'en',
        track: session.track,
        context: chatContext(),
        history,
      },
      controller.signal
    )
    if (chat !== session || controller.signal.aborted) return
    session.messages.push({
      role: 'assistant',
      content: answer.reply,
      suggestions: answer.suggestions,
    })
    session.draft = ''
  } catch (err) {
    if (chat !== session) return
    session.messages.pop()
    session.draft = text
    if (!controller.signal.aborted) session.error = errorText(err.message)
  } finally {
    if (chat === session) {
      session.busy = false
      session.controller = null
      render()
      box.querySelector('#chatInput')?.focus({ preventScroll: true })
    }
  }
}
const panels = () => ({
  chat: [t('Chat with LŌ', 'دردش مع لو'), chatPanel],
  audit: [t('Show the math', 'تفاصيل الحساب'), plan.audit],
  challenge: [t('Reality check', 'اختبار الواقع'), () => plan.challenge(s)],
  decision: [plan.title(), plan.form],
  phoneEdit: [t('Purchase assumptions', 'افتراضات الشراء'), () => phoneEditor(s)],
  bank: [
    t('LŌ for Banks', 'لو للبنوك'),
    () =>
      bankPanel({
        step: bankStep,
        accountId: bankAccountId,
        loading: bankLoading,
        scenario: bankScenario,
        error: bankError,
      }),
  ],
  account: [t('Cloud account', 'الحساب السحابي'), () => cloudPanel(cloudProfiles)],
  create: [t('Create a twin', 'إنشاء توأم'), createPanel],
  import: [t('Import a fictional statement', 'استيراد كشف افتراضي'), importPanel],
  upload: [
    t('Review your twin', 'راجع توأمك'),
    () => editor(staged.s, staged.rows, configured, true, home),
  ],
  assumptions: [t('Assumptions', 'الافتراضات'), () => editor(s, rows, configured, false, home)],
  note: [
    note.read
      ? home
        ? t('Your decision preview', 'نتيجة تجربة القرار')
        : t('Review the assumption', 'راجع الافتراض')
      : t('Test a change', 'جرّب تغيير'),
    () => notePanel(note, s, configured, phone(), home ? plan : null),
  ],
  draft: [
    home
      ? t('Private plan', 'خطة خاصة')
      : phone()
        ? t('Purchase plan', 'خطة الشراء')
        : t('Review the draft', 'راجع نص الطلب'),
    draftPanel,
  ],
  ledger: [
    t('Show the math', 'تفاصيل الحساب'),
    () =>
      ledger(day) +
      formula() +
      btn(
        phone() ? 'phoneEdit' : 'assumptions',
        t('Edit assumptions', 'تعديل الافتراضات'),
        'sliders',
        'border'
      ),
  ],
  summary: [
    t('Compare paths', 'مقارنة المسارين'),
    () => summary() + (phone() ? '' : agreement(s, run) + stressTable(s)) + ledger(day) + formula(),
  ],
  expand: [t('Cash flow', 'التدفق النقدي'), () => timeline() + ledger(day)],
  profile: [
    t('My twin', 'توأمي'),
    () =>
      btn(
        'leaveSpace',
        profiles.active ? t('My home', 'الرئيسية') : t('Choose another demo', 'اختر تجربة أخرى'),
        'house',
        'option'
      ) +
      ['mariam', 'faisal']
        .map((id) =>
          btn(
            id,
            id === 'mariam'
              ? t('Mariam · Student', 'مريم · طالبة')
              : t('Faisal · Employee', 'فيصل · موظف'),
            'twin',
            'option'
          )
        )
        .join('') +
      btn('create', t('Create twin', 'إنشاء توأم'), 'plus', 'border'),
  ],
})
let lastChart = null
function paintChart() {
  if (demo || setup) return
  if (home) return plan.paint(root.querySelector('.graph'), render)
  const key = view === 'backtest' ? actual : run
  const animate = key !== lastChart
  lastChart = key
  for (const el of document.querySelectorAll('.graph')) {
    if (view === 'backtest') {
      el.selectDay = (i) => {
        june = i
        render(true)
      }
      draw(el, { animate, a: predicted, b: actual, day: june, reserve: 30000, replay: true })
      continue
    }
    el.selectDay = (i) => {
      day = i
      render(true)
    }
    draw(el, {
      animate,
      a: run.front,
      b: phone() && !run.alternative ? null : run.shared,
      day,
      reserve: s.reserve,
      wide: !!el.closest('dialog'),
    })
  }
}
// On small screens keep both settlement figures beside the selected day's amounts.
const compactNav = matchMedia('(max-width: 960px)')
const narrow = matchMedia('(max-width: 740px)')
function positionComparison() {
  const row = root.querySelector('.mainrow:not(.replay)')
  if (!row) return
  const phoneButton = root.querySelector('.phoneNav')
  const newButton = root.querySelector('.newTwin')
  if (compactNav.matches) {
    root.querySelector('.footer').prepend(phoneButton, newButton)
  } else if (!phoneButton.closest('nav')) {
    root.querySelector('nav [data-act=bank]').before(phoneButton)
    root.querySelector('.railFoot').prepend(newButton)
  }
  const timeline = row.querySelector('.timeline')
  const end = row.querySelector('.endpoints')
  const compare = row.querySelector('.overview')
  if (compactNav.matches) row.append(timeline)
  else row.querySelector('.dayInfo').after(timeline)
  if (narrow.matches) {
    timeline.append(compare)
    row.querySelector('.dayInfo').append(end)
  } else if (!timeline.contains(end)) {
    timeline.append(end)
    end.append(compare)
  }
}
for (const breakpoint of [compactNav, narrow]) {
  breakpoint.addEventListener('change', () => {
    positionComparison()
    paintChart()
  })
}
function render(graphFocus = false) {
  setDateContext(
    demo ? DEMO_START : staged?.s?.start || s?.start || (setup ? PERSONAL_START : DEMO_START)
  )
  const active = document.activeElement?.dataset.act
  root.classList.toggle('showDemo', !!(demo || setup))
  if (demo?.judge) {
    root.innerHTML = judgeDemoPage(demo)
    $('#status').textContent = ''
    if (active) root.querySelector(`[data-act="${active}"]`)?.focus({ preventScroll: true })
    return
  }
  if (demo) {
    root.innerHTML = quickPage(demo)
    $('#status').textContent = ''
    if (active) root.querySelector(`[data-act="${active}"]`)?.focus({ preventScroll: true })
    return
  }
  root.innerHTML = setup
    ? setupPage(setup, s, configured, profiles, plan, cloudState())
    : header() +
      '<main class="wrap">' +
      (home
        ? plan.page(s, esc(twinName()), !!profiles.active) + '</main>'
        : view === 'backtest'
          ? replayView(predicted, actual, june) + '</main>'
          : hero() +
            `${issue ? `<div class="notice amber" role="alert">${errorText(issue)}</div>` : ''}<div class="mainrow">${selected()}${timeline()}${planner()}</div>${bottom()}</main>`)
  if (modal) {
    const [title, body] = panels()[modal]
    box.className = modal === 'expand' ? 'wide' : ''
    box.innerHTML = `<div class="dialogbar"><h2 id="dialogtitle">${title}</h2>${ico('close', t('Close', 'إغلاق'), 'close')}</div><div class="body">${body()}</div>`
    if (modal === 'chat') {
      const log = box.querySelector('.chatLog')
      if (log) log.scrollTop = log.scrollHeight
    }
    if (lastModal !== modal) box.scrollTop = 0
    if (!box.open) {
      returnFocus = active
      box.showModal()
    } else if (lastModal !== modal) box.querySelector('[data-act=close]').focus({ preventScroll: true })
    if ($('#terms')) hints($('#terms'))
  } else if (box.open) {
    box.close()
    box.replaceChildren()
    staged = null
    root.querySelector('[data-act="' + returnFocus + '"]')?.focus({ preventScroll: true })
  }
  lastModal = modal
  if (setup) {
    $('#status').textContent = ''
    if (!modal && active) root.querySelector(`[data-act="${active}"]`)?.focus({ preventScroll: true })
    return
  }
  positionComparison()
  paintChart()
  if (graphFocus) (modal ? box : root).querySelector('.graph')?.focus({ preventScroll: true })
  else if (active)
    (modal ? box : root).querySelector(`[data-act="${active}"]`)?.focus({ preventScroll: true })
  $('#status').textContent = home
    ? $('.planDate').innerText
    : view === 'backtest'
      ? pretty(predicted.days[june].date) +
        ' ' +
        kd(predicted.days[june].close) +
        (actual ? ' / ' + kd(actual.days[june].close) : '')
      : when(day) +
        ' · ' +
        Array.from(root.querySelectorAll('.amount'))
          .map((el) => el.innerText)
          .join(' · ')
}
function guidedQuestion(kind, field) {
  if (field === 'target')
    return t('What total amount are you aiming to save?', 'كم المبلغ الإجمالي الذي تريد ادخاره؟')
  if (field === 'amount') return t('What price should I use in KD?', 'ما السعر الذي أستخدمه بالدينار؟')
  return kind === 'goal'
    ? t(
        'By what exact date would you like to reach the goal?',
        'ما التاريخ المحدد الذي تريد بلوغ الهدف فيه؟'
      )
    : t('On what date do you plan to pay?', 'ما التاريخ الذي تخطط للدفع فيه؟')
}
function presentGuidance(guided) {
  note.busy = false
  const required = guided.kind === 'goal' ? ['target', 'date'] : ['amount', 'date']
  guided.missing = required.filter((field) => !guided.fields[field])
  guided.focus = guided.missing[0] || 'confirm'
  guided.value = ''
  guided.error = ''
  if (guided.focus !== 'confirm') {
    guided.question = guidedQuestion(guided.kind, guided.focus)
    note.guided = guided
    note.goalPlan = null
    note.live = false
    note.error = ''
    render()
    $('#guidedValue')?.focus({ preventScroll: true })
    return
  }
  note.guided = null
  note.error = ''
  note.live = false
  if (guided.kind === 'goal') {
    const goalPlan = plan.previewGoal(s, fils(guided.fields.target), guided.fields.date)
    note.read = {
      intent: 'goal',
      amount: guided.fields.target,
      date: guided.fields.date,
      quote: note.raw,
    }
    note.goalPlan = goalPlan
  } else {
    const read = {
      intent: 'expense',
      amount: guided.fields.amount,
      date: guided.fields.date,
      quote: note.raw,
    }
    note.read = read
    note.updates = plan.previewNote(s, read)
  }
  render()
  box.querySelector(guided.kind === 'goal' ? '.goalForecast' : '.decisionImpact')?.focus({
    preventScroll: true,
  })
}
function continueGuidance() {
  const guided = note.guided
  if (!guided || note.busy) return
  const value = $('#guidedValue')?.value.trim() || ''
  try {
    if (['target', 'amount'].includes(guided.focus)) {
      const amount = fils(value)
      if (!amount) throw Error('amount')
      guided.fields[guided.focus] = decimal(amount)
    } else {
      const index = indexOfDay(value, s?.start || getDateContext())
      if (!validDate(value) || index < 0 || index >= 365) throw Error('date')
      guided.fields.date = value
    }
    presentGuidance(guided)
  } catch (err) {
    note.guided = guided
    note.goalPlan = null
    note.read = null
    note.updates = null
    guided.value = value
    guided.error = errorText(err.message)
    render()
    $('#guidedValue')?.focus({ preventScroll: true })
  }
}
async function review(id) {
  const n = note
  if (n.busy || n.rev !== revision) return
  const signal = controller.signal
  n.busy = true
  n.error = ''
  const live = configured && (id === 'read' || (id === 'apply' && n.live))
  try {
    if (id.startsWith('read')) {
      n.raw = $('#note').value
      const days = home ? 365 : s.days
      const start = s.start || getDateContext()
      let read = localRead(n.raw, days, start)
      if (home && read.intent === 'friends') read = { reason: 'booking' }
      if (
        phone() &&
        !read.reason &&
        (read.intent !== 'expense' || !/\bphone\b|تلفون|هاتف|موبايل/i.test(n.raw))
      )
        read = { reason: 'unsupported' }
      if (home && !['currency', 'private', 'receipt'].includes(read.reason)) {
        const guided = guidedDraft(n.raw, days, start)
        if (guided && (guided.kind === 'goal' || read.reason)) {
          presentGuidance(guided)
          return
        }
      }
      if (!read.reason && live) {
        render()
        const data = await post(
          'read',
          {
            note: n.raw,
            language: ar ? 'ar' : 'en',
            days,
            mode: home ? 'plan' : phone() ? 'purchase' : 'chalet',
            revision,
          },
          signal
        )
        if (n !== note || n.rev !== revision) return
        read = validateRead(data.read, n.raw, days, start)
        mode = 'live'
      }
      if (read.reason) n.error = read.reason
      else {
        const updates = home
          ? plan.previewNote(s, read)
          : phone()
            ? { price: fils(read.amount), buy: indexOfDay(read.date, start) }
            : changesFor(s, read)
        if (!home && phone()) preparePurchase({ ...s, ...updates })
        else if (!home) prepare({ ...s, ...updates })
        Object.assign(n, { read, updates, live })
      }
    } else {
      if (home) {
        const isPurchase = n.read.intent === 'expense'
        const obs = {
          revision,
          met: n.updates.calculated.after.feasible,
          cap: false,
          early: 0,
          blocked: !isPurchase,
          purchase: isPurchase,
          goal: 'reserve',
        }
        obs.allowed = allowedFor(obs)
        let op = obs.allowed[0]
        if (live) {
          render()
          const data = await post('next', obs, signal)
          if (n !== note || n.rev !== revision) return
          op = verifyChoice(data, obs)
        }
        plan.applyNote(n.updates, live, op)
        setup = null
      } else {
        const next = { ...s, ...n.updates },
          p = phone() ? preparePurchase(next) : prepare(next)
        const obs = phone()
          ? {
              revision,
              met: p.front.feasible,
              cap: false,
              early: 0,
              blocked: false,
              purchase: true,
              goal: 'reserve',
              allowed: p.allowed,
            }
          : observe(p, revision)
        let op = p.allowed[0]
        if (live) {
          render()
          const data = await post('next', obs, signal)
          if (n !== note || n.rev !== revision) return
          op = verifyChoice(data, obs)
        }
        const result = phone() ? resolvePurchase(p, op) : resolve(p, op)
        undo.push(s)
        s = next
        run = result
        day = phone()
          ? result.front.lowest.day
          : n.read.intent === 'friends'
            ? 4
            : indexOfDay(n.read.date, s.start || getDateContext())
        revision++
        notice = { live, quote: n.read.quote }
      }
      if (home) revision++
      modal = ''
      clearNote()
    }
  } catch (err) {
    if (n !== note || n.rev !== revision) return
    n.error =
      live && !['date', 'amount', 'duplicate', 'private'].includes(err.message)
        ? 'provider'
        : err.message
    if (n.error === 'provider') mode = 'offline'
  }
  n.busy = false
  render()
  if (modal === 'note') {
    box.scrollTop = 0
    if (n.error) box.querySelector('.amber')?.scrollIntoView({ block: 'nearest' })
    else if (n.read) box.querySelector('[data-act="apply"]')?.focus({ preventScroll: true })
  } else if (home && !modal) window.scrollTo(0, 0)
  else if (!modal && matchMedia('(max-width: 720px)').matches) {
    $('.chosen .daybar').scrollIntoView({ block: 'start' })
  }
}
function changeView(target) {
  if (view === target) {
    window.scrollTo(0, 0)
    return
  }
  if (view === 'twin') stored = { s, run, day, undo, notice }
  if (target === 'purchase') {
    s = phoneCase()
    run = purchase(s)
    undo = []
    day = 2
    notice = ''
  }
  if (target === 'twin' && stored) {
    ;({ s, run, day, undo, notice } = stored)
    stored = null
  }
  if (target === 'backtest') {
    actual = null
    june = 17
  }
  view = target
  revision++
  clearNote()
  window.scrollTo(0, 0)
}
let judgeRequest, pausedJudge
async function askJudge(session) {
  const request = judgeRequest = new AbortController()
  const timer = setTimeout(() => request.abort(), 4000)
  session.pending = true
  session.questionArabic = ar
  session.reply = ''
  try {
    await Promise.race([modeReady, new Promise(resolve =>
      request.signal.addEventListener('abort', resolve, { once: true }))])
    if (!configured || request.signal.aborted) return
    const answer = await post('agent-chat', {
      guided: true, track: session.track, language: ar ? 'ar' : 'en', revision: ++chatRevision,
    }, request.signal)
    if (!request.signal.aborted && typeof answer.reply === 'string' && /^[^?؟]{4,99}[?؟]$/.test(answer.reply))
      session.reply = answer.reply
  } catch {
    // A local question is available even if the provider is offline.
  } finally {
    clearTimeout(timer)
    if (judgeRequest === request && demo === session && session.step === 1) {
      session.pending = false
      judgeRequest = null
      render()
      $('#status').textContent = session.reply || $('.judgeTestCard strong').textContent
    }
  }
}
function cancelJudge() {
  judgeRequest?.abort()
  judgeRequest = null
}
function guide(id) {
  if (demo?.judge) {
    cancelJudge()
    const previous = demo.step
    if (id === 'lang') language(!ar)
    else if (id === 'judgeFinish') demo.finished = true
    else if (id === 'judgeResults') demo.finished = false
    else if (id.startsWith('judgeTrack-')) demo.track = id.slice(11)
    else if (id === 'judgeStress' || id === 'judgeUnstress') demo.shock = id === 'judgeStress'
    else if ((id === 'judgeNext' || id === 'judgeAlt') && demo.track) {
      if (demo.step === 1) demo.alt = id === 'judgeAlt'
      demo.step = Math.min(3, demo.step + 1)
    }
    else if (id === 'judgeBack') demo.step = Math.max(0, demo.step - 1)
    else if (id === 'judgeReset') {
      const alternate = demo.track === 'company' ? 'personal' : 'company'
      demo.track = demo.finished ? alternate : null
      demo.finished = false
      demo.reply = ''
      demo.alt = demo.shock = false
      demo.step = 0
    } else if (id === 'judgeChat') {
      const track = demo.track || 'personal'
      const draft = demo.step === 1 ? judgeQuestion(track) : ''
      pausedJudge = demo
      demo = null
      setup = null
      if (track === 'company') {
        const business = newCompany()
        business.kind = 'hire'
        setup = { step: 0, drafts: {}, business }
      }
      chat = pausedJudge.conversation?.track === track ? pausedJudge.conversation
        : { track, messages: [], draft, busy: false, error: '', controller: null }
      chatRevision++
      home = false
      view = 'twin'
      modal = 'chat'
      render()
      box.querySelector('#chatInput')?.focus({ preventScroll: true })
      return
    } else return
    if (demo.step === 1 && (previous === 0 || demo.questionArabic !== ar)) askJudge(demo)
    render()
    window.scrollTo(0, 0)
    if (id !== 'lang' && !id.startsWith('judgeTrack-')) {
      const heading = root.querySelector('h1')
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    return
  }
  if (id === 'demoNext' && demo.step === 2 && location.hash === '#tour')
    history.replaceState(null, '', location.pathname + location.search)
  if (id === 'quickDemo') demo = newDemo(true)
  else if (id === 'tourPersonal') demo.company = null
  else if (id === 'tourBusiness') demo.company = 'hire'
  else if (id.startsWith('tourOption-')) demo.company = id.slice(11)
  else if (id === 'demoNext' && demo.company && demo.step === 2) {
    const business = newCompany()
    business.preset = demo.company
    demo = null
    setup = { step: 0, drafts: {}, business }
    return reviewQuestion(business, moveSetup)
  } else if (id === 'skipDemo' || (id === 'demoNext' && demo.step === 2)) {
    if (id === 'demoNext' && !demo.replay) {
      plan.addSample(s, example(demo.key).laterItem)
      revision++
      clearNote()
    }
    demo = null
  } else if (id === 'lang') language(!ar)
  else if (id.startsWith('pick-')) demo.key = id.slice(5)
  else if (id === 'demoNext') demo.step++
  else if (id === 'demoBack') demo.step--
  else if (id === 'again') demo.step = 0
  else return
  render()
  if (id !== 'lang' && !id.startsWith('pick-') && !id.startsWith('tour')) {
    window.scrollTo(0, 0)
    const heading = root.querySelector('h1')
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }
}
function moveSetup() {
  render()
  window.scrollTo(0, 0)
  const heading = root.querySelector('h1')
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

function createFromSetup() {
  try {
    const data = buildTwin(setup.draft)
    start('custom', data)
    currentName = setup.savedName || ''
    setup.step = 2
    if (setup.editing) {
      setup.editing = false
      return setupChoice('saveSetup')
    }
    moveSetup()
  } catch (err) {
    $('#setupError').textContent =
      err.message === 'date'
        ? t('Enter a day from 1 to 31.', 'أدخل يومًا من 1 إلى 31.')
        : errorText(err.message)
  }
}

async function runDecisionAgent(stage) {
  const state = setup
  if (!state || state.working) return
  const b = state.business
  const target = b || state
  const question = stage === 'read' ? $(b ? '#companyQuestion' : '#firstDecision').value : ''
  if (stage === 'read' && !question.trim()) {
    if (b)
      $('#askError').textContent = t('Enter a decision or choose an example.', 'اكتب قرار أو اختر مثال.')
    return
  }
  const controller = new AbortController()
  const signal = controller.signal
  const job = { stage, controller }
  state.working = job
  target.failure = ''
  moveSetup()
  try {
    if (stage === 'read') {
      const a = await interpret(question, b ? 'company' : 'personal', signal, s?.start || PERSONAL_START)
      if (signal.aborted || setup !== state) return
      if (b) openAgentDraft(b, a)
      else state.agent = a
    } else {
      const a = target.agent
      const answer = await (b ? explainCompany(b, a, signal) : explainPersonal(a, s, signal))
      if (signal.aborted || setup !== state) return
      if (b) {
        b.answer = answer
        b.agent = null
      } else a.answer = answer
    }
  } catch (e) {
    if (signal.aborted || setup !== state) return
    if (stage === 'read') target.failure = e.message === 'private' ? errorText('private') : unavailable()
    else if (b) {
      b.answer = { error: true }
      b.agent = null
    } else state.agent.answer = { error: true }
  } finally {
    if (state.working === job && setup === state) {
      state.working = null
      moveSetup()
      const draft = b ? target.agent : state.agent
      if (stage === 'read' && draft) {
        const el = root.querySelector('[name="' + CSS.escape(draft.focus) + '"]')
        if (el) el.focus({ preventScroll: true })
      }
    }
  }
}
function confirmPersonal() {
  const a = setup.agent
  try {
    const f = new FormData($('#personalReview'))
    if (a.missing?.length) {
      const field = a.missing[0]
      const value = f.get(field)
      if (field === 'target' || field === 'amount') {
        if (fils(value) <= 0) throw Error('amount')
        a.fields[field] = value
      } else {
        if (!validDate(value) || indexOfDay(value) < 0 || indexOfDay(value) > 364) throw Error('date')
        a.fields.date = value
      }
      const required =
        a.kind === 'goal' ? ['target', 'date'] : a.kind === 'delay' ? ['date'] : ['amount', 'date']
      a.missing = required.filter((key) => !a.fields[key])
      if (a.missing.length) {
        a.focus = a.missing[0]
        a.question = guidedQuestion(a.kind, a.focus)
        return moveSetup()
      }
      a.guided = false
      if (a.kind === 'goal') {
        a.goalPreview = plan.previewGoal(s, fils(a.fields.target), a.fields.date)
        return moveSetup()
      }
      a.fields = { date: a.fields.date, amount: a.fields.amount || '' }
      a.preview = plan.previewNote(s, { ...a.fields, intent: a.kind, quote: a.note })
      if (a.local) {
        a.answer = { error: true }
        return moveSetup()
      }
      return runDecisionAgent('explain')
    }
    a.kind = f.get('kind')
    a.fields = { date: f.get('date'), amount: f.get('amount') || '' }
    if (a.kind === 'goal') {
      const target = fils(a.fields.amount)
      if (target <= 0) throw Error('amount')
      a.fields.target = a.fields.amount
      a.goalPreview = plan.previewGoal(s, target, a.fields.date)
      return moveSetup()
    }
    a.preview = plan.previewNote(s, { ...a.fields, intent: a.kind, quote: a.note })
  } catch (err) {
    $('#agentError').textContent = errorText(err.message)
    return
  }
  if (a.local) {
    a.answer = { error: true }
    return moveSetup()
  }
  runDecisionAgent('explain')
}
function setupChoice(id) {
  if (setup.working) {
    if (id === 'agentCancel') {
      setup.working.controller.abort()
      if (setup.working.stage === 'explain') {
        if (setup.business) setup.business.agent = null
        else setup.agent.answer = { error: true }
      }
      setup.working = null
      moveSetup()
    }
    return
  }

  if (id === 'saveSetup' || id === 'cancelSave') {
    setup.saving = id === 'saveSetup'
    setup.nickname = undefined
    moveSetup()
    if (setup.saving) $('#saveProfile input').focus()
    return
  }
  if (['profileHome', 'browse', 'switchSaved', 'forget'].includes(id)) {
    if (id === 'forget' || id === 'switchSaved') {
      const next = { ...profiles }
      if (id === 'forget') {
        if (
          !confirm(
            t('Remove this saved profile from this browser?', 'حذف هذا الملف المحفوظ من المتصفح؟')
          )
        )
          return
        delete next[next.active]
      }
      next.active = next.active === 'personal' ? 'company' : 'personal'
      if (!next[next.active]) next.active = null
      try {
        persistProfiles(next)
        profiles = next
      } catch {
        $('#profileStatus').textContent = t('Storage unavailable', 'التخزين غير متاح')
        return
      }
    }
    setup.business?.controller?.abort()
    setup = { step: 0, drafts: {}, dashboard: id !== 'browse' && !!profiles.active }
    return moveSetup()
  }
  if (id === 'resume' || id === 'editSaved' || id.startsWith('savedCase-')) {
    const p = profiles[profiles.active],
      edit = id === 'editSaved',
      i = Number(id.slice(10))
    setup = { step: 0, drafts: {}, savedName: p.name, editing: edit, savedGoals: p.goals || [] }
    if (p.track === 'company') {
      const b = (setup.business = newCompany())
      b.profileName = p.name
      b.manual = p.manual
      Object.assign(b.x, p.base)
      if (edit) return companyAction(b, 'editBase', moveSetup, render)
      moveSetup()
      if (id !== 'resume') return setupChoice('case-' + ['hire', 'software', 'branch'][i])
      $('#companyQuestion').focus()
    } else {
      setup.draft = setup.drafts[p.id] = restoreDraft(p)
      if (edit) {
        setup.step = 1
        return moveSetup()
      }
      createFromSetup()
      if (id === 'resume' && p.track === 'personal') {
        goalProfileTrack = 'personal'
        const result = plan.restoreGoals(s, p.goals || [])
        if (result.skipped)
          setup.goalWarning = t(
            'Some saved goals no longer fit the current forecast, so they were not added. Review or adjust them before continuing.',
            'بعض أهداف الادخار المحفوظة لم تعد تناسب التوقعات، لذلك لم تتم إضافتها. راجعها أو عدّلها قبل المتابعة.'
          )
        moveSetup()
      }
      if (id !== 'resume') return setupChoice('suggest-' + i)
      $('#firstDecision').focus()
    }
    return
  }
  if (id === 'tour') {
    start()
    setup = null
    demo = { ...newDemo(false), tour: true }
    home = true
    return moveSetup()
  }
  if (id === 'judgeDemo') {
    start()
    setup = null
    demo = { ...newDemo(true), tour: true, judge: true, track: null, company: 'hire' }
    history.replaceState(null, '', location.pathname + location.search + '#judge')
    home = true
    return moveSetup()
  }
  if (id === 'setupCompany') {
    setup.business = newCompany()
    setup.business.manual = true
    setup.business.initialSetup = true
    return companyAction(setup.business, 'editBase', moveSetup, render)
  }
  if (id === 'agentBack') {
    setup.agent = null
    moveSetup()
    return
  }
  if (id === 'agentGoalRecalculate') {
    const a = setup.agent
    try {
      const deadline = $('#goalDate').value
      if (!validDate(deadline) || indexOfDay(deadline) < 0 || indexOfDay(deadline) > 364)
        throw Error('date')
      a.goalPreview = plan.previewGoal(s, fils($('#goalTarget').value), deadline)
      moveSetup()
    } catch (err) {
      $('#agentError').textContent = errorText(err.message)
    }
    return
  }
  if (id === 'agentGoalApply') {
    plan.applyGoal(setup.agent.goalPreview, false)
    persistGoalsForActiveProfile()
    revision++
    setup = null
    clearNote()
    moveSetup()
    return
  }
  if (id === 'agentApply' || id === 'agentLater') {
    const a = setup.agent
    const chosen =
      id === 'agentLater'
        ? plan.previewNote(s, { ...a.fields, date: a.preview.later.date, intent: a.kind, quote: null })
        : a.preview
    plan.applyNote(chosen, !a.answer.error, 'compare')
    revision++
    setup = null
    clearNote()
    moveSetup()
    return
  }
  if (id === 'localCompany') return reviewQuestion(setup.business, moveSetup)
  if (id === 'company') {
    setup.business = newCompany()
    moveSetup()
    return
  }
  if (id === 'exitCompany') {
    setup.business?.controller?.abort()
    setup = { step: 0, drafts: {} }
    moveSetup()
    return
  }
  if (id === 'bizCancel' && setup.editing) return setupChoice('profileHome')
  if (id === 'bizCancel' && setup.business?.initialSetup) return setupChoice('exitCompany')
  if (setup.business && id !== 'lang') return companyAction(setup.business, id, moveSetup, render)
  if (id === 'lang') {
    setup.business?.controller?.abort()
    language(!ar)
    if (profiles.active)
      try {
        persistProfiles(profiles)
      } catch {}
    render()
    return
  }
  if (id === 'import') {
    modal = 'import'
    render()
    return
  }
  if (id === 'generate' || id === 'manualSetup' || id.startsWith('story-')) {
    const kind = id === 'generate' ? 'student' : id === 'manualSetup' ? 'manual' : id.slice(6)
    const start = id === 'generate' ? DEMO_START : setup.draft?.start || PERSONAL_START
    const fixedDemo = id === 'generate' || setup.draft?.fixedDemo === true
    setup.draft = setup.drafts[kind] ??= setupDraft(kind, start, fixedDemo)
    setup.step = 1
    if (id.startsWith('story-')) {
      render()
      $('#status').textContent = $('.balanceNow').innerText
      return
    }
  } else if (id === 'setupBack') {
    if (setup.editing) return setupChoice('profileHome')
    setup.savedName = ''
    setup.text = ''
    setup.step = 0
  } else if (id === 'editSetup') {
    if (profile === 'imported') {
      modal = 'assumptions'
      render()
      return
    }
    setup.step = 1
  } else if (id === 'goOverview') {
    setup = null
  } else if (id.startsWith('suggest-')) {
    setup.text = personalIdeas(
      setup.draft?.id,
      s?.start || PERSONAL_START,
      s?.rules?.find((rule) => rule.value > 0)?.day || 25
    )[+id.slice(8)][2]
    $('#firstDecision').value = setup.text
    $('#firstDecision').focus()
    return
  } else if (id === 'askAI' || id === 'askLocal') {
    if (!$('#askTwin').reportValidity()) return
    clearNote()
    setup.text = note.raw = $('#firstDecision').value
    if (id === 'askLocal') {
      try {
        const draft = purchaseDraft(setup.text)
        if (draft) {
          setup.agent = draft
          moveSetup()
          $('#personalReview [name="amount"]').focus()
          return
        }
      } catch (err) {
        setup.failure = errorText(err.message)
        return moveSetup()
      }
    }
    modal = 'note'
    render()
    return review(id === 'askAI' ? 'read' : 'readLocal')
  } else return
  moveSetup()
}

root.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (e.target.id === 'cloudSignIn') {
    try {
      await requestCloudSignIn(e.target.elements.email.value)
    } catch {}
    return
  }
  if (e.target.id === 'saveProfile') {
    const name = e.target.elements.nickname.value.trim()
    if (!name || sensitive(name)) {
      $('#saveError').textContent = t(
        'Use a nickname without private details.',
        'استخدم اسمًا مختصرًا بدون بيانات خاصة.'
      )
      return
    }
    const p = snapshot(setup, name, setup.savedGoals ?? plan.savedGoals())
    const next = { ...profiles, [p.track]: p, active: p.track }
    try {
      persistProfiles(next)
    } catch {
      $('#saveError').textContent = t('Enable browser storage to save.', 'فعّل التخزين في المتصفح للحفظ.')
      return
    }
    profiles = next
    setup = { step: 0, drafts: {}, dashboard: true }
    return moveSetup()
  }
  if (e.target.id === 'companyAsk')
    return configured ? runDecisionAgent('read') : reviewQuestion(setup.business, moveSetup)
  if (e.target.id === 'companyForm' && storeCompany(setup.business)) {
    setup.business.initialSetup = false
    if (setup.editing) {
      setup.editing = false
      return setupChoice('saveSetup')
    }
    if (setup.business.agent) return runDecisionAgent('explain')
    moveSetup()
  }
  if (e.target.id === 'personalReview') confirmPersonal()
  if (e.target.id === 'buildTwin') createFromSetup()
  if (e.target.id === 'askTwin') configured ? runDecisionAgent('read') : act('askLocal')
})
root.addEventListener('change', (e) => {
  if (e.target.closest('#personalReview') && e.target.name === 'kind') {
    setup.agent.kind = e.target.value
    render()
    return
  }
  if (e.target.id === 'companyKind') reviewQuestion(setup.business, moveSetup, e.target.value)
})
root.addEventListener('input', (e) => {
  if (e.target.closest('#saveProfile')) setup.nickname = e.target.value
  if (e.target.closest('#personalReview') && e.target.name !== 'kind')
    setup.agent.fields[e.target.name] = e.target.value
  if (e.target.id === 'companyQuestion') {
    setup.business.preset = null
    setup.business.question = e.target.value
    e.target.dir = e.target.value ? 'auto' : ar ? 'rtl' : 'ltr'
    $('#askError').textContent = ''
  }
  if (e.target.closest('#companyForm') && e.target.name)
    setup.business.fields[e.target.name] = e.target.value
  if (e.target.closest('#buildTwin')) {
    setup.draft.fields[e.target.name] = e.target.value
    $('#setupError').textContent = ''
  }
  if (e.target.id === 'firstDecision') setup.text = e.target.value
})
async function testChatIdea(id) {
  const match = /^chatTest-(\d+)-(\d+)$/.exec(id)
  if (!match) return
  const message = chat.messages[Number(match[1])]
  const text = message?.suggestions?.[Number(match[2])]
  if (!text || !canTestChatIdea()) return
  if (pausedJudge) {
    pausedJudge = null
    history.replaceState(null, '', location.pathname + location.search)
  }
  chat.controller?.abort()
  chat.busy = false
  chat.error = ''
  chat.draft = ''
  if (setup?.business) {
    const business = setup.business
    business.question = text
    business.preset = null
    business.agent = null
    business.failure = ''
    modal = ''
    moveSetup()
    if (configured) return runDecisionAgent('read')
    return reviewQuestion(business, moveSetup)
  }
  if (setup && !setup.business && setup.step >= 2) {
    setup.text = text
    setup.agent = null
    setup.failure = ''
    modal = ''
    moveSetup()
    if (configured) return runDecisionAgent('read')
    return setupChoice('askLocal')
  }
  clearNote()
  note.raw = text
  modal = 'note'
  render()
  return review(configured ? 'read' : 'readLocal')
}
async function act(id) {
  if (id === 'chat') {
    const track = activeChatTrack()
    if (chat.track !== track) {
      chat.controller?.abort()
      chat = { track, messages: [], draft: '', busy: false, error: '', controller: null }
    }
    modal = 'chat'
    render()
    box.querySelector('#chatInput')?.focus({ preventScroll: true })
    return
  }
  if (id.startsWith('chatStarter-')) {
    const starters =
      chat.track === 'company'
        ? [
            t('What pressure points should I review?', 'شنو أهم نقاط الضغط اللي أراجعها؟'),
            t('How could I stage a hiring decision?', 'شلون أقدر أوزّع قرار التوظيف؟'),
            t('What should I test before expanding?', 'شنو أختبر قبل التوسع؟'),
          ]
        : [
            t('How can I protect my reserve?', 'شلون أحافظ على احتياطيي؟'),
            t('What should I check before a purchase?', 'شنو أراجع قبل الشراء؟'),
            t('What changes could I test?', 'شنو التغييرات اللي أقدر أختبرها؟'),
          ]
    return sendChat(starters[Number(id.slice('chatStarter-'.length))] || '')
  }
  if (id.startsWith('chatTest-')) return testChatIdea(id)
  if (id === 'chatClear') {
    chat.controller?.abort()
    chat = {
      track: activeChatTrack(),
      messages: [],
      draft: '',
      busy: false,
      error: '',
      controller: null,
    }
    render()
    box.querySelector('#chatInput')?.focus({ preventScroll: true })
    return
  }
  if (id === 'chatCancel') {
    chat.controller?.abort()
    return
  }
  if (id === 'account') {
    modal = 'account'
    render()
    return
  }
  if (id === 'cloudManage') {
    const owner = cloudState().user?.id
    try {
      const rows = await readCloudProfiles()
      if (cloudState().user?.id !== owner) return
      cloudProfiles = rows
      cloudProfilesUser = owner
    } catch {}
    render()
    return
  }
  if (id.startsWith('cloudDelete-')) {
    const track = id.slice('cloudDelete-'.length)
    const row = cloudProfiles?.find((profile) => profile.track === track)
    if (!row || !['personal', 'company'].includes(track)) return
    if (
      !confirm(
        t(
          `Delete the cloud copy of “${row.name}” from your account and other devices? The copy saved on this device will remain. This cannot be undone.`,
          `حذف النسخة السحابية من حسابك وأجهزتك الأخرى؟ ستبقى النسخة المحفوظة على هذا الجهاز. لا يمكن التراجع عن ذلك.`
        )
      )
    )
      return
    try {
      await deleteCloudProfile(track)
      cloudProfiles = cloudProfiles.filter((profile) => profile.track !== track)
      setCloudMessage(
        t(
          'Cloud copy deleted. The profile saved on this device remains.',
          'حُذفت النسخة السحابية. بقي الملف المحفوظ على هذا الجهاز.'
        )
      )
    } catch {}
    return
  }
  if (id === 'cloudUpload') {
    try {
      await writeCloudProfiles(profiles)
    } catch {}
    return
  }
  if (id === 'cloudRestore') {
    try {
      const rows = await readCloudProfiles()
      cloudProfiles = rows
      cloudProfilesUser = cloudState().user?.id || null
      if (!rows.length) {
        setCloudMessage(t('No cloud profiles were found.', 'لم يتم العثور على ملفات سحابية.'))
        return
      }
      const nextRaw = { ...profiles }
      for (const row of rows) {
        if (
          profiles[row.track] &&
          !confirm(
            t(
              `Replace this device's ${row.track} profile with the cloud copy?`,
              `استبدال ملف ${row.track === 'personal' ? 'الشخصي' : 'الشركة'} على هذا الجهاز بالنسخة السحابية؟`
            )
          )
        )
          continue
        nextRaw[row.track] = {
          ...row.profile_data,
          track: row.track,
          name: row.name,
          goals: row.goal_plans,
        }
      }
      const next = normalizeProfiles(nextRaw)
      if (!next.personal && !next.company) {
        setCloudMessage(
          t('The cloud profiles could not be validated.', 'تعذر التحقق من الملفات السحابية.')
        )
        return
      }
      try {
        persist(next)
      } catch {
        setCloudMessage(
          '',
          t(
            'Could not save the cloud profiles on this device. Your cloud copies are unchanged.',
            'تعذر حفظ الملفات السحابية على هذا الجهاز. لم تتغير النسخ السحابية.'
          )
        )
        return
      }
      profiles = next
      goalProfileTrack = null
      home = true
      setup = { step: 0, drafts: {}, dashboard: true }
      setCloudMessage(
        t('Cloud profiles loaded on this device.', 'تم تحميل الملفات السحابية على هذا الجهاز.')
      )
      render()
    } catch {}
    return
  }
  if (id === 'cloudSignOut') {
    try {
      await signOutCloud()
    } catch {}
    return
  }
  if (id === 'leaveSpace') {
    cancelJudge()
    demo = null
    home = true
    modal = ''
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
    setup = { step: 0, drafts: {}, dashboard: !!profiles.active }
    clearNote()
    return moveSetup()
  }
  if (setup && !modal) return setupChoice(id)
  if (setup && id === 'newDecision') setup = null
  if (demo || id === 'quickDemo') return guide(id)
  issue = ''
  if (id === 'home') {
    returnHome = false
    changeView('twin')
    home = true
    render()
    return
  }
  if (home) {
    if (id === 'flow' || id === 'jumpIdeas') {
      $(id === 'flow' ? '#forecast' : '#ideas').scrollIntoView({ block: 'start' })
      $(id === 'flow' ? '.graph' : '#ideas button').focus({ preventScroll: true })
      return
    }
    if (id === 'commitments') id = 'assumptions'
    if (id === 'whatIf') id = 'note'
    if (id === 'newDecision') {
      clearNote()
      id = 'idea-custom'
    }
    if (id.startsWith('idea-') || id.startsWith('editIdea-')) {
      plan.open(s, id.slice(5), id.startsWith('editIdea-') ? Number(id.split('-')[1]) : -1)
      modal = 'decision'
      render()
      return
    }
    if (
      id === 'planSave' ||
      id.startsWith('window-') ||
      id.startsWith('shift-') ||
      ['planClear', 'planUndo', 'planRemove'].includes(id)
    ) {
      try {
        if (id === 'planSave') plan.save(s, $('#decision'))
        else plan.action(id, s)
      } catch (err) {
        if (!$('#planError')) throw err
        $('#planError').textContent =
          err.message === 'name' ? t('Enter a name', 'أدخل اسماً') : errorText(err.message)
        return
      }
      revision++
      if (!id.startsWith('window-')) persistGoalsForActiveProfile()
      clearNote()
      modal = ''
      render()
      if (!id.startsWith('window-')) window.scrollTo(0, 0)
      return
    }
  }
  if (id === 'selectedLedger') id = 'ledger'
  if (['flow', 'commitments', 'whatIf'].includes(id)) {
    if (view === 'backtest') changeView('twin')
    id = { flow: 'expand', commitments: phone() ? 'phoneEdit' : 'assumptions', whatIf: 'note' }[id]
  }
  if (id === 'savePhone') {
    try {
      change(phoneValues($('#phoneTerms')))
      day = run.front.lowest.day
      modal = ''
      render()
    } catch (err) {
      $('#formError').textContent = errorText(err.message)
    }
    return
  }
  if (id === 'bank') {
    bankStep = 0
    bankAccountId = null
    bankLoading = false
    bankError = ''
    bankScenario = { delay: 7, expense: '150', day: 10 }
  }
  if (id.startsWith('bankAccount-')) {
    bankAccountId = id.slice('bankAccount-'.length)
    bankStep = 1
    bankError = ''
    render()
    return
  }
  if (id === 'bankBack') {
    bankStep = bankStep === 1 ? 0 : 1
    bankLoading = false
    bankError = ''
    render()
    return
  }
  if (id === 'bankConsent') {
    bankStep = 2
    bankLoading = false
    render()
    return
  }
  if (id === 'bankImport') {
    if (bankLoading || !bankAccountId) return
    bankLoading = true
    bankError = ''
    render()
    window.setTimeout(() => {
      if (modal !== 'bank' || !bankLoading) return
      try {
        bankLoading = false
        bankStep = 3
        render()
      } catch {
        bankLoading = false
        bankError = t(
          'The fictional sample could not be loaded. Try again.',
          'تعذر تحميل العينة الافتراضية. حاول مرة أخرى.'
        )
        render()
      }
    }, 420)
    return
  }
  if (id === 'bankScenario') {
    bankStep = 4
    render()
    return
  }
  if (id === 'bankInsights') {
    bankStep = 3
    render()
    return
  }
  if (id === 'disconnect') {
    bankStep = 0
    bankAccountId = null
    bankLoading = false
    bankError = ''
    bankScenario = { delay: 7, expense: '150', day: 10 }
    render()
    return
  }
  if (['backtest', 'purchase', 'chalet', 'twin'].includes(id)) {
    if (id === 'purchase' || id === 'backtest') returnHome = home
    home = returnHome && (id === 'chalet' || (id === 'twin' && view === 'backtest'))
    if (id === 'twin' || id === 'chalet') returnHome = false
    changeView(id === 'chalet' ? 'twin' : id)
    render()
    return
  }
  if (view === 'backtest' && ['prev', 'next', 'hideJune', 'reveal', 'jump'].includes(id.split('-')[0])) {
    if (id === 'reveal' || id === 'hideJune') {
      actual = id === 'reveal' ? observed() : null
      june = 17
    } else if (id.startsWith('jump-')) june = +id.slice(5)
    else june = Math.min(29, Math.max(0, june + (id === 'prev' ? -1 : 1)))
    render()
    return
  }
  if (id.startsWith('clarify-')) {
    const i = +id.slice(8),
      r = (modal === 'upload' ? staged.s : s).rules[i]
    const button = box.querySelector('[data-act="' + id + '"]'),
      area = button.closest('.question')
    if (button.disabled) return
    button.disabled = true
    try {
      const data = await post(
        'clarify',
        { language: ar ? 'ar' : 'en', revision, day: r.day, trend: 'variable-inflow' },
        controller.signal
      )
      if (!button.isConnected || !box.open) return
      area.querySelector('p').textContent = data.question
      area.querySelector('small').textContent = t('Live AI', 'ذكاء اصطناعي مباشر')
      mode = 'live'
    } catch {
      area.querySelector('small').textContent = t(
        'AI unavailable · Local template',
        'غير متاح · سؤال محلي'
      )
    }
    return
  }
  if (id === 'save') {
    try {
      const upload = modal === 'upload',
        next = readEditor($('#terms'), upload ? staged.s : s)
      change(next, !upload)
      if (upload) {
        plan = workspace()
        stored = null
        returnHome = false
        rows = staged.rows
        profile = 'imported'
        currentName = ''
        if (setup) {
          setup.draft = null
          setup.savedName = ''
          setup.step = 2
          setup.text = ''
        }
        undo = []
        issue = ''
        day = 4
        view = 'twin'
      }
      modal = ''
      if (setup) {
        clearNote()
        moveSetup()
      } else render()
    } catch (err) {
      $('#formError').textContent = errorText(err.message)
    }
    return
  }
  if (id === 'compareDate' && modal === 'note' && home && !note.busy) {
    if (note.original) {
      note.updates = note.original
      delete note.original
    } else {
      const date = note.updates.later?.date
      if (!date) return
      const alternative = plan.previewNote(s, { ...note.read, date, quote: null })
      note.original = note.updates
      note.updates = alternative
    }
    render()
    box.querySelector('.decisionImpact')?.focus()
    return
  }
  if (id === 'guideContinue') return continueGuidance()
  if (id === 'guideEdit') {
    note.guided = null
    note.error = ''
    render()
    $('#note')?.focus()
    return
  }
  if (id === 'goalRecalculate') {
    try {
      const target = fils($('#goalTarget').value)
      const date = $('#goalDate').value
      if (!target) throw Error('amount')
      const index = indexOfDay(date)
      if (!validDate(date) || index < 0 || index >= 365) throw Error('date')
      note.goalPlan = plan.previewGoal(s, target, date)
      note.read = { intent: 'goal', amount: decimal(target), date, quote: note.raw }
      note.error = ''
    } catch (err) {
      note.error = errorText(err.message)
    }
    render()
    $('#goalTarget')?.focus({ preventScroll: true })
    return
  }
  if (id === 'goalApply' && note.goalPlan) {
    try {
      plan.applyGoal(note.goalPlan, note.live)
      persistGoalsForActiveProfile()
      revision++
      modal = ''
      clearNote()
      render()
    } catch (err) {
      note.error = errorText(err.message)
      render()
    }
    return
  }
  if (['read', 'readLocal', 'apply', 'applyLocal'].includes(id)) return review(id)
  if (id.startsWith('eg-') && !note.busy) {
    $('#note').value = examples(phone(), home)[+id.slice(3)]
    $('#note').focus()
    return
  }
  if (id === 'note' || (modal === 'note' && id !== 'lang')) clearNote()
  if (id.startsWith('event-')) {
    day = Number(id.slice(6))
    modal = 'ledger'
  } else if (id.startsWith('try-')) {
    change({ late: Number(id.slice(4)) })
    day = 4
    modal = ''
  } else if (id === 'lang') language(!ar)
  else if (id === 'close') {
    if (modal === 'chat') chat.controller?.abort()
    if (modal === 'chat' && pausedJudge) {
      demo = pausedJudge
      pausedJudge = null
      demo.conversation = { ...chat, busy: false, controller: null, error: '' }
      chat = { track: chat.track, messages: [], draft: '', busy: false, error: '', controller: null }
      setup = null
      modal = lastModal = ''
      box.close()
      box.replaceChildren()
      if (demo.pending && demo.step === 1) askJudge(demo)
      render()
      root.querySelector('[data-act="judgeChat"]')?.focus({ preventScroll: true })
      return
    }
    modal = ''
    clearNote()
  } else if (id === 'profile' || panels()[id]) modal = id
  else if (id === 'reset') {
    if (home && (profile === 'custom' || profile === 'imported')) {
      setup = { step: 0, drafts: {} }
      profile = rows = s = run = stored = null
      plan = workspace()
      undo = []
      revision++
      clearNote()
    } else start()
    window.scrollTo(0, 0)
  } else if (['mariam', 'faisal'].includes(id)) start(id)
  else if (id === 'prev' || id === 'next')
    day = Math.max(0, Math.min(s.days - 1, day + (id === 'next' ? 1 : -1)))
  else if (id === 'end') {
    day = s.days - 1
    modal = 'ledger'
  } else if (id === 'books') {
    change({ books: !s.books })
    day = 4
  } else if (id.startsWith('late-')) {
    if (s.late !== +id.slice(5)) change({ late: +id.slice(5) })
    day = 4
  } else if (id.startsWith('range-')) {
    const days = +id.slice(6)
    if (phone() && s.buy >= days) {
      modal = 'phoneEdit'
      render()
      $('#formError').textContent = t(
        'Choose a purchase date inside the shorter window first.',
        'اختر موعد شراء ضمن الفترة الأقصر أولاً.'
      )
      return
    }
    if (s.days !== days) change({ days })
  } else if (id === 'undo' && undo.length) change(undo.pop(), false)
  else if (id === 'copy') {
    const el = $('#draft')
    try {
      await navigator.clipboard.writeText(el.value)
      if (!el.isConnected) return
      $('#copyStatus').textContent = t('Copied', 'تم النسخ')
    } catch {
      if (!el.isConnected) return
      el.focus()
      el.select()
      $('#copyStatus').textContent = t(
        'Copy blocked. Copy the selected text manually.',
        'تعذّر النسخ. انسخ النص المحدد يدويًا.'
      )
    }
    return
  }
  render()
  if ((id === 'books' || id.startsWith('late-')) && matchMedia('(max-width: 740px)').matches) {
    const info = $('.dayInfo')
    if (info.getBoundingClientRect().top < 0) info.scrollIntoView({ block: 'start' })
  }
}
box.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (e.target.id === 'loChatForm') {
    const text = box.querySelector('#chatInput')?.value || ''
    return sendChat(text)
  }
  if (e.target.id === 'cloudSignIn') {
    try {
      await requestCloudSignIn(e.target.elements.email.value)
    } catch {}
  }
})
box.addEventListener('input', (e) => {
  if (e.target.closest('#terms')) hints($('#terms'))
})
box.addEventListener('change', async (e) => {
  if (['bankDelay', 'bankExpense', 'bankExpenseDay'].includes(e.target.id)) {
    const delay = Number($('#bankDelay')?.value ?? bankScenario.delay)
    const expense = $('#bankExpense')?.value ?? bankScenario.expense
    const dayValue = Number($('#bankExpenseDay')?.value ?? bankScenario.day)
    bankScenario = { delay, expense, day: dayValue }
    render()
    box.querySelector('#' + e.target.id)?.focus({ preventScroll: true })
    return
  }
  if (e.target.id === 'inspectPlan') {
    plan.selectDate(e.target.value)
    render()
    $('#inspectPlan').focus({ preventScroll: true })
    return
  }
  if (e.target.id === 'inspect') {
    const chosen = (Date.parse(e.target.value) - Date.parse(dateAt(0))) / 86400000
    if (Number.isInteger(chosen) && chosen >= 0 && chosen < s.days) {
      day = chosen
      render()
      $('#inspect').focus({ preventScroll: true })
    }
    return
  }
  if (e.target.id !== 'csv') return
  const input = e.target,
    token = ++dialogRevision
  if (!input.files[0]) return
  try {
    const data = await readCSV(input.files[0], PERSONAL_START)
    if (token !== dialogRevision || !input.isConnected || !box.open) return
    staged = { rows: data, s: fromHistory(data, undefined, PERSONAL_START) }
    modal = 'upload'
    render()
    box.scrollTop = 0
  } catch (err) {
    if (input.isConnected && $('#fileError')) {
      $('#fileError').textContent = fileError(err)
      input.value = ''
    }
  }
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b)
    act(b.dataset.act).catch((err) => {
      if (err.message !== 'duplicate') throw err
      issue = err.message
      render()
    })
})
box.oncancel = (e) => {
  e.preventDefault()
  act('close')
}
window.addEventListener('resize', paintChart)
// A shared tour link can target an already open tab. Load the same isolated
// demo as a fresh visit, including when Back returns to the profile landing.
window.addEventListener('hashchange', (event) => {
  // These entry points initialize separate workspaces at page load.
  const routes = ['#tour', '#judge', '#demo', '#overview', '#chalet']
  if (routes.includes(location.hash) || routes.includes(new URL(event.oldURL).hash))
    location.reload()
})
if (setup) {
  if (authReturn?.mode === 'setup' && !setup.business && setup.draft && setup.step >= 2) {
    try {
      start('custom', buildTwin(setup.draft))
      currentName = authReturn.currentName || setup.savedName || ''
      if (authReturn.savedGoals?.length) plan.restoreGoals(s, authReturn.savedGoals)
      goalProfileTrack = authReturn.goalProfileTrack || null
    } catch {
      setup.step = 1
      setup.agent = null
      setup.working = null
    }
  }
  clearNote()
} else if (authReturn?.mode === 'twin' && authReturn.s) {
  start(authReturn.profile || 'custom', {
    s: authReturn.s,
    rows: authReturn.rows,
  })
  currentName = authReturn.currentName || ''
  home = authReturn.home !== false
  view = ['twin', 'backtest', 'purchase'].includes(authReturn.view) ? authReturn.view : 'twin'
  day = Number.isInteger(authReturn.day) ? authReturn.day : day
  notice = authReturn.notice || ''
  returnHome = !!authReturn.returnHome
  undo = Array.isArray(authReturn.undo) ? authReturn.undo : []
  actual = authReturn.actual || null
  june = Number.isInteger(authReturn.june) ? authReturn.june : june
  bankStep = Number.isInteger(authReturn.bankStep) ? authReturn.bankStep : bankStep
  if (authReturn.savedGoals?.length) plan.restoreGoals(s, authReturn.savedGoals)
  goalProfileTrack = authReturn.goalProfileTrack || null
} else start()
render()
const modeReady = location.protocol === 'file:' || document.querySelector('meta[name=mariam]')
  ? Promise.resolve()
  : fetch('/api/mode')
    .then((r) => r.json())
    .then((data) => {
      if (data.configured) {
        configured = true
        if (
          !demo &&
          (modal === 'chat' ||
            (!modal && (!setup || setup.step === 2 || (setup.business && !setup.business.edit))))
        )
          render()
      }
    })
    .catch(() => {})
if (location.protocol !== 'file:')
  initializeCloud(() => {
    const cloud = cloudState()
    const userId = cloud.user?.id || null
    if (cloudProfilesUser !== userId) {
      cloudProfiles = null
      cloudProfilesUser = userId
    }
    if (authReturnPending && cloud.ready && cloud.user) {
      authReturnPending = false
      modal = 'account'
      const callbackUrl = new URL(location.href)
      callbackUrl.searchParams.delete('code')
      callbackUrl.searchParams.delete('state')
      const hashParams = new URLSearchParams(callbackUrl.hash.slice(1))
      if (hashParams.has('access_token') || hashParams.has('refresh_token')) callbackUrl.hash = ''
      history.replaceState(null, '', callbackUrl.pathname + callbackUrl.search + callbackUrl.hash)
    }
    render()
  }).catch(() => {})
