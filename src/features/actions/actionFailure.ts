import { ActionError } from './action'
import type { ActionNoticeKind } from './actionNotices'
export function actionFailure(error: unknown, fallback: ActionNoticeKind): ActionNoticeKind {
 if(error instanceof ActionError && error.code!=='file-unreadable')return error.code
 return fallback
}
