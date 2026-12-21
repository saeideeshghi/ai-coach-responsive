export type HomePreparation = 'confirmed' | 'slow' | 'not-ready' | 'ready'
export type HomeFeedback = { id: string; actionId: string }
export type HomeSnapshot = {
 preparation?: HomePreparation
 sessionExpired?: boolean
 unavailable?: boolean
 feedback?: HomeFeedback
 unreadCount?: number
}
/** The adapter owns networking and authoritative cached program/action updates.
 * These notices never grant access or create a payment. Unread counts are opt-in;
 * undefined preserves the approved default dot. */
export interface HomeService {
 waitForProgram?(signal:AbortSignal):Promise<void>
 load(signal: AbortSignal): Promise<HomeSnapshot>
 checkPreparation(signal: AbortSignal): Promise<HomeSnapshot>
 subscribe?(listener:(snapshot:HomeSnapshot)=>void):()=>void
 acknowledgeFeedback?(id:string,signal:AbortSignal):Promise<void>
}
