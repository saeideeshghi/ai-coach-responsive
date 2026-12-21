import { useEffect, useRef } from 'react'
import { ProgramChevron } from '../../components/ProgramChevron'
import { TypingDots } from '../../components/TypingDots/TypingDots'
import { handleDialogKey } from '../account/dialogKeyboard'
import { useWideLayout } from '../../app/useWideLayout'
import { coachNotices } from './coachNoticeCopy'
import type { CoachNoticeKind } from './coachNoticeCopy'
import styles from './CoachNotice.module.css'

export function CoachNotice({kind,onPrimary,onSecondary,onClose}:{kind:CoachNoticeKind;onPrimary?:()=>void;onSecondary?:()=>void;onClose?:()=>void}) {
 const copy=coachNotices[kind],wide=useWideLayout(),heading=useRef<HTMLHeadingElement>(null)
 const waiting='waiting' in copy,toast='toast' in copy
 useEffect(()=>{
  if(toast)return
  const previous=document.activeElement;heading.current?.focus({preventScroll:true})
  return()=>{if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true})}
 },[toast])
 if (!wide && kind === 'reply-missing') {
  return <div className={styles.inlineRetry} role="alert">
   <span>{coachNotices['reply-missing'].title}</span>
   <button type="button" aria-label="تلاش مجدد" onClick={onPrimary}>پاسخ کوچ دریافت نشد. تلاش مجدد</button>
  </div>
 }
 return <div className={styles.overlay} data-toast={toast||undefined} onKeyDown={event=>{if(!toast)handleDialogKey(event,()=>{if(!waiting)onClose?.()})}}>
  <section className={styles.panel} role={toast?'alert':'dialog'} aria-modal={toast?undefined:true} aria-labelledby={'coach-notice-'+kind} data-waiting={waiting||undefined} data-kind={kind}>
   {!toast&&<span className={styles.handle} aria-hidden="true"/>}
   {!toast&&!waiting&&onClose&&<button type="button" className={styles.close} aria-label="بستن پیام" onClick={onClose}>×</button>}
   {!toast&&<span className={styles.badge} aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3">{waiting?<><circle cx="16" cy="16" r="11"/><path d="M16 8v9l6 3"/></>:<><path d="M16 3 30 28H2L16 3Z"/><path d="M16 11v9m0 4h.01"/></>}</svg></span>}
   <div className={styles.copy}><h2 id={'coach-notice-'+kind} ref={heading} tabIndex={-1}>{copy.title}</h2><p>{copy.description}</p></div>
   {waiting?<div className={styles.waiting} role="status"><TypingDots/><p>در حال بررسی وضعیت…</p></div>:('primary' in copy||'secondary' in copy)&&<div className={styles.actions}>
    {'primary' in copy&&<button type="button" onClick={onPrimary}>{wide&&'desktopPrimary' in copy?copy.desktopPrimary:copy.primary}<ProgramChevron/></button>}
     {'secondary' in copy&&typeof copy.secondary==='string'&&<button type="button" onClick={onSecondary}>{copy.secondary}</button>}
   </div>}
  </section>
 </div>
}
