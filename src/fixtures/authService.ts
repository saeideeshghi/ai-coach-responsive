import { demoAuth } from './auth'
import type { AuthService, AuthResult } from '../features/account/authService'
const success = (): AuthResult => ({ ok: true, value: undefined })
const failure = (code: 'unavailable' | 'invalid-credentials' | 'invalid-recovery' | 'provider-failed'): AuthResult => ({ ok: false, error: { code } })

export const demoAuthService: AuthService = {
  capabilities: { providers: [], emailVerification: false },
  async signUp(input, signal) {
    if (signal.aborted) throw signal.reason
    return demoAuth.signUp(input.email, input.password)
      ? { ok: true, value: { needsEmailVerification: false } }
      : { ok: false, error: { code: 'duplicate-email' } }
  },
  async signIn(input, signal) {
    if (signal.aborted) throw signal.reason
    return demoAuth.signIn(input.email, input.password) ? success() : failure('invalid-credentials')
  },
  async requestRecovery(email, signal) {
    if (signal.aborted) throw signal.reason
    // Same visible response for known/unknown emails avoids account enumeration.
    return { ok: true, value: { demoToken: demoAuth.requestRecovery(email) } }
  },
  async resetPassword(token, password, signal) {
    if (signal.aborted) throw signal.reason
    return demoAuth.reset(token, password) ? success() : failure('invalid-recovery')
  },
  recoveryLinkAvailable: token => demoAuth.hasToken(token),
  async signInWithProvider() { return failure('provider-failed') },
  async requestVerification() { return failure('unavailable') },
  async verifyEmail() { return { ok: false, error: { code: 'invalid-verification' } } },
}
