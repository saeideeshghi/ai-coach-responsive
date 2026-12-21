import { createContext, useContext } from 'react'
import type { ProfileDraft } from './profileDraft'

export type ProfileResult = { ok: true } | { ok: false; error: 'unavailable' | 'incomplete' }
/** Local draft persistence and final submission are independent operations.
 * A backend adapter owns HTTP, timeouts, authorization and server validation. */
export interface ProfileService {
 loadDraft(): { draft: ProfileDraft; unavailable: boolean }
 saveDraft(draft: ProfileDraft, signal: AbortSignal): Promise<ProfileResult>
 submit(draft: ProfileDraft, signal: AbortSignal): Promise<ProfileResult>
}
export const ProfileServiceContext = createContext<ProfileService | null>(null)
export function useProfileService() {
 const service = useContext(ProfileServiceContext)
 if (!service) throw new Error('ProfileService is missing')
 return service
}
