import { coachErrorCode } from './coachErrors'
import { SummaryUnavailable } from './SummaryUnavailable'
import { useEffect, useRef, useState } from 'react'
import alertIcon from '../../assets/coach/summary-alert.svg'
import documentIcon from '../../assets/coach/summary-document.svg'
import tipIcon from '../../assets/coach/summary-tip.svg'
import { ProgramChevron } from '../../components/ProgramChevron'
import { ScrollArea } from '../../components/ScrollArea/ScrollArea'
import { ProgramNavigation } from '../../components/ProgramNavigation/ProgramNavigation'
import { CoachCorrection, CoachCorrectionSaved } from './CoachCorrection'
import type { CoachService, CoachSummary, CoachView } from './coachSession'
import styles from './CoachSummaryPage.module.css'
import { CoachNotice } from './CoachNotice'

function SummaryCardIcon({ kind }: { kind: 'document' | 'concerns' | 'recommendation' }) {
  return <svg className={styles.wideCardIcon} aria-hidden="true" viewBox="0 0 32 32" fill="none">
    {kind === 'document' ? <path d="M9 3h10l6 6v20H9V3Zm10 0v7h6M13 16h8m-8 5h8" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      : kind === 'concerns' ? <><path d="m16 3 14 26H2L16 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M16 12v8m0 4v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>
        : <circle cx="16" cy="16" r="7" fill="currentColor" />}
  </svg>
}

export function CoachSummaryPage({ sessionId, service, view, onView, onHome, onExit, onPackage, onFollowup, onLearning, onHistory }: {
  sessionId: string
  service: CoachService
  view: Exclude<CoachView, 'room'>
  onView: (view: Exclude<CoachView, 'room'>) => void
  onHome: () => void
  onExit: () => void
  onPackage: () => void
  onFollowup: () => void
  onLearning: () => void
  onHistory: () => void
}) {
  const [loaded, setSummary] = useState<CoachSummary>()
  const summary = loaded ?? service.cachedSummary?.(sessionId)
  const [submittedFromForm, setSubmittedFromForm] = useState(false)
  const [failed, setFailed] = useState(false)
  const [failure,setFailure]=useState('unavailable'),[revision,reload]=useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const correctionButton = useRef<HTMLButtonElement>(null)
  const previousView = useRef(view)

  useEffect(() => {
    const controller = new AbortController()
    void service.getSummary(sessionId, controller.signal).then(result => {
      if (!controller.signal.aborted) setSummary(result)
    }).catch(error => {
      if (!controller.signal.aborted) {setFailed(true);setFailure(coachErrorCode(error))}
    })
    return () => controller.abort()
  }, [sessionId, service, revision])

  useEffect(() => {
    if (!summary) return
    if (view === 'summary' || (view === 'saved' && !summary.correction)) {
      if (previousView.current === 'summary') title.current?.focus({ preventScroll: true })
      else correctionButton.current?.focus({ preventScroll: true })
    }
    previousView.current = view
  }, [summary, view])

  const showSaved = view === 'saved' && Boolean(summary?.correction)
  useEffect(() => {
    if (view === 'saved' && summary && !showSaved) onView('summary')
  }, [onView, showSaved, summary, view])

  const modalOpen = !loaded || view === 'correction' || showSaved

  const feedback = !loaded && <>
      {failed ? <SummaryUnavailable kind={failure} onRetry={()=>{setFailed(false);reload(n=>n+1)}} onHome={onExit}/>
        : <CoachNotice kind="summary"/>}
  </>
  if (!summary) return <section className={styles.unavailable}>{feedback}</section>

  const closeCorrection = () => {
    setSubmittedFromForm(false)
    onView('summary')
  }

  return (
    <>
      <section className={styles.screen} aria-labelledby="coach-summary-title" inert={modalOpen} aria-hidden={modalOpen || undefined}>
        <ScrollArea className={styles.scroll} viewportClassName={styles.viewport} contentClassName={styles.body} aria-labelledby="coach-summary-title">
          <header className={styles.header}>
            <button className={styles.wideHome} type="button" onClick={onHome}>بازگشت به خانه</button>
            <h1 id="coach-summary-title" ref={title} tabIndex={-1}>جمع‌بندی جلسهٔ رایگان</h1>
            <p>دغدغه‌های ثبت‌شده و پیشنهاد کوچ برای شروع برنامه</p>
          </header>

          <div className={styles.cards}>
            <div className={styles.identity}>
              <div className={styles.person}>
                {summary.participant.avatarUrl && <img width="34" height="34" src={summary.participant.avatarUrl} alt="" />}
                <div><strong>{summary.participant.name}</strong><small>{summary.participant.date}</small></div>
              </div>
              <div className={styles.subject}><small>موضوع گفت‌وگو</small><strong>{summary.subject}</strong></div>
            </div>

            <section className={styles.card}>
              <h2><img src={documentIcon} alt="" /><SummaryCardIcon kind="document" />خلاصهٔ جلسه</h2>
              <p>{summary.overview}</p>
            </section>

            <section className={`${styles.card} ${styles.concerns}`}>
              <h2><img src={alertIcon} alt="" /><SummaryCardIcon kind="concerns" />دغدغه‌های شناسایی‌شده</h2>
              <ul>{summary.concerns.map(concern => <li key={concern}>{concern}</li>)}</ul>
            </section>

            <section className={`${styles.card} ${styles.highlight}`}>
              <h2><img src={tipIcon} alt="" /><SummaryCardIcon kind="recommendation" />پیشنهاد کوچ برای شروع</h2>
              <strong>{summary.recommendation.title}</strong>
              <p>{summary.recommendation.detail}</p>
              <p className={styles.footnote}>{summary.recommendation.footnote}</p>
            </section>
          </div>

          <div className={styles.actions}>
            <button type="button" onClick={onPackage}><ProgramChevron />مشاهدهٔ بسته و تعرفه‌ها</button>
            <button type="button" ref={correctionButton} onClick={() => onView('correction')}><ProgramChevron />ثبت اصلاحیه</button>
          </div>
        </ScrollArea>
        <ProgramNavigation current="coaching" onHome={onHome} onFollowup={onFollowup} onLearning={onLearning} onHistory={onHistory} onCoaching={() => title.current?.focus({ preventScroll: true })} />
      </section>
      {feedback}
      {loaded && (view === 'correction' || (showSaved && submittedFromForm)) && <CoachCorrection sessionId={sessionId} service={service} covered={showSaved}
        initialNote={summary.correction ?? ''} onClose={closeCorrection} onSaved={(note) => {
          setSubmittedFromForm(true)
          setSummary({ ...summary, correction: note })
          onView('saved')
        }} />}
      {showSaved && <CoachCorrectionSaved onClose={closeCorrection} onPackage={onPackage} />}
    </>
  )
}

