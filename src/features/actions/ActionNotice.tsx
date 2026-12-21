import { useContext, useEffect, useId, useRef } from 'react'
import { ProgramChevron } from '../../components/ProgramChevron'
import { PendingLabel } from '../account/PendingLabel'
import { handleDialogKey } from '../account/dialogKeyboard'
import { ActionNoticeDescriptions, actionNotices } from './actionNotices'
import type { ActionNoticeKind } from './actionNotices'
import styles from './ActionNotice.module.css'
export function ActionNotice({kind,onPrimary,onSecondary,onClose,pending=false,area='form',title,description}:{kind:ActionNoticeKind;onPrimary:()=>void;onSecondary?:()=>void;onClose?:()=>void;pending?:boolean;area?:'form'|'chat'|'tracking';title?:string;description?:string}) {
 const descriptions=useContext(ActionNoticeDescriptions)
 const id=useId(),copy=actionNotices[kind],toast='toast' in copy,heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{if(toast)return;const previous=document.activeElement;heading.current?.focus({preventScroll:true});return()=>{if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true})}},[toast])
 return <div className={styles.overlay} data-toast={toast||undefined} data-area={area} data-kind={kind} onKeyDown={event=>{if(!toast)handleDialogKey(event,()=>{if(!pending)onClose?.()})}}>
  <section className={styles.panel} role={toast?'alert':'dialog'} aria-modal={toast?undefined:true} aria-labelledby={id}>
   {!toast&&<><span className={styles.handle} aria-hidden="true"/>{onClose&&<button type="button" className={styles.close} disabled={pending} aria-label="بستن پیام" onClick={onClose}>×</button>}<span className={styles.badge} aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M16 3 30 28H2L16 3Z"/><path d="M16 11v9m0 4h.01"/></svg></span></>}
   <div className={styles.copy}><h2 id={id} ref={heading} tabIndex={-1}>{title??copy.title}</h2><p>{description??descriptions[kind]??copy.detail}</p></div>
   <div className={styles.actions}><button type="button" disabled={pending} onClick={onPrimary}>{pending?<PendingLabel>در حال بررسی</PendingLabel>:copy.primary}<ProgramChevron/></button>{'secondary' in copy&&<button type="button" disabled={pending} onClick={onSecondary}>{copy.secondary}</button>}</div>
  </section>
 </div>
}
export function ActionUnavailable({denied,onBack}:{denied?:boolean;onBack:()=>void}){return <section className={styles.inlineCard} role="alert">{denied&&<span className={styles.lockBadge} aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="6" y="10" width="12" height="11" rx="2"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3M12 14v3"/></svg></span>}<h2>{denied?'دسترسی به این بخش فعال نیست':'این اقدام در دسترس نیست'}</h2><p>{denied?'دسترسی شما به این بخش در حال حاضر فعال نیست.':'این اقدام در برنامهٔ فعلی شما وجود ندارد.'}</p><button type="button" onClick={onBack}>بازگشت به برنامه<ProgramChevron/></button></section>}
