import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ProviderButtons } from './ProviderButtons'
import back from '../../assets/account/back.svg'
import changedBadge from '../../assets/account/changed-badge.svg'
import recoveredBadge from '../../assets/account/recovered-badge.svg'
import { useAuthService } from './AuthServiceContext'
import { useAuthTask } from './useAuthTask'
import { AuthNotice, AuthToast } from './AuthNotice'
import { authFailure } from './authNotices'
import type { AuthNoticeKind, AuthToastKind } from './authNotices'
import type { AuthProvider } from './authService'
import { EmailVerification } from './EmailVerification'
import { AccountField } from './AccountField'
import { PendingLabel } from './PendingLabel'
import { useSheetMotion } from '../../components/ProgramSheet/useSheetMotion'
import motion from '../../components/ProgramSheet/sheetMotion.module.css'
import { handleDialogKey } from './dialogKeyboard'
import styles from './AccountAccess.module.css'
import { passwordRules, isValidPassword } from './passwordRules'

export type AccessView = 'signin' | 'recovery' | 'sent' | 'reset' | 'changed' | 'verifyEmail' | 'verifyResult'
type Destination = AccessView | 'signup' | 'profile' | 'welcome'
type Navigate = (to: Destination, token?: string) => void

function Providers({ recovery, pending, onProvider }: { recovery: boolean; pending: boolean; onProvider: (provider: AuthProvider) => void }) {
  const action = recovery ? 'بازیابی' : 'ورود'
  return (
    <>
      <div className={styles.divider}>{recovery ? 'یا بازیابی از طریق حساب دیگر' : 'یا'}</div>
      <ProviderButtons className={styles.providers} pending={pending} onProvider={onProvider} action={action} />
    </>
  )
}

type Mode = 'signin' | 'recovery' | 'reset'
type Errors = Partial<Record<'email' | 'password' | 'confirmation', string>>

