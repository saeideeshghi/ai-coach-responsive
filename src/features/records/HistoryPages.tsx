import { useHistoryService } from './historyService'
import { useHistoryResource } from './useHistoryResource'
import { useRecordTask } from './useRecordTask'
import { HistoryNotice } from './HistoryNotice'
import { PendingLabel } from '../account/PendingLabel'
import states from './HistoryNotice.module.css'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton'
import { RecordGroup } from '../../components/Records/Records'
import { SessionCalendar } from '../../components/Records/SessionCalendar'
import coachAvatar from '../../assets/records/coach-naderi.webp'
import documentIcon from '../../assets/records/session-recording-icon.svg'
import desktopSessionIcon from '../../assets/desktop/session-badge.svg'
import { RecordPage } from './RecordPage'
import styles from './RecordPages.module.css'
import type { Course } from '../learning/learning'
import { courseProgress } from '../learning/learning'
import { CompletedCourseHistory } from './CompletedCourseHistory'

export function HistoryPage({ onBack, onCalendar, nav, onLesson, onSummary }: {
  onBack: () => void
  onCalendar: () => void
  nav: ReactNode
  onSummary: () => void
  onLesson: (courseId: string, lessonId: string) => void
}) {
  const service=useHistoryService(),cache=useMemo(()=>service.history(),[service])
  const load=useMemo(()=>service.loadHistory?(signal:AbortSignal)=>service.loadHistory!(signal):undefined,[service])
  const resource=useHistoryResource('history',cache,load)
  const data=resource.value
  const failure=resource.error?<HistoryNotice kind="history-failed" pending={resource.pending} onRetry={resource.reload}/>:undefined
  const completed = data.courses.filter(course => courseProgress(course, data.progress).status === 'completed')
  const latest = completed.toSorted((a, b) => {
    const at = (course: Course) => Math.max(0, ...course.lessons.map(lesson => data.progress.read(course.id, lesson.id).completedAt ?? 0))
    return at(b) - at(a)
  })[0]
  if (latest) return <CompletedCourseHistory onBack={onBack} notice={failure} course={latest} progress={data.progress} onLesson={onLesson} onCalendar={onCalendar} onSummary={onSummary} nav={nav} />
  return <RecordPage title="سوابق" onBack={onBack} nav={nav} onCalendar={onCalendar}>
    {failure??<p className={styles.emptyHistory} role="status">هنوز سابقه‌ای ثبت نشده است.</p>}
  </RecordPage>
}

export function CalendarPage({ month, day, onSelect, onOpen, onBack }: {
  month: string | null
  day: string | null
  onSelect: (month: string, day: number) => void
  onOpen: (id: string) => void
  onBack: () => void
}) {
  const service=useHistoryService(),months=useMemo(()=>service.months(),[service])
  const index = month === months[0].id ? 0 : Math.min(1,months.length-1)
  const cached=months[index]
  const load=useMemo(()=>service.loadMonth?(signal:AbortSignal)=>service.loadMonth!(cached.id,signal):undefined,[service,cached.id])
  const resource=useHistoryResource(cached.id,cached,load)
  const current=resource.value??{...cached,sessions:[]}
  const unavailable=!resource.value&&!resource.pending&&!resource.error
  const status=resource.error?<HistoryNotice kind="sessions-failed" onRetry={resource.reload} pending={resource.pending}/>:unavailable?<HistoryNotice kind="month-empty"/>:undefined
  const value = Number(day)
  const selected = Number.isInteger(value) && value >= 1 && value <= current.days ? value : current.initial
  return <RecordPage view="calendar" title="تقویم جلسات" subtitle="مرور روزهای حضور شما" onBack={onBack}>
    <SessionCalendar resultsStatus={status} unavailable={unavailable} month={current} selectedDay={selected} onSelectDay={value => onSelect(current.id, value)}
      onPrevious={index > 0 ? () => onSelect(months[index - 1].id, months[index - 1].initial) : undefined}
      onNext={index < months.length - 1 ? () => onSelect(months[index + 1].id, months[index + 1].initial) : undefined}
      onOpen={session => onOpen(session.id)} />
  </RecordPage>
}

