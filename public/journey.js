import { digits, esc, icon, t } from './ui.js'

const stages = [
  ['choose', () => t('Choose', 'اختر')],
  ['setup', () => t('Set up', 'أعدّ')],
  ['test', () => t('Test', 'جرّب')],
  ['review', () => t('Review', 'راجع')],
]

export function setupJourneyStage(state = {}) {
  if (state.dashboard) return 2
  if (state.working) return state.working.stage === 'explain' ? 3 : 2

  const business = state.business
  if (business?.edit) return business.edit === 'base' ? 1 : 2
  if (business?.kind) return 3
  if (business) return 2

  const decision = state.agent
  if (decision?.answer || decision?.preview || decision?.goalPreview) return 3
  if (decision) return 2

  return state.step === 1 ? 1 : state.step >= 2 ? 2 : 0
}

export function journeyProgress(step = 0) {
  const current = Math.max(0, Math.min(stages.length - 1, Number(step) || 0))
  return `<ol class="quickSteps journeySteps" aria-label="${t('Decision journey progress', 'تقدم رحلة القرار')}">${stages
    .map(
      ([id, label], index) =>
        `<li data-journey-step="${id}" ${index === current ? 'aria-current="step"' : ''} class="${index < current ? 'done' : ''}"><span>${index < current ? icon('check') : digits(index + 1)}</span>${label()}</li>`
    )
    .join('')}</ol>`
}

export function journeyPrompt(step, options = {}) {
  const copy = [
    [
      t('Choose your starting point', 'اختر نقطة البداية'),
      t(
        'Try a personal or company example, or start with your own figures.',
        'جرّب مثالًا شخصيًا أو للشركة، أو ابدأ بأرقامك.'
      ),
    ],
    [
      t('Build a clear starting picture', 'أنشئ صورة واضحة للبداية'),
      t(
        'Review the starting balance, recurring income and costs, and the reserve you want to protect.',
        'راجع رصيد البداية والدخل والمصاريف المتكررة والاحتياطي الذي تريد الحفاظ عليه.'
      ),
    ],
    [
      options.saved
        ? t('Your baseline is ready', 'خط الأساس جاهز')
        : t('Choose one decision to test', 'اختر قرارًا لاختباره'),
      options.saved
        ? t(
            'Use a suggested case or your own decision. Your saved profile remains the starting point.',
            'اختر حالة مقترحة أو قرارك الخاص. سيبقى ملفك المحفوظ نقطة البداية.'
          )
        : t(
            'Describe the change you are considering. Your starting figures stay unchanged until you review the result.',
            'اكتب التغيير الذي تفكر فيه. تبقى أرقام البداية كما هي حتى تراجع النتيجة.'
          ),
    ],
    [
      t('Review the impact before applying', 'راجع الأثر قبل التطبيق'),
      t(
        'Compare the baseline with the tested change, including the lowest balance and reserve impact.',
        'قارن خط الأساس بالتغيير المختبر، بما في ذلك أدنى رصيد وأثره على الاحتياطي.'
      ),
    ],
  ][Math.max(0, Math.min(3, Number(step) || 0))]
  const current = Math.max(0, Math.min(3, Number(step) || 0))
  return `<aside class="journeyPrompt" data-journey-current="${stages[current][0]}" aria-label="${t('Your next step', 'خطوتك التالية')}"><div class="journeyPromptLabel">${icon('flow')}<span>${t('YOUR DECISION JOURNEY', 'رحلة قرارك')}</span><b>${t('STEP', 'الخطوة')} ${digits(current + 1)} / ${digits(4)}</b></div><div><h2>${esc(options.title || copy[0])}</h2><p>${esc(options.description || copy[1])}</p></div></aside>`
}

export function journeyPanel(step, options = {}) {
  return `<section class="decisionJourney" aria-label="${t('Decision journey', 'رحلة القرار')}">${journeyProgress(step)}${journeyPrompt(step, options)}</section>`
}