function AccessForm({ mode, covered, token, initialEmail, onRequest, onNavigate, onVerificationRequired, toast }: {
  mode: Mode
  covered: boolean
  token: string
  initialEmail?: string
  onRequest: (email: string, token?: string) => void
  onNavigate: Navigate
  onVerificationRequired: (email: string) => void
  toast?: AuthToastKind
}) {
  const service = useAuthService()
  const task = useAuthTask()
  const formRef = useRef<HTMLFormElement>(null)
  const [feedback, setFeedback] = useState<{notice?: AuthNoticeKind; toast?: AuthToastKind}>({})
  const [provider, setProvider] = useState<AuthProvider>('google')
  async function providerLogin(selected: AuthProvider) {
    setProvider(selected); setFeedback({})
    const result = await task.run(signal => service.signInWithProvider(selected, signal))
    if (!result) return
    if (result.ok) onNavigate('profile')
    else setFeedback(authFailure(result.error.code, 'signin'))
  }
  const title = useRef<HTMLHeadingElement>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [password, setPassword] = useState('')
  const reset = mode === 'reset'
  const signin = mode === 'signin'
  const recovery = mode === 'recovery'
  const expired = reset && !covered && !service.recoveryLinkAvailable(token)

  useEffect(() => {
    if (!covered) title.current?.focus({ preventScroll: true })
  }, [covered])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const secret = String(data.get('password') ?? '')
    const next: Errors = {}
    if (!reset) {
      const field = form.elements.namedItem('email')
      if (!(field instanceof HTMLInputElement) || !field.validity.valid) next.email = 'ایمیل معتبر وارد کنید.'
    }
    if (signin && !secret) next.password = 'رمز عبور را وارد کنید.'
    if (reset) {
      if (!isValidPassword(secret)) next.password = 'رمز عبور همهٔ شروط را برآورده نمی‌کند.'
      if (!data.get('confirmation') || data.get('confirmation') !== secret) next.confirmation = 'تکرار رمز عبور یکسان نیست.'
    }
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      const field = form.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    setFeedback({})
    if (recovery) {
      const result = await task.run(signal => service.requestRecovery(email, signal))
      if (!result) return
      if (result.ok) onRequest(email, result.value.demoToken)
      else setFeedback(authFailure(result.error.code, 'recovery'))
    } else if (signin) {
      const result = await task.run(signal => service.signIn({ email, password: secret }, signal))
      if (!result) return
      if (result.ok) onNavigate('profile')
      else if (result.error.code === 'email-unverified') onVerificationRequired(email)
      else setFeedback(authFailure(result.error.code, 'signin'))
    } else {
      const result = await task.run(signal => service.resetPassword(token, secret, signal))
      if (!result) return
      if (result.ok) onNavigate('changed')
      else if (result.error.code === 'invalid-recovery') setFeedback({notice:'expired-link'})
      else setFeedback(authFailure(result.error.code, 'reset'))
    }
  }

  return (
    <>
    <section className={styles.screen} data-mode={mode} data-auth-toast={feedback.toast ?? toast} inert={covered || Boolean(feedback.notice)}>
      <button type="button" className={styles.back} aria-label="بازگشت"
        onClick={() => onNavigate(signin ? 'welcome' : reset ? 'recovery' : 'signin')}>
        <img src={back} alt="" width="10" height="16" />
      </button>
      <header className={styles.header}>
        <h1 ref={title} tabIndex={-1}>
          {expired ? 'لینک بازیابی معتبر نیست.' : signin ? 'ورود به حساب' : recovery ? 'بازیابی رمز عبور' : 'ایجاد رمز عبور جدید'}
        </h1>
        {!expired && (
          <p>
            {signin ? 'برای ادامه، وارد حساب کاربری خود شوید.' : recovery
              ? 'برای دریافت لینک بازیابی، ایمیل مرتبط با حساب خود را وارد کنید.'
              : 'رمز عبور جدید باید حداقل ۸ کاراکتر داشته باشد و ترکیبی از حروف، عدد و علامت باشد.'}
          </p>
        )}
      </header>
      {expired ? (
        <button type="button" className={styles.primary} onClick={() => onNavigate('recovery')}>درخواست لینک بازیابی</button>
      ) : (
        <form ref={formRef} className={styles.form} noValidate onSubmit={submit} aria-busy={task.pending}
          onChange={({ target }) => {
            if (!(target instanceof HTMLInputElement)) return
            setFeedback({})
            if (target.name === 'password') setPassword(target.value)
            if (errors[target.name as keyof Errors]) {
              setErrors(previous => ({ ...previous, [target.name]: undefined }))
            }
          }}>
          {!reset && <AccountField disabled={task.pending} name="email" label="ایمیل" type="email" autoComplete="email" error={errors.email} defaultValue={initialEmail} />}
          {!recovery && <AccountField disabled={task.pending} name="password" label={reset ? 'رمز عبور جدید' : 'رمز عبور'} type="password"
            autoComplete={reset ? 'new-password' : 'current-password'} leadingEye={reset} error={errors.password} />}
          {reset && (
            <>
              <AccountField disabled={task.pending} name="confirmation" label="تکرار رمز عبور جدید" type="password"
                autoComplete="new-password" leadingEye error={errors.confirmation} />
              <section className={styles.conditions} aria-label="شرایط رمز عبور">
                <h2>شرایط رمز عبور:</h2>
                <ul>
                  {passwordRules.map(({ title, matches }) => <li key={title} data-met={matches(password)}>{title}</li>)}
                </ul>
              </section>
            </>
          )}
          {signin && <button className={styles.textButton} type="button" onClick={() => onNavigate('recovery')}>رمز عبور را فراموش کرده‌اید؟</button>}
          <button type="submit" aria-label={task.pending ? signin ? 'در حال ورود…' : recovery ? 'در حال ارسال…' : 'در حال تغییر رمز…' : undefined} disabled={task.pending} className={styles.primary}>{task.pending ? <PendingLabel>{signin ? 'در حال ورود' : recovery ? 'در حال ارسال' : 'در حال تغییر رمز'}</PendingLabel> : signin ? 'ورود به حساب' : recovery ? 'ارسال لینک بازیابی' : 'تغییر رمز عبور'}</button>
          {recovery && <button className={styles.outline} type="button" onClick={() => onNavigate('signin')}>بازگشت به ورود</button>}
        </form>
      )}
      {!reset && <Providers recovery={recovery} pending={task.pending} onProvider={selected => void providerLogin(selected)} />}
      {signin && <p className={styles.note}>حساب کاربری ندارید؟ <button className={styles.textButton} type="button" onClick={() => onNavigate('signup')}>ثبت نام کنید.</button></p>}
      {recovery && <p className={styles.note}>اگر حساب خود را با گوگل، اپل یا شمارهٔ گوشی‌تان ساخته‌اید، برای ورود از همان روش استفاده کنید.</p>}
    </section>
    {feedback.toast && <AuthToast kind={feedback.toast} />}
    {feedback.notice && <AuthNotice kind={feedback.notice} onClose={() => setFeedback({})}
      onSecondary={() => { const kind = feedback.notice; setFeedback({}); if (kind === 'expired-link' || kind === 'invalid-credentials' || kind === 'reset-failed') onNavigate('recovery'); else if (kind === 'recovery-failed') onNavigate('signin'); else requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="email"]')?.focus()) }}
      onPrimary={() => { const kind = feedback.notice; setFeedback({}); if (kind === 'expired-link') onNavigate('recovery'); else if (kind === 'invalid-credentials') requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="password"]')?.focus()); else if (kind === 'provider-failed') void providerLogin(provider); else formRef.current?.requestSubmit() }} />}
    </>
  )
}

function RecoverySheet({ sent, link, onNavigate, onResend, pending }: {
  sent: boolean
  link?: string
  onNavigate: Navigate
  onResend: () => void
  pending: boolean
}) {
  const { backdrop, panel, closing, exit } = useSheetMotion()
  const title = useRef<HTMLHeadingElement>(null)
  const leave = () => exit(() => onNavigate(sent ? 'recovery' : 'signin'))

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={styles.overlay + ' ' + motion.overlay} data-motion={closing ? 'closing' : undefined}>
      <div ref={backdrop} className={motion.backdrop} aria-hidden="true" />
      <section ref={panel} inert={closing} className={styles.sheet + ' ' + motion.panel} data-sent={sent} role="dialog" aria-modal="true" aria-labelledby="access-sheet-title"
        onKeyDown={(event) => handleDialogKey(event, leave)}>
        <span className={styles.handle} aria-hidden="true" />
        <img className={styles.badge} src={sent ? recoveredBadge : changedBadge} width="68" height="68" alt="" />
        <h1 id="access-sheet-title" ref={title} tabIndex={-1}>
          {sent ? 'لینک بازیابی ارسال شد.' : 'رمز عبور شما با موفقیت تغییر کرد.'}
        </h1>
        <p>{sent ? 'لینک بازیابی رمز عبور به ایمیل شما ارسال شد. لطفاً صندوق ورودی خود را بررسی کنید و روی لینک موجود کلیک نمایید.'
          : 'اکنون می‌توانید با رمز عبور جدید وارد حساب خود شوید.'}</p>
        <div className={styles.sheetActions}>
          {sent ? (
            <>
              <button className={styles.primary} disabled={pending} type="button" onClick={onResend}>{pending ? 'در حال ارسال…' : 'ارسال مجدد لینک'}</button>
              <button className={styles.outline} type="button" onClick={leave}>ویرایش ایمیل</button>
            </>
          ) : <button className={styles.primary} type="button" onClick={leave}>ورود به حساب</button>}
        </div>
        {sent && link && <button className={styles.demoLink} type="button" onClick={() => exit(() => onNavigate('reset', link))}>باز کردن لینک آزمایشی</button>}
      </section>
    </div>
  )
}

export function AccountAccess({ view, token, onNavigate, verificationEmail, onVerificationRequired }: { view: AccessView; token: string; onNavigate: Navigate; verificationEmail: string; onVerificationRequired: (email: string) => void }) {
  const service = useAuthService()
  const resendTask = useAuthTask()
  const [request, setRequest] = useState<{ email: string; token?: string }>()
  const [feedback, setFeedback] = useState<{notice?: AuthNoticeKind; toast?: AuthToastKind}>({})
  const sent = view === 'sent', changed = view === 'changed'
  if (view === 'verifyEmail' || view === 'verifyResult') return <EmailVerification token={token} email={verificationEmail} verify={view === 'verifyResult'} onNavigate={onNavigate} />
  const mode: Mode = sent ? 'recovery' : changed ? 'reset' : view
  async function resend() {
    if (!request) { onNavigate('recovery'); return }
    const result = await resendTask.run(signal => service.requestRecovery(request.email, signal))
    if (!result) return
    if (result.ok) {
      setRequest({ email: request.email, token: result.value.demoToken })
      setFeedback({ toast: 'resent' })
    } else setFeedback(authFailure(result.error.code, 'recovery'))
    onNavigate('recovery')
  }
  return <>
    <AccessForm key={changed ? 'changed-backdrop' : mode} mode={mode} covered={sent || changed || Boolean(feedback.notice)} token={token}
      initialEmail={request?.email} toast={feedback.toast} onRequest={(email, demoToken) => { setRequest({ email, token: demoToken }); setFeedback({}); onNavigate('sent') }} onNavigate={onNavigate} onVerificationRequired={onVerificationRequired} />
    {(sent || changed) && <RecoverySheet key={view} pending={resendTask.pending} sent={sent} link={request?.token && service.recoveryLinkAvailable(request.token) ? request.token : undefined}
      onNavigate={onNavigate} onResend={() => void resend()} />}
    {feedback.toast && <AuthToast kind={feedback.toast} />}
    {feedback.notice && <AuthNotice kind={feedback.notice} pending={resendTask.pending} onClose={() => setFeedback({})} onPrimary={() => { setFeedback({}); void resend() }} onSecondary={() => { setFeedback({}); onNavigate('signin') }} />}
  </>
}
