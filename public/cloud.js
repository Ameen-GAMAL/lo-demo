import { btn, esc, icon, t } from './ui.js'

const state = {
  configured: false,
  ready: false,
  user: null,
  message: '',
  error: '',
}
let client = null
let onChange = () => {}

const notify = () => onChange()
const fail = (error, fallback = 'cloud') => {
  const code = error?.code || error?.message || ''
  state.error =
    code === 'email_address_invalid'
      ? t('Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صحيحًا.')
      : code === 'over_email_send_rate_limit'
        ? t('Too many sign-in emails. Wait before trying again.', 'أُرسلت رسائل كثيرة. انتظر قبل المحاولة مرة أخرى.')
        : t('Cloud access is unavailable. Your local data is unchanged.', 'التخزين السحابي غير متاح. لم تتغير بياناتك المحلية.')
  state.message = ''
  notify()
  throw Error(fallback)
}

export async function initializeCloud(refresh = () => {}) {
  onChange = refresh
  if (location.protocol === 'file:') return state
  try {
    const response = await fetch('/api/supabase-config', { headers: { Accept: 'application/json' } })
    if (!response.ok) return state
    const config = await response.json()
    if (!config.configured || !window.LOSupabase?.createClient) return state
    client = window.LOSupabase.createClient(config.url, config.publishableKey, {
      auth: { autoRefreshToken: true, detectSessionInUrl: true, persistSession: true },
    })
    state.configured = true
    const { data, error } = await client.auth.getSession()
    if (error) throw error
    state.user = data.session?.user || null
    state.ready = true
    client.auth.onAuthStateChange((_event, session) => {
      state.user = session?.user || null
      state.message = ''
      state.error = ''
      notify()
    })
    notify()
  } catch {
    state.error = t('Cloud access is unavailable. Guest mode still works.', 'التخزين السحابي غير متاح. يظل وضع الضيف متاحًا.')
    notify()
  }
  return state
}

export const cloudState = () => ({ ...state })
export function setCloudMessage(message, error = '') {
  state.message = message
  state.error = error
  notify()
}

export async function sendSignInLink(email) {
  if (!client) throw Error('unconfigured')
  state.error = ''
  state.message = ''
  const { error } = await client.auth.signInWithOtp({
    email: String(email).trim(),
    options: { emailRedirectTo: location.origin + location.pathname },
  })
  if (error) fail(error)
  state.message = t('Check your email for the secure sign-in link.', 'تحقق من بريدك لرابط تسجيل الدخول الآمن.')
  notify()
}

export async function signOutCloud() {
  if (!client) return
  const { error } = await client.auth.signOut()
  if (error) fail(error)
  state.user = null
  state.message = t('Signed out. Local profiles remain on this device.', 'تم تسجيل الخروج. تبقى الملفات المحلية على هذا الجهاز.')
  notify()
}

export async function readCloudProfiles() {
  if (!client || !state.user) throw Error('signed-out')
  const { data, error } = await client
    .from('lo_profiles')
    .select('track,name,profile_data,goal_plans,updated_at')
    .order('track')
  if (error) fail(error)
  return data || []
}

export async function writeCloudProfiles(profiles) {
  if (!client || !state.user) throw Error('signed-out')
  const rows = ['personal', 'company']
    .filter((track) => profiles[track])
    .map((track) => ({
      track,
      name: profiles[track].name,
      profile_data: profiles[track],
      goal_plans: profiles[track].goals || [],
      updated_at: new Date().toISOString(),
    }))
  if (!rows.length) {
    state.message = t('Save a profile on this device before syncing.', 'احفظ ملفًا على هذا الجهاز قبل المزامنة.')
    notify()
    return 0
  }
  const { error } = await client.from('lo_profiles').upsert(rows, { onConflict: 'user_id,track' })
  if (error) fail(error)
  state.message = t('Saved profiles synced to your account.', 'تمت مزامنة الملفات المحفوظة مع حسابك.')
  state.error = ''
  notify()
  return rows.length
}

