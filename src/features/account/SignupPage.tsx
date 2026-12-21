import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ProviderButtons } from './ProviderButtons'
import back from '../../assets/account/back.svg'
import { AccountField } from './AccountField'
import { PendingLabel } from './PendingLabel'
import { checkSignup } from './signupValidation'
import type { SignupErrors } from './signupValidation'
import styles from './SignupPage.module.css'
import { useAuthService } from './AuthServiceContext'
import { useAuthTask } from './useAuthTask'
import { AuthNotice, AuthToast } from './AuthNotice'
import { authFailure } from './authNotices'
import type { AuthNoticeKind, AuthToastKind } from './authNotices'
import type { AuthProvider } from './authService'
import { passwordGuidance } from './passwordRules'

export function SignupPage({ onBack, onVerified, onSignin, covered, onVerificationRequired, onProviderVerified }: {
  onBack: () => void
  onVerified: () => void
  onVerificationRequired: (email: string) => void
  onProviderVerified: () => void
  onSignin: () => void
  covered: boolean
}) {
  const service = useAuthService()
  const task = useAuthTask()
  const formRef = useRef<HTMLFormElement>(null)
  const [feedback, setFeedback] = useState<{notice?: AuthNoticeKind; toast?: AuthToastKind}>({})
  const [provider, setProvider] = useState<AuthProvider>('google')
  async function providerLogin(selected: AuthProvider) {
    setProvider(selected)
    setFeedback({})
    const result = await task.run(signal => service.signInWithProvider(selected, signal))
    if (!result) return
    if (result.ok) onProviderVerified()
    else setFeedback(authFailure(result.error.code, 'signup'))
  }
  const title = useRef<HTMLHeadingElement>(null)
  const hintId = useId()
  const termsErrorId = useId()
  const [errors, setErrors] = useState<SignupErrors>({})

  useEffect(() => {
    if (!covered) title.current?.focus({ preventScroll: true })
  }, [covered])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const next = checkSignup(form)
    const firstError = Object.keys(next)[0]
    setErrors(next)
    if (firstError) {
      const field = form.elements.namedItem(firstError)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    const data = new FormData(form)
    setFeedback({})
    const email = String(data.get('email')).trim()
    const result = await task.run(signal => service.signUp({ firstName: String(data.get('firstName')).trim(), lastName: String(data.get('lastName')).trim(), email, password: String(data.get('password')), termsAccepted: true }, signal))
    if (!result) return
    if (result.ok) {
      if (result.value.needsEmailVerification) onVerificationRequired(email)
      else onVerified()
    } else if (result.error.code === 'duplicate-email') {
      setErrors({ email: 'با این ایمیل قبلاً حساب ساخته شده است.' })
      form.querySelector<HTMLInputElement>('[name="email"]')?.focus()
    } else setFeedback(authFailure(result.error.code, 'signup'))
  }

  return (
    <>
    <section className={styles.screen} aria-labelledby="signup-title" inert={covered || Boolean(feedback.notice)}>
      <button className={styles.back} type="button" onClick={onBack} aria-label="بازگشت">
        <img src={back} alt="" width="10" height="16" />
      </button>
      <header className={styles.header}>
        <h1 id="signup-title" ref={title} tabIndex={-1}>ساخت حساب کاربری</h1>
        <p>با ایجاد حساب، مسیر رشد کسب‌وکار خود را آغاز کنید.</p>
      </header>

      <form ref={formRef} className={styles.form} noValidate onSubmit={submit} aria-busy={task.pending}
        onChange={(event) => {
          setFeedback({})
          const field = event.target
          if (!(field instanceof HTMLInputElement)) return
          if (field.name in errors) {
            setErrors((previous) => ({ ...previous, [field.name]: undefined }))
          }
        }}
      >
        <div className={styles.fields}>
          <div className={styles.names}>
            <AccountField disabled={task.pending} name="firstName" label="نام" type="text" autoComplete="given-name" error={errors.firstName} />
            <AccountField disabled={task.pending} name="lastName" label="نام خانوادگی" type="text" autoComplete="family-name" error={errors.lastName} />
          </div>
          <AccountField disabled={task.pending} name="email" label="ایمیل" type="email" autoComplete="email" error={errors.email} />
          <AccountField disabled={task.pending} name="password" label="رمز عبور" type="password" autoComplete="new-password" error={errors.password} hintId={hintId} />
          <AccountField disabled={task.pending} name="confirmation" label="تکرار رمز عبور" type="password" autoComplete="new-password" error={errors.confirmation} />
        </div>

        <p className={styles.hint} id={hintId}>{passwordGuidance}</p>

        <label className={styles.terms}>
          <input type="checkbox" disabled={task.pending} name="terms" required
            aria-invalid={Boolean(errors.terms)}
            aria-describedby={errors.terms ? termsErrorId : undefined}
          />
          <span>
            با ایجاد حساب، <span className={styles.highlight}>شرایط استفاده</span> و{' '}
            <span className={styles.highlight}>حریم خصوصی</span> را می‌پذیرم.
          </span>
        </label>
        {errors.terms && <p className={styles.error} id={termsErrorId}>{errors.terms}</p>}

        <button className={styles.submit} type="submit" aria-label={task.pending ? 'در حال ساخت حساب…' : undefined} disabled={task.pending}>{task.pending ? <PendingLabel>در حال ساخت حساب</PendingLabel> : 'ساخت حساب کاربری'}</button>
      </form>

      <div className={styles.divider}>یا</div>
      <ProviderButtons className={styles.providers} pending={task.pending} onProvider={providerLogin} />
      <p className={styles.signin}>
        از قبل حساب دارید؟ <button type="button" onClick={onSignin}>ورود به حساب</button>
      </p>
    </section>
    {feedback.toast && <AuthToast kind={feedback.toast} />}
    {feedback.notice && <AuthNotice kind={feedback.notice} onClose={() => setFeedback({})} onSecondary={() => { setFeedback({}); formRef.current?.querySelector<HTMLInputElement>('[name="email"]')?.focus() }}
      onPrimary={() => { const kind = feedback.notice; setFeedback({}); if (kind === 'provider-failed') void providerLogin(provider); else formRef.current?.requestSubmit() }} />}
    </>
  )
}
