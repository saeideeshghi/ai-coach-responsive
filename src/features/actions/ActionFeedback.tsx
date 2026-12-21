import { ActionError } from './action'
import { ActionNotice } from './ActionNotice'
import { useActionTask } from './useActionTask'
import { actionFailure } from './actionFailure'
import type { ActionNoticeKind } from './actionNotices'
import { useRevisionGuard } from './useRevisionGuard'
import { PendingLabel } from '../account/PendingLabel'
import notices from './ActionNotice.module.css'
import { ScrollArea } from '../../components/ScrollArea/ScrollArea'
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ProgramChevron } from '../../components/ProgramChevron'
import guide from '../../assets/coach/summary-document.svg'
import { ActionIdentity, ActionPageHeading } from './ActionHeader'
import type { ActionItem, ActionReview, ActionRevision, ActionService } from './action'
import styles from './ActionFlow.module.css'
import feedback from './ActionFeedback.module.css'

const pdfRequired = 'یک فایل PDF انتخاب کنید.'
const items = [
  'جدول نقش‌های فعلی و مطلوب را تکمیل کنید.',
  'مسئول اصلی کارهای مشترک را مشخص کنید.',
  'مسئولیت‌های بدون متولی را ثبت کنید.',
]

export function ActionFeedback({ action, service, review, onReviewChange, onLatest, nav, onBack, onSubmit }: {
  action: ActionItem
  service: ActionService
  review: ActionReview
  onLatest:()=>void
  onReviewChange:()=>void
  nav: ReactNode
  onBack: () => void
  onSubmit: (revision: ActionRevision) => void
}) {
  const formId = useId()
  const [summary, setSummary] = useState('')
  const [attachmentName,setAttachmentName]=useState<string>(),[attachmentId,setAttachmentId]=useState<string>()
  const [fileError,setFileError]=useState<string>(),[summaryError,setSummaryError]=useState(false),[validating,setValidating]=useState(false)
  const [notice,setNotice]=useState<ActionNoticeKind>()
  const fileKey=useRef('')
  const file=useRef<File|null>(null),fileInput=useRef<HTMLInputElement>(null),text=useRef<HTMLTextAreaElement>(null),validation=useRef<AbortController|null>(null)
  const task=useActionTask((error,operation)=>{if(error instanceof ActionError&&error.code==='file-unreadable')setFileError('خواندن فایل ممکن نیست.');else setNotice(actionFailure(error,operation==='upload'?'upload-failed':'revision-failed'))})
  const guard=useRevisionGuard(Boolean(summary||attachmentName))
  const limit=1000,busy=Boolean(task.pending)||validating
  useEffect(()=>()=>validation.current?.abort(),[])
  async function upload(selected:File){
   if(!service.upload)return
   const ok=await task.run('upload',async request=>{const attached=await service.upload!(action.id,selected,request);request.signal.throwIfAborted();setAttachmentId(attached.id)},review.version,fileKey.current)
   if(ok)setNotice(undefined)
  }
  async function choose(selected:File|undefined){
   validation.current?.abort();fileKey.current=crypto.randomUUID();file.current=selected??null;setFileError(undefined);setAttachmentId(undefined);setAttachmentName(selected?.name);setNotice(undefined)
   if(!selected)return
   if(!selected.name.toLowerCase().endsWith('.pdf')||(selected.type&&selected.type!=='application/pdf')){setFileError(pdfRequired);return}
   if(selected.size>(service.maxAttachmentBytes??10*1024*1024)){setFileError('حجم فایل بیش از حد مجاز است.');return}
   const controller=new AbortController();validation.current=controller;setValidating(true)
   try{const bytes=await selected.slice(0,5).arrayBuffer();if(controller.signal.aborted)return;if(new TextDecoder().decode(bytes)!=='%PDF-'){setFileError(pdfRequired);return}}
   catch{if(!controller.signal.aborted)setFileError('خواندن فایل ممکن نیست.');return}
   finally{if(!controller.signal.aborted)setValidating(false)}
   await upload(selected)
  }
  async function save(){
   if(busy)return
   if(!summary.trim()){setSummaryError(true);text.current?.focus();return}
   if(fileError){fileInput.current?.focus();return}
   if(service.upload&&file.current&&!attachmentId){await upload(file.current);return}
   setNotice(undefined)
   const revision:ActionRevision={summary:summary.trim(),attachmentName,attachmentId}
   const ok=await task.run('revision',request=>service.submitReport?service.submitReport(action.id,{...revision,attachment:attachmentId?undefined:file.current??undefined},request):service.submit(action.id,revision),review.version,JSON.stringify([revision,fileKey.current]))
   if(ok)guard.allow(()=>onSubmit(revision))
  }
  function submit(event:FormEvent){event.preventDefault();void save()}
  async function refresh(){const ok=await task.run('refresh',async request=>{await service.load?.(action.id,request.signal)});if(ok){const changed=notice==='status-changed';setNotice(undefined);onReviewChange();if(changed)guard.allow(onLatest)}}
  const primary=()=>{if(notice==='denied'||notice==='not-found'){onBack();return}if(notice==='upload-failed'){if(file.current)void upload(file.current);else fileInput.current?.click()}else if(notice==='conflict'||notice==='status-changed')void refresh();else void save()}
  const label=task.pending==='revision'?<PendingLabel>در حال ارسال اصلاحیه</PendingLabel>:task.pending==='upload'||validating?<PendingLabel>در حال ارسال فایل</PendingLabel>:<>ارسال اصلاحیه<ProgramChevron/></>

  return <><section className={styles.screen} inert={Boolean(guard.leave)||notice==='conflict'||notice==='status-changed'} data-detail="">
    <ScrollArea className={styles.body}>
      <div className={feedback.heading}>
        <ActionPageHeading title="بازخورد کوچ و ارسال اصلاحیه"
          subtitle="بازخورد کوچ را مرور کنید و اصلاحیه را بفرستید." onBack={onBack} />
      </div>
      <div className={feedback.cards}
        data-emphasized={busy || Boolean(attachmentId) || summary.length === limit || (fileError && fileError !== pdfRequired) || undefined}>
        <ActionIdentity action={action} />
        <section>
          <header><h2><img src={guide} alt="" />بازخورد کوچ</h2><span>دکتر نادری</span></header>
          <p>تفاوت نقش‌های فعلی و مطلوب را روشن‌تر کنید. برای مسئولیت‌های مشترک یک مسئول اصلی تعیین کنید.</p>
        </section>
        <section>
          <h2><img src={guide} alt="" />موارد نیازمند اصلاح</h2>
          <ul>{items.map(item => <li key={item}><label><input type="checkbox" />{item}</label></li>)}</ul>
        </section>
        <form id={formId} className={feedback.form} onSubmit={submit}>
          <h2><img src={guide} alt="" />ارسال گزارش اصلاح‌شده</h2>
          <label className={feedback.field+(summaryError?' '+notices.invalidField:'')}>
            <textarea ref={text} disabled={busy} aria-invalid={summaryError} aria-describedby={summaryError?formId+'-summary-error':undefined} aria-label="خلاصهٔ اصلاحات" placeholder="خلاصهٔ اصلاحات را بنویسید…" dir="rtl"
              onBlur={()=>{if(!summary.trim())setSummaryError(true)}} maxLength={limit} value={summary} onChange={event => {setSummary(event.currentTarget.value);setSummaryError(false)}} />
            <small className={summary.length===limit?notices.counterLimit:undefined}>{summary.length.toLocaleString('fa-IR')} از {limit.toLocaleString('fa-IR')}</small>
          </label>
          {summaryError&&<p id={formId+'-summary-error'} className={notices.inlineError} role="alert">خلاصهٔ اصلاحات را بنویسید.</p>}
          <label className={feedback.file+(fileError?' '+notices.invalidField:'')}>
            <img src={guide} alt="" />
            <span>{attachmentName ?? 'پیوست PDF (اختیاری)'}</span>
            <span>{attachmentName ? 'تغییر فایل' : 'انتخاب فایل'}</span>
            <input ref={fileInput} type="file" disabled={busy} accept=".pdf,application/pdf" aria-invalid={Boolean(fileError)} aria-describedby={fileError?formId+'-file-error':undefined} aria-label="انتخاب فایل پیوست" onChange={event=>void choose(event.currentTarget.files?.[0])}/>
          </label>
          {fileError&&<p id={formId+'-file-error'} data-file-warning={fileError !== pdfRequired || undefined} className={notices.inlineError} role="alert">{fileError}</p>}{attachmentId&&!busy&&<p className={notices.inlineStatus} role="status">فایل ارسال شد</p>}
          <div className={feedback.inlineSubmit}>
            <button type="submit" className={styles.primary} disabled={busy||!summary.trim()}>
              {label}
            </button>
          </div>
        </form>
      </div>
    </ScrollArea>
    <footer className={feedback.submitBar}>
      <button form={formId} type="submit" className={styles.primary} disabled={busy||!summary.trim()}>
        {label}
      </button>
    </footer>
    {nav}
  </section>{guard.leave&&<ActionNotice kind="unsaved" onPrimary={guard.keep} onSecondary={guard.discard} onClose={guard.keep}/>}{!guard.leave&&notice&&<ActionNotice kind={notice} pending={busy} onPrimary={primary} onSecondary={()=>setNotice(undefined)} onClose={()=>setNotice(undefined)}/>}</>
}
