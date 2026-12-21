import { useEffect, useId, useRef } from 'react'
import { useSheetMotion } from '../../components/ProgramSheet/useSheetMotion'
import motion from '../../components/ProgramSheet/sheetMotion.module.css'
import { ProgramChevron } from '../../components/ProgramChevron'
import { handleDialogKey } from './dialogKeyboard'
import { authNotices, authToasts } from './authNotices'
import type { AuthNoticeKind, AuthToastKind } from './authNotices'
import styles from './AuthNotice.module.css'

export function AuthToast({ kind }: { kind: AuthToastKind }) {
 const copy = authToasts[kind]
 return <aside className={styles.toast} data-auth-toast={kind} data-success={'success' in copy || undefined} role={'success' in copy ? 'status' : 'alert'}><strong>{copy.title}</strong><p>{copy.description}</p></aside>
}

export function AuthNotice({ kind, onPrimary, onSecondary, onClose, pending = false, keepOpenOnPrimary = false }: {
 kind: AuthNoticeKind; onPrimary: () => void; onSecondary?: () => void; onClose: () => void; pending?: boolean; keepOpenOnPrimary?: boolean
}) {
 const copy = authNotices[kind]
 const id = useId(), heading = useRef<HTMLHeadingElement>(null)
 const returnFocus = useRef(document.activeElement)
 const { panel, backdrop, closing, exit } = useSheetMotion()
 useEffect(() => {
  heading.current?.focus({ preventScroll: true })
  const target = returnFocus.current
  return () => { if (target instanceof HTMLElement && target.isConnected) target.focus({ preventScroll: true }) }
 }, [])
 return <div className={styles.overlay + ' ' + motion.overlay} data-blurred={'blurred' in copy || undefined} data-motion={closing ? 'closing' : undefined}>
  <div ref={backdrop} className={motion.backdrop} aria-hidden="true" />
  <section ref={panel} className={styles.panel + ' ' + motion.panel} inert={closing} role="dialog" aria-modal="true" aria-labelledby={id} aria-describedby={id+'-copy'} data-auth-notice={kind} aria-busy={pending}
   onKeyDown={event => handleDialogKey(event, () => { if (!pending) exit(onClose) })}>
   <span className={styles.handle} aria-hidden="true" />
   <span className={styles.badge} aria-hidden="true"><svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {'success' in copy ? <path d="m7 18 7 7L28 10" /> : <><path d="M17 3 32 30H2L17 3Z" /><path d="M17 12v8m0 5h.01" /></>}
   </svg></span>
   <h2 id={id} ref={heading} tabIndex={-1}>{copy.title}</h2><p id={id+'-copy'}>{copy.description}</p>
   <div className={styles.actions}>
    <button type="button" disabled={pending} onClick={() => keepOpenOnPrimary ? onPrimary() : exit(onPrimary)}>{copy.primary}<ProgramChevron /></button>
    {'secondary' in copy && <button type="button" disabled={pending} onClick={() => exit(onSecondary ?? onClose)}>{copy.secondary}</button>}
   </div>
  </section>
 </div>
}
