import { MobileFeedback } from './mobileFeedback'
import { useContext, useEffect, useId, useRef } from 'react'
import { handleDialogKey } from '../account/dialogKeyboard'
import { PendingLabel } from '../account/PendingLabel'
import { ProgramChevron } from '../../components/ProgramChevron'
import styles from './RecordFeedback.module.css'

export function RecordFeedback({title,description,action,onAction,mobileDescription,mobileAction,pending=false,success=false}:{title:string;description?:string;action?:string;onAction?:()=>void;pending?:boolean;success?:boolean;mobileDescription?:string;mobileAction?:string}){
 const mobile = useContext(MobileFeedback)
 const detail = mobile ? mobileDescription ?? description : description
 return <section className={styles.notice} data-record-feedback={title} data-success={success||undefined} role={success||pending?'status':'alert'}><div><h2>{pending&&!action?<PendingLabel>{title.replace(/…$/,'')}</PendingLabel>:title}</h2>{detail&&<p>{detail}</p>}</div>{action&&onAction&&<button type="button" disabled={pending} onClick={onAction}>{pending?<PendingLabel>در حال بررسی</PendingLabel>:mobile ? mobileAction ?? action : action}<ProgramChevron/></button>}</section>}
export function RecordsDialog({title,description,primary,secondary,onPrimary,onSecondary,onClose,pending=false}:{title:string;description:string;primary?:string;secondary?:string;onPrimary?:()=>void;onSecondary?:()=>void;onClose?:()=>void;pending?:boolean}){
 const id=useId(),heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{const previous=document.activeElement;heading.current?.focus({preventScroll:true});return()=>{if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true})}},[])
 return <div className={styles.overlay} onKeyDown={event=>handleDialogKey(event,()=>{if(!pending)onClose?.()})}><section className={styles.panel} role="dialog" aria-modal="true" aria-labelledby={id} data-pending={pending||undefined}><span className={styles.handle} aria-hidden="true"/>{onClose&&<button className={styles.close} disabled={pending} aria-label="بستن پیام" onClick={onClose}>×</button>}<span className={styles.badge} aria-hidden="true">{pending?<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="16" cy="16" r="12"/><path d="M16 8v9l5 3"/></svg>:<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 3 30 28H2L16 3Z"/><path d="M16 11v9m0 4h.01"/></svg>}</span><h2 id={id} ref={heading} tabIndex={-1}>{title}</h2><p>{description}</p>{pending?<div className={styles.dots} role="status" aria-label={title}><span/><span/><span/></div>:<div className={styles.actions}>{primary&&<button onClick={onPrimary}>{primary}<ProgramChevron/></button>}{secondary&&<button onClick={onSecondary}>{secondary}</button>}</div>}</section></div>
}