export async function deleteCloudProfile(track) {
  if (!client || !state.user) return
  const { error } = await client.from('lo_profiles').delete().eq('track', track)
  if (error) fail(error)
}

export function cloudPanel(cloudProfiles = null) {
  if (!state.configured)
    return `<section class="cloudPanel"><p>${icon('shield')}${t('Cloud sign-in is not enabled for this site. You can still use guest mode; your local data is unchanged.', 'تسجيل الدخول السحابي غير مفعّل لهذا الموقع. يمكنك استخدام وضع الضيف، ولن تتغير بياناتك المحلية.')}</p></section>`
  if (!state.user)
    return `<section class="cloudPanel">
      <p>${t('Sign in to sync your saved personal and company profiles, including saved goal schedules. Guest use remains public.', 'سجّل الدخول لمزامنة الملفات الشخصية وملفات الشركة، بما فيها خطط الأهداف المحفوظة. يظل الاستخدام كضيف متاحًا.')}</p>
      <form id="cloudSignIn" class="setupForm"><label>${t('Email address', 'البريد الإلكتروني')}<input name="email" type="email" autocomplete="email" required maxlength="254"></label><div id="cloudError" role="alert" class="amber">${esc(state.error)}</div><button class="primary" type="submit">${t('Email me a sign-in link', 'أرسل رابط تسجيل الدخول')}</button><small>${t('Your setup is stored on this device for up to one hour, then removed after you return.', 'يُحفظ إعدادك على هذا الجهاز لمدة تصل إلى ساعة، ثم يُحذف بعد عودتك.')}</small></form>
      <p role="status" class="mint">${esc(state.message)}</p>
    </section>`
  return `<section class="cloudPanel">
    <p>${icon('check')}${t('Signed in as', 'تم تسجيل الدخول باسم')} <bdi>${esc(state.user.email || '')}</bdi></p>
    <p>${t('Your profiles and saved goal schedules are protected by Supabase Row Level Security.', 'ملفاتك وخطط أهدافك محمية بسياسات أمان Supabase.')}</p>
    <div class="setupActions">${btn('cloudUpload', t('Sync this device to cloud', 'زامن هذا الجهاز مع السحابة'), 'file', 'primary')}${btn('cloudRestore', t('Load cloud profiles', 'حمّل الملفات السحابية'), 'download', 'border')}</div>
    <section class="cloudProfileList" aria-label="${t('Cloud profile copies', 'نسخ الملفات السحابية')}">
      <div class="spread"><h3>${t('Cloud profile copies', 'نسخ الملفات السحابية')}</h3>${btn('cloudManage', t('Refresh', 'تحديث'), 'refresh', 'link')}</div>
      ${
        cloudProfiles === null
          ? `<p>${t('Load the list to manage cloud copies. Removing a profile from this browser does not delete its cloud copy.', 'حمّل القائمة لإدارة النسخ السحابية. حذف ملف من هذا المتصفح لا يحذف نسخته السحابية.')}</p>`
          : cloudProfiles.length
            ? cloudProfiles
                .filter((row) => ['personal', 'company'].includes(row.track))
                .map(
                  (row) => `<div class="cloudProfileRow">
                    <div><strong>${esc(row.name || t('Saved profile', 'ملف محفوظ'))}</strong><small>${row.track === 'company' ? t('Company profile', 'ملف الشركة') : t('Personal profile', 'الملف الشخصي')}</small></div>
                    ${btn('cloudDelete-' + row.track, t('Delete cloud copy', 'حذف النسخة السحابية'), 'close', 'border')}
                  </div>`
                )
                .join('') ||
              `<p>${t('No cloud profiles were found.', 'لم يتم العثور على ملفات سحابية.')}</p>`
            : `<p>${t('No cloud profiles were found.', 'لم يتم العثور على ملفات سحابية.')}</p>`
      }
    </section>
    <div id="cloudError" role="alert" class="amber">${esc(state.error)}</div>
    <p role="status" class="mint">${esc(state.message)}</p>
    ${btn('cloudSignOut', t('Sign out', 'تسجيل الخروج'), 'close', 'link')}
  </section>`
}
