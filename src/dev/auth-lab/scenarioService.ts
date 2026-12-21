import { demoAuthService } from '../../fixtures/authService'
import type { AuthErrorCode, AuthResult, AuthService } from '../../features/account/authService'
import type { AuthCaseId } from './cases'
export type AuthOperation = 'signUp' | 'signIn' | 'requestRecovery' | 'resetPassword' | 'signInWithProvider' | 'requestVerification' | 'verifyEmail'
const outcomes: Partial<Record<AuthCaseId, [AuthOperation, AuthErrorCode]>> = {
 A13:['resetPassword','invalid-recovery'],
 A07:['signUp','duplicate-email'], A10:['signIn','invalid-credentials'],
 A19a:['signUp','unavailable'], A19b:['signIn','unavailable'], A19c:['requestRecovery','unavailable'], A19d:['resetPassword','unavailable'],
 A20:['signIn','rate-limited'], A21:['signInWithProvider','cancelled'], A22:['signInWithProvider','provider-failed'],
}
const pending: Partial<Record<AuthCaseId, AuthOperation>> = {A18a:'signUp',A18b:'signIn',A18c:'requestRecovery',A18d:'resetPassword'}
export function createScenarioService(id: AuthCaseId) {
 const calls: AuthOperation[] = []
 const counts = new Map<AuthOperation, number>()
 async function invoke<T>(operation: AuthOperation, signal: AbortSignal, real: () => Promise<AuthResult<T>>): Promise<AuthResult<T>> {
  calls.push(operation)
  const count = (counts.get(operation) ?? 0) + 1; counts.set(operation,count)
  if (pending[id] === operation) return new Promise((_,reject) => {
   if (signal.aborted) reject(signal.reason)
   else signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
  })
  await new Promise<void>((resolve,reject) => {
   if(signal.aborted){reject(signal.reason);return}
   const stop=()=>{clearTimeout(timer);reject(signal.reason)}
   const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},180)
   signal.addEventListener('abort',stop,{once:true})
  })
  if(outcomes[id]?.[0] === operation && count === 1) return {ok:false,error:{code:outcomes[id][1]}}
  return real()
 }
 const service: AuthService = {
  ...demoAuthService,
  capabilities:{providerStatus:id.startsWith('A17')?'unavailable':undefined,providers:['A21','A22'].includes(id)?['google','apple']:[],emailVerification:id.startsWith('A23')},
  signUp:(input,signal)=>invoke('signUp',signal,async()=>id.startsWith('A23')?{ok:true,value:{needsEmailVerification:true}}:demoAuthService.signUp(input,signal)),
  signIn:(input,signal)=>invoke('signIn',signal,()=>demoAuthService.signIn(input,signal)),
  requestRecovery:(email,signal)=>invoke('requestRecovery',signal,async()=>{
   if (id === '11' || id === 'A12') return {ok:true,value:{}}
   return demoAuthService.requestRecovery(email,signal)
  }),
  resetPassword:(token,password,signal)=>invoke('resetPassword',signal,()=>demoAuthService.resetPassword(token,password,signal)),
  signInWithProvider:(_provider,signal)=>invoke('signInWithProvider',signal,async()=>({ok:true,value:undefined})),
  requestVerification:(_email,signal)=>invoke('requestVerification',signal,async()=>({ok:true,value:undefined})),
  verifyEmail:(_token,signal)=>invoke('verifyEmail',signal,async()=>id==='A23c'?{ok:true,value:undefined}:{ok:false,error:{code:'invalid-verification'}}),
 }
 return {service,calls}
}