export function SessionDetailsPage({ id, onBack }: { id: string; onBack: () => void }) {
  const service=useHistoryService(),cache=useMemo(()=>service.session(id),[service,id])
  const load=useMemo(()=>service.loadSession?(signal:AbortSignal)=>service.loadSession!(id,signal):undefined,[service,id])
  const resource=useHistoryResource(id,cache,load),session=resource.value
  const [watching,setWatching]=useState(false),[source,setSource]=useState<string>(),[recordingStatus,setRecordingStatus]=useState<'processing'|'unavailable'|'failed'>()
  const task=useRecordTask(()=>setRecordingStatus('failed'))
  async function openRecording(){
    if(task.pending)return
    setWatching(false);setRecordingStatus(undefined)
    await task.run('recording:'+id,async request=>{const value=await service.recording(id,request.signal);request.signal.throwIfAborted();if(value.status==='ready'){setSource(value.source);setWatching(true)}else setRecordingStatus(value.status)})
  }
  const button=!resource.error&&session?.status==='completed'&&<PrimaryButton appearance="program" showArrow disabled={task.pending||recordingStatus==='processing'} onClick={()=>{if(watching){setWatching(false);setRecordingStatus(undefined)}else void openRecording()}}>
    {task.pending?<PendingLabel>در حال دریافت ضبط</PendingLabel>:recordingStatus==='processing'?<PendingLabel>ضبط در حال آماده‌شدن است</PendingLabel>:watching?'بستن ضبط جلسه':'مشاهدهٔ ضبط جلسه'}
  </PrimaryButton>
  const recordingNotice=recordingStatus==='unavailable'?<HistoryNotice kind="recording-unavailable"/>:recordingStatus==='failed'?<HistoryNotice kind="playback-failed" onRetry={()=>void openRecording()} pending={task.pending}/>:undefined

  return <RecordPage view="session" title="جزئیات جلسهٔ کوچینگ" subtitle="مرور خلاصه، دستاوردها و فایل‌های جلسه" onBack={onBack} status={recordingNotice&&<div className={states.status}>{recordingNotice}</div>} footer={button}>
    {resource.error?<HistoryNotice kind="session-failed" onRetry={resource.reload} pending={resource.pending}/>:session ? <>
      <div className={styles.sessionOverview}>
        <RecordGroup title="جلسه با کوچ"><img className={styles.detailIcon} src={documentIcon} alt="" /><img className={styles.desktopDetailIcon} src={desktopSessionIcon} alt="" />
          <h3>{session.title}</h3><p>{session.status === 'completed' ? 'جلسهٔ ثبت‌شده در تقویم سوابق' : 'جلسهٔ زمان‌بندی‌شده'}</p>
        </RecordGroup>
        <section className={styles.sessionIdentity} aria-label="مشخصات جلسه">
          <img src={coachAvatar} alt="" /><span><small>کوچ جلسه</small><strong>دکتر نادری</strong><small>کوچ توسعه کسب‌وکار</small></span>
          <span><strong>{session.date}</strong><small>{session.meta}</small></span>
        </section>
      </div>
      {watching && <video className={styles.recording} src={source} controls playsInline autoPlay onError={()=>{setWatching(false);setRecordingStatus('failed')}} aria-label="نمونهٔ ضبط جلسه" />}
      <RecordGroup title="موضوع جلسه"><p>{session.description}</p></RecordGroup>
      {session.status === 'completed' && <>
        <RecordGroup title="خلاصهٔ جلسه"><p>{session.summary}</p></RecordGroup>
        <RecordGroup title="دستاوردها و خروجی‌ها"><ul className={styles.sessionOutcomes}>
          {['جمع‌بندی وضعیت و پیشرفت برنامه', 'تعیین سه اقدام کلیدی برای مرحلهٔ بعد', 'تعیین مسئول و زمان پیگیری اقدامات'].map(outcome => (
            <li key={outcome}>
              <span className={styles.mobileSessionOutcome}>{'✓ ' + outcome}</span>
              <span className={styles.desktopSessionOutcome}><span className={styles.sessionCheck} aria-hidden="true">✓</span> {outcome}</span>
            </li>
          ))}
        </ul></RecordGroup>
      </>}
    </> : <HistoryNotice kind="session-missing"/>}
  </RecordPage>
}
