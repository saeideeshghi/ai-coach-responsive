import { hasAnswer, loadDraftState, questions, storeDraft } from '../features/profile/profileDraft'
import type { ProfileService } from '../features/profile/profileService'

export const demoProfileService: ProfileService = {
 loadDraft: loadDraftState,
 async saveDraft(draft, signal) {
  signal.throwIfAborted()
  return storeDraft(draft) ? { ok: true } : { ok: false, error: 'unavailable' }
 },
 async submit(draft, signal) {
  signal.throwIfAborted()
  if (!questions.every((_, index) => hasAnswer(draft, index + 1))) return { ok: false, error: 'incomplete' }
  storeDraft(draft)
  // Demo boundary only; successful completion does not imply server authorization.
  return { ok: true }
 },
}
