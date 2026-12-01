export type ActionView = 'detail' | 'chat' | 'submitted' | 'review' | 'feedback'

export type ActionStatus = 'current' | 'review' | 'revision' | 'approved'

export type ActionProgress = { completed: number; total: number }

export function actionProgress(action: ActionItem, status: ActionStatus, total: number): ActionProgress {
  return { completed: Math.min(total, Math.max(0, action.position - 1 + Number(status === 'approved'))), total }
}

export type ActionRevision = { summary: string; attachmentName?: string }

export type ActionReview = { status: ActionStatus; revised: boolean }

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
  read(id: string): ActionReview
  check(id: string): ActionReview
  submit(id: string, revision?: ActionRevision): void
  messages(id: string): readonly ActionMessage[]
  send(id: string, text: string): readonly ActionMessage[]
}
