import { sessionStore } from '../lib/sessionStore'
const completionKey = 'raya-demo-coach-completed'

export const demoSessionId = 'demo'

export function isDemoSessionComplete() {
  return sessionStore.getItem(completionKey) === '1'
}

export function markDemoSessionComplete() {
  sessionStore.setItem(completionKey, '1')
}

function correctionKey(sessionId: string) {
  return 'raya-demo-summary-correction:' + sessionId
}

export function readDemoCorrection(sessionId: string) {
  return sessionStore.getItem(correctionKey(sessionId)) ?? ''
}

export function storeDemoCorrection(sessionId: string, note: string) {
  sessionStore.setItem(correctionKey(sessionId), note)
}

