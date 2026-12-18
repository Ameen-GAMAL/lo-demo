import { ar, t, groupedCash as cash, btn, esc, icon, pretty } from './ui.js'
import { baseKeys, companySeed, validateCompany, companyBaseline } from './company.js'
import { project } from './planning.js'
import {
  fils,
  normalize,
  sensitive,
  validDate,
  indexOfDay,
  PERSONAL_START,
  dateAt,
} from './core.js'
import { setupDraft, buildTwin, personalIdeas } from './twinSetup.js'

const key = 'lo.profiles.v1'
function cleanGoals(value, start = PERSONAL_START) {
  return Array.isArray(value)
    ? value
        .slice(0, 20)
        .filter((goal) => {
          try {
            return (
              typeof goal.target === 'string' &&
              fils(goal.target) > 0 &&
              validDate(goal.deadline) &&
              indexOfDay(goal.deadline, start) >= 0 &&
              indexOfDay(goal.deadline, start) <= 364
            )
          } catch {
            return false
          }
        })
        .map((goal) => ({ target: normalize(goal.target), deadline: goal.deadline }))
    : []
}
export function normalizeProfiles(raw, start = PERSONAL_START) {
  const profiles = {}
  try {
    for (const track of ['personal', 'company']) {
      try {
        const p = raw?.[track]
        if (
          !p ||
          typeof p.name !== 'string' ||
          !p.name.trim() ||
          sensitive(p.name) ||
          p.name.length > 36
        )
          continue
        const clean = { name: p.name, track }
        if (track === 'company') {
          clean.manual = p.manual === true
          clean.base = Object.fromEntries(baseKeys.map((k) => [k, p.base[k]]))
          validateCompany({ ...companySeed, ...clean.base }, 'hire')
        } else {
          if (!['manual', 'student', 'salary', 'freelance'].includes(p.id)) continue
           const d = setupDraft(p.id, start)
          for (const k of Object.keys(d.fields)) {
            if (typeof p.fields[k] !== 'string' || !/^[0-9.]{0,30}$/.test(normalize(p.fields[k])))
              throw Error()
            d.fields[k] = p.fields[k]
          }
           buildTwin(d, start)
          Object.assign(clean, { id: d.id, fields: d.fields })
        }
         clean.goals = cleanGoals(p.goals, start)
        profiles[track] = clean
      } catch {}
    }
    profiles.active =
      ['company', 'personal'].includes(raw?.active) && profiles[raw.active]
        ? raw.active
        : profiles.personal
          ? 'personal'
          : profiles.company
            ? 'company'
            : null
    profiles.ar = raw?.ar === true
  } catch {}
  return profiles
}
export function loadProfiles() {
  try {
    return normalizeProfiles(JSON.parse(localStorage.getItem(key)), PERSONAL_START)
  } catch {
    return normalizeProfiles({}, PERSONAL_START)
  }
}
export function persist(profiles) {
  if (profiles.active) localStorage.setItem(key, JSON.stringify({ ...profiles, ar }))
  else localStorage.removeItem(key)
}
export function snapshot(state, name, goals = []) {
  if (state.business)
    return {
      track: 'company',
      manual: state.business.manual === true,
      name,
      base: Object.fromEntries(baseKeys.map((k) => [k, state.business.x[k]])),
      goals,
    }
  const { id, fields } = state.draft
  const saved = setupDraft(id).fields
  for (const k of Object.keys(saved)) {
    if (k.endsWith('Day') && !Number(normalize(fields[k.slice(0, -3)]))) continue
    saved[k] = normalize(fields[k]).trim()
  }
  return { track: 'personal', name, id, fields: saved, goals }
}
export function restoreDraft(p) {
  return { ...setupDraft(p.id), fields: { ...p.fields } }
}
export function profileForm(state, profiles) {
  const track = state.business ? 'company' : 'personal'
  const old = profiles[track]
  return `<main class="loHome"><h1>${t('Save this setup', 'احفظ الإعدادات')}</h1>
    <form class="setupForm" id="saveProfile"><label>${t('Profile name', 'اسم الملف')}<input required maxlength="36" name="nickname" autocomplete="off" dir="auto" value="${esc(state.nickname ?? old?.name ?? '')}"></label>
    ${old ? `<p>${t('Saving replaces the setup for', 'الحفظ يستبدل إعدادات')} <bdi>${esc(old.name)}</bdi>.</p>` : ''}
    <p>${t('This browser remembers your name, language and starting assumptions. Optional cloud sync can carry saved profiles and goal plans across devices. Trial decisions, AI questions and CSV imports stay temporary. Use fictional amounts only.', 'يحفظ هذا المتصفح الاسم واللغة والأرقام الأساسية. تتيح المزامنة السحابية الاختيارية نقل الملفات وأهداف الادخار بين الأجهزة. تبقى التجارب والأسئلة واستيراد CSV مؤقتة. استخدم أرقامًا افتراضية فقط.')}</p>
    <div class="setupActions">${btn('cancelSave', t('Cancel', 'إلغاء'), '', 'border')}<button class="primary" type="submit">${old ? t('Update saved profile', 'تحديث الملف المحفوظ') : t('Save & open home', 'احفظ وافتح الرئيسية')}</button></div>
    <div id="saveError" role="alert"></div></form></main>`
}

