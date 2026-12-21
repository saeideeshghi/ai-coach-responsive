export type AuthErrorCode = 'duplicate-email' | 'invalid-credentials' | 'unavailable' | 'invalid-recovery' | 'rate-limited' | 'cancelled' | 'provider-failed' | 'email-unverified' | 'invalid-verification'
export type AuthResult<T = undefined> = { ok: true; value: T } | { ok: false; error: { code: AuthErrorCode; retryAfterSeconds?: number } }
export type AuthProvider = 'google' | 'apple'
export type SignUpInput = { firstName: string; lastName: string; email: string; password: string; termsAccepted: true }

/** Adapters normalize server/provider errors here; UI never renders raw server text.
 * Tokens/passwords are not persisted by this contract. The adapter owns networking,
 * timeout and server-side authorization; AbortSignal cancels abandoned requests.
 */
export interface AuthService {
  capabilities: { providers: readonly AuthProvider[]; providerStatus?: 'unavailable'; emailVerification: boolean }
  signUp(input: SignUpInput, signal: AbortSignal): Promise<AuthResult<{ needsEmailVerification: boolean }>>
  signIn(input: { email: string; password: string }, signal: AbortSignal): Promise<AuthResult>
  requestRecovery(email: string, signal: AbortSignal): Promise<AuthResult<{ demoToken?: string }>>
  resetPassword(token: string, password: string, signal: AbortSignal): Promise<AuthResult>
  recoveryLinkAvailable(token: string): boolean
  signInWithProvider(provider: AuthProvider, signal: AbortSignal): Promise<AuthResult>
  requestVerification(email: string, signal: AbortSignal): Promise<AuthResult>
  verifyEmail(token: string, signal: AbortSignal): Promise<AuthResult>
}
