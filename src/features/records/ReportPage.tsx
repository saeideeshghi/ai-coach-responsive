import { useMemo,useRef,useState } from 'react'
import { useNotificationService } from './notificationService'
import type { ReportSystem } from './notificationService'
import { useHistoryResource } from './useHistoryResource'
import { useRecordTask } from './useRecordTask'
import { RecordFeedback } from './RecordFeedback'
import { PendingLabel } from '../account/PendingLabel'
import feedback from './RecordFeedback.module.css'
import { FinalReport, FinalReportDetails } from '../../components/Records/Records'
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton'
import { SecondaryButton } from '../../components/SecondaryButton/SecondaryButton'
import { ProgramChevron } from '../../components/ProgramChevron'
import { RecordPage } from './RecordPage'
import styles from './RecordPages.module.css'

export function ReportPage({ systems, showDetails, onDetails, onProgress, onBack }: {
  systems: readonly ReportSystem[]
  showDetails: boolean
  onDetails: () => void
  onProgress: () => void
  onBack: () => void
}) {
  const service=useNotificationService(),cache=useMemo(()=>service.report(systems),[service,systems]),load=useMemo(()=>service.loadReport?(signal:AbortSignal)=>service.loadReport!(systems,signal):undefined,[service,systems])
  const resource=useHistoryResource('report',cache,load),report=resource.value,complete=!resource.error&&report.status==='ready',summary=report.summary,details=report.details
  const [failed,setFailed]=useState(false),task=useRecordTask(()=>setFailed(true)),downloadGate=useRef(false)
  async function download(){if(downloadGate.current)return;downloadGate.current=true;setFailed(false);await task.run('report-download',async request=>{const file=await service.downloadReport(systems,request);request.signal.throwIfAborted();if(!file.blob.size)throw new Error('Empty report');const url=URL.createObjectURL(file.blob);const link=document.createElement('a');link.href=url;link.download=Array.from(file.name,c=>c.charCodeAt(0)<32||c.charCodeAt(0)===127||c==='/'||c==='\\'?'_':c).join('')||'report';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)});downloadGate.current=false}
  return <RecordPage view={showDetails ? 'report-details' : 'report'} title="گزارش نهایی برنامه" subtitle="ارزیابی دستاوردها و اولویت‌های مرحلهٔ بعد" onBack={onBack}
    status={failed&&<div className={feedback.status}><RecordFeedback title="دریافت گزارش انجام نشد" description="برای دریافت فایل دوباره تلاش کنید." mobileDescription="دریافت فایل را دوباره امتحان کنید." action="تلاش دوباره" pending={task.pending} onAction={()=>void download()}/></div>}
    footer={complete && <div className={styles.reportFooter}>
      {!showDetails && <button type="button" className={styles.reportSummaryAction} onClick={onDetails}>
        <strong>جمع‌بندی مدیریتی</strong><span>{summary}</span><ProgramChevron />
      </button>}
      <PrimaryButton appearance="program" disabled={task.pending} onClick={() => void download()}>{task.pending?<PendingLabel>در حال آماده‌سازی فایل</PendingLabel>:'دریافت گزارش نهایی'}
      <svg className={styles.downloadIcon} aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2v8m-3-3 3 3 3-3M3 10v3h10v-3" />
      </svg>
    </PrimaryButton></div>}>
    {resource.error?<RecordFeedback title="گزارش نهایی دریافت نشد" action="تلاش دوباره" pending={resource.pending} onAction={resource.reload}/>:complete ? showDetails ? <FinalReportDetails details={details} />
      : <FinalReport systems={systems} summary={summary} onDetails={onDetails} />
      : <>
        <RecordFeedback title={report.status==='preparing'?'گزارش نهایی در حال آماده‌شدن است':'گزارش نهایی هنوز در دسترس نیست'} description={report.status==='preparing'?'پس از آماده‌شدن، گزارش نهایی در این بخش قرار می‌گیرد.':'گزارش پس از تکمیل هفت سیستم آماده می‌شود.'}/>
        {report.status==='unavailable'&&<SecondaryButton onClick={onProgress}>مشاهدهٔ پیشرفت برنامه</SecondaryButton>}
      </>}
  </RecordPage>
}