// A step chart keeps a balance flat until a real cash movement occurs.
// The headline uses the lowest transaction balance, even on a day with later receipts.
function cashChart(run, reserve) {
  const balances = run.days.map((d) => d.close)
  const high = Math.max(reserve, run.days[0].start, ...balances)
  const low = Math.min(reserve, run.low)
  const y = (value) => (high === low ? 52 : 94 - ((value - low) * 82) / (high - low))
  const w = 360 / run.days.length
  const path = balances.reduce(
    (d, amount, i) => d + 'V' + y(amount) + 'H' + (i + 1) * w,
    'M0 ' + y(run.days[0].start)
  )
  const last = run.days.at(-1)
  return `<div class="loChart" dir="ltr">
    <svg viewBox="-5 0 370 106" aria-hidden="true">
      <defs><linearGradient id="cashGlow" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#f4cb83" stop-opacity=".25"/><stop offset="1" stop-color="#f4cb83" stop-opacity="0"/></linearGradient></defs>
      <path d="${path}V106H0Z" fill="url(#cashGlow)"/>
      <path d="M0 ${y(reserve)}H360" stroke="#b9d7ca" stroke-dasharray="5 5" stroke-width="1.6"/>
      <path d="${path}" fill="none" stroke="#ffd18c" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="360" cy="${y(last.close)}" r="4" fill="#ffda97"/>
    </svg>
    <div class="spread"><span>${pretty(run.days[0].date)}</span><span>${pretty(last.date)}</span></div>
  </div>`
}
function schedule(run) {
  const labels = {
    rent: t('Rent', 'الإيجار'),
    systems: t('Software & cloud', 'البرامج والسحابة'),
    contracts: t('Other commitments', 'التزامات أخرى'),
    payroll: t('Payroll', 'الرواتب'),
    client: t('Client payment', 'دفعة عميل'),
    other: t('Other collections', 'تحصيلات أخرى'),
    course: t('Course fee', 'رسوم الدورة'),
    allowance: t('Allowance', 'المكافأة'),
    housing: t('Rent', 'الإيجار'),
    salary: t('Salary', 'الراتب'),
    studio: t('Studio rent', 'إيجار الاستوديو'),
  }
  const events = run.days.flatMap((d) => d.events).filter((e) => e.value)
  if (!events.length) return ''
  return `<details class="loSchedule"><summary>${t('Scheduled payments', 'الدفعات المجدولة')} (${events.length})</summary>
  <table><thead><tr><th>${t('Date', 'التاريخ')}</th><th>${t('Item', 'البند')}</th><th>${t('Amount', 'المبلغ')}</th><th>${t('Balance', 'الرصيد')}</th></tr></thead>
  <tbody>${events.map((e) => `<tr><td>${pretty(e.date)}</td><td>${labels[e.key] || (e.value > 0 ? t('Income', 'دخل') : t('Bill', 'فاتورة'))}</td><td>${cash(e.value)}</td><td>${cash(e.balance)}</td></tr>`).join('')}</tbody></table></details>`
}
export function profileHome(profiles) {
  const p = profiles[profiles.active],
    biz = p.track === 'company',
    other = biz ? 'personal' : 'company'
   const x = biz ? p.base : buildTwin(restoreDraft(p), PERSONAL_START).s
  const run = biz ? companyBaseline(x) : project(x).before
  const choices = biz
    ? [
        [t('Grow teams', 'توسيع الفرق'), 'users'],
        [t('Software contract', 'عقد برمجيات'), 'file'],
        [t('Open a branch', 'افتتاح فرع'), 'house'],
      ]
    : personalIdeas(p.id, PERSONAL_START, x.rules.find((rule) => rule.value > 0)?.day || 25)
  const status = run.gap
    ? t('Cash shortfall', 'عجز نقدي')
    : run.feasible
      ? t('Reserve protected', 'الاحتياطي محفوظ')
      : t('Below reserve', 'أقل من الاحتياطي')
  const delta = Math.abs(run.low - x.reserve)
  const lowNote = run.feasible
    ? delta
      ? t(`${cash(delta)} above reserve`, `${cash(delta)} فوق الاحتياطي`)
      : t('Exactly at reserve', 'عند حد الاحتياطي')
    : t(`${cash(delta)} below reserve`, `${cash(delta)} تحت الاحتياطي`)
  return `<main class="loHome">
    <div class="loTitle"><div>
     <div class="quickEyebrow">${icon(biz ? 'bank' : 'wallet')}${biz ? t('Company · January 2027', 'الشركة · يناير 2027') : t(`Personal · 30 days from ${pretty(dateAt(0, PERSONAL_START), true)}`, `شخصي · 30 يومًا من ${pretty(dateAt(0, PERSONAL_START), true)}`)}</div>
    <h1><bdi>${esc(p.name)}</bdi></h1></div>
    <div class="loActions">${profiles[other] ? btn('switchSaved', biz ? t('Personal profile', 'الملف الشخصي') : t('Company profile', 'ملف الشركة'), 'twin', 'border') : ''}${btn('editSaved', t('Edit setup', 'تعديل الإعدادات'), 'sliders', 'border')}</div></div>
    <div class="loPanels">
    <section class="loStats">
    <div class="loSummary"><h2>${t('Projected balance', 'الرصيد المتوقع')}</h2><strong>${cash(run.close)}</strong></div>
    <div class="loHistory"><span>${t('Daily close', 'رصيد الإغلاق اليومي')}</span>${cashChart(run, x.reserve)}</div>
    <div class="loFacts">
    ${[
      [t('Opening balance', 'رصيد البداية'), x.opening],
      [t('Net cash flow', 'صافي التدفق'), run.close - x.opening],
      [t('Reserve target', 'الاحتياطي المستهدف'), x.reserve],
    ]
      .map(([label, value]) => `<div>${label}<b>${cash(value)}</b></div>`)
      .join('')}
    </div></section>
    <aside class="loWatch ${run.feasible ? '' : 'loRisk'}">
    <h2>${icon(run.feasible ? 'shield' : 'alert')}${status}</h2>
    <div>${t('Lowest balance', 'أدنى رصيد')} · ${pretty(run.lowest.date)}</div>
    <strong>${cash(run.low)}</strong><p>${lowNote}</p>
    </aside></div>
    ${schedule(run)}
    <section class="loStart"><h2>${t('What would you like to test?', 'شنو القرار اللي تبي تجرّبه؟')}</h2>
    <div class="loCases">${choices.map(([name, ic], i) => btn('savedCase-' + i, name, ic, 'border')).join('')}${btn('resume', t('My own decision', 'قرار آخر'), 'next', 'primary')}</div></section>
    ${p.goals?.length ? `<section class="loGoals"><h2>${t('Saved savings goals', 'أهداف الادخار المحفوظة')}</h2><ul>${p.goals.map((goal) => `<li>${cash(fils(goal.target))} · ${t('by', 'قبل')} ${pretty(goal.deadline, true)}</li>`).join('')}</ul></section>` : ''}
    <div class="loBottom">${btn('browse', t('Demos & setup', 'التجارب والإعدادات'), 'spark', 'link')}${btn('forget', t('Remove profile', 'حذف الملف'), '', 'link')}</div>
    <div class="loBottom">${btn('account', t('Cloud account', 'الحساب السحابي'), 'shield', 'link')}</div>
    <p role="status" id="profileStatus"></p></main>`
}
