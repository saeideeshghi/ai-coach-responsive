export type ActionView = 'detail' | 'chat' | 'submitted' | 'review' | 'feedback'

export type ActionStatus = 'current' | 'review' | 'revision' | 'approved'

export type ActionProgress = { completed: number; total: number }

export function actionProgress(action: ActionItem, status: ActionStatus, total: number): ActionProgress {
  return { completed: Math.min(total, Math.max(0, action.position - 1 + Number(status === 'approved'))), total }
}

export type ActionRevision = { summary: string; attachmentName?: string; attachmentId?: string }

export type ActionReview = { status: ActionStatus; revised: boolean; version?: string }

export type ActionMessage = { id: string; author: 'coach' | 'user'; text: string; attachment?: boolean; sentAt?: number }

export type ActionItem = {
  id: string
  title: string
  position: number
  system: string
  subsystem: string
  reason: string
  steps: readonly string[]
  output: string
  notes: string
}

export interface ActionService {
  load?(id: string, signal: AbortSignal): Promise<void>
  submitReport?(id: string, revision: ActionSubmission | undefined, request: ActionRequest): Promise<void>
  checkReview?(id: string, signal: AbortSignal): Promise<ActionReview>
  sendMessage?(id: string, text: string, request: ActionRequest): Promise<readonly ActionMessage[]>
  retryReply?(id: string, signal: AbortSignal): Promise<readonly ActionMessage[]>
  upload?(id: string, file: File, request: ActionRequest): Promise<ActionAttachment>
  download?(id: string, signal: AbortSignal): Promise<Blob>
  maxAttachmentBytes?: number
  read(id: string): ActionReview
  check(id: string): ActionReview
  submit(id: string, revision?: ActionRevision): void
  messages(id: string): readonly ActionMessage[]
  send(id: string, text: string): readonly ActionMessage[]
}

/** The adapter hydrates the synchronous cache only after an accepted response.
 * Backends must enforce access, expected versions and operationId idempotency. */
// File bytes are transient; persist only the accepted attachment ID/name.
export type ActionSubmission = ActionRevision & { attachment?: File }
export type ActionRequest = { signal: AbortSignal; operationId: string; version?: string }
export type ActionAttachment = { id: string; name: string }
export type ActionErrorCode = 'connection' | 'denied' | 'not-found' | 'conflict' | 'status-changed' | 'status-failed' | 'review-waiting' | 'reply-failed' | 'file-unreadable'
export class ActionError extends Error {
  readonly code:ActionErrorCode
  constructor(code: ActionErrorCode) { super(code); this.code=code; this.name = 'ActionError' }
}
