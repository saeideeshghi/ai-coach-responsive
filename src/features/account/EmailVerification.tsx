import { useEffect, useState } from 'react'
import { SignupPage } from './SignupPage'
import { AuthNotice, AuthToast } from './AuthNotice'
import type { AuthNoticeKind, AuthToastKind } from './authNotices'
import { useAuthService } from './AuthServiceContext'
import { useAuthTask } from './useAuthTask'

export function EmailVerification({ token, email, verify, onNavigate }: { token: string; email: string; verify: boolean; onNavigate: (target: 'signup' | 'profile' | 'verifyEmail') => void }) {
 const service = useAuthService(), { run, pending } = useAuthTask()
 const [kind, setKind] = useState<AuthNoticeKind>('email-unverified')
 const [toast, setToast] = useState<AuthToastKind>()
 useEffect(() => {
  if (!verify) return
  void run(signal => service.verifyEmail(token, signal)).then(result => {
   if (result) setKind(result.ok ? 'email-verified' : 'invalid-verification')
  })
 }, [verify, token, service, run])
 async function resend() {
  if (!email) { onNavigate('signup'); return }
  const result = await run(signal => service.requestVerification(email, signal))
  if (!result) return
  if (result.ok) { setKind('email-unverified'); setToast('resent') }
  else if (result.error.code === 'rate-limited') setToast('rate-limited')
  else setKind('recovery-failed')
 }
 return <>
  <SignupPage covered onBack={() => onNavigate('signup')} onSignin={() => onNavigate('signup')} onVerified={() => {}} onProviderVerified={() => {}} onVerificationRequired={() => {}} />
  <AuthNotice kind={kind} pending={pending} keepOpenOnPrimary={kind !== 'email-verified'} onClose={() => onNavigate('signup')} onSecondary={() => onNavigate('signup')}
   onPrimary={() => { if (kind === 'email-verified') onNavigate('profile'); else void resend() }} />
  {toast && <AuthToast kind={toast} />}
 </>
}
