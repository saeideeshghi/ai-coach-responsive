export type CoachErrorCode = 'not-found' | 'offline' | 'disconnected' | 'timeout' | 'unavailable' | 'preparing' | 'preparation-failed'
export class CoachError extends Error {
 readonly code: CoachErrorCode
 constructor(code: CoachErrorCode) { super(code); this.name = 'CoachError'; this.code = code }
}
export const coachErrorCode = (error: unknown): CoachErrorCode => error instanceof CoachError ? error.code : 'unavailable'
