import type { HomeService } from './homeService'
import { unreadDescription } from '../../components/unreadDescription'
import { UnreadBadge } from '../../components/UnreadBadge'
import { HomeUnavailable } from './HomeNotice'
import { useCoachService } from '../coach/CoachServiceContext'
import { ScrollArea } from '../../components/ScrollArea/ScrollArea'
import { CompletionMark } from '../../components/CompletionMark'
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from 'react'
import actionClock from '../../assets/program/home-action-clock.svg'
import documentIcon from '../../assets/coach/summary-document.svg'
import avatar from '../../assets/coach/summary-profile.png'
import desktopVoice from '../../assets/desktop/home-voice.svg'
import activityIcons from '../../assets/desktop/home-activity-icons.svg?no-inline'
import startBadge from '../../assets/coach/start-badge.svg'
import { ProgramChevron } from '../../components/ProgramChevron'
import { ProgramNavigation } from '../../components/ProgramNavigation/ProgramNavigation'
import { ProgramSheet } from '../../components/ProgramSheet/ProgramSheet'
import type { ProgramScenario } from '../../fixtures/programProgress'
import type { ActionProgress, ActionStatus } from '../actions/action'
import { VoiceWave } from '../coach/CoachIcons'
import bell from './home-bell.svg'
import chat from './home-chat.svg'
import menu from './home-menu.svg'
import { ProgramPreparationTransition } from './ProgramPreparationTransition'
import styles from './ProgramHome.module.css'
import { PendingLabel } from '../account/PendingLabel'

const menuEntries = [
  ['calendar', 'تقویم جلسات'],
  ['notes', 'یادداشت‌های من'],
  ['notifications', 'مرکز اعلان‌ها'],
  ['account', 'حساب کاربری'],
  ['report', 'گزارش نهایی'],
] as const
export type HomeDestination = (typeof menuEntries)[number][0]

const milestones = ['شناخت وضعیت', 'تدوین اهداف', 'اقدامات پیشنهادی', 'پیگیری و نتایج']

function DocumentIcon() {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8 M8 16h8" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

function ClockIcon() {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="currentColor" />
    <path d="M8 5v3l2 1.5" stroke="currentColor" strokeLinecap="round" />
  </svg>
}

function HomeActivityIcon({ name }: { name: 'header' | 'document' | 'check' | 'clock' | 'after-document' | 'completion' }) {
  return <svg aria-hidden="true"><use href={`${activityIcons}#${name}`} /></svg>
}

function ActivityEntry({ icon, children, status, tone = 'complete' }: {
  icon: 'document' | 'check' | 'clock'
  children: ReactNode
  status: string
  tone?: 'complete' | 'current' | 'upcoming' | 'review' | 'revision'
}) {
  return <li>
    <span className={styles.activityIcon}><HomeActivityIcon name={icon} /></span>
    <span className={styles.activityLabel}>{children}</span>
    <span data-status={tone}>{status}</span>
  </li>
}

export function ProgramHome({ completed, preparing, active, starting, preparationReadyAt, onOpenCoach, onStart, onClose, onPreparationEnd, actionStatus, nextAction, progress, onOpenAction, onFollowup, onLearning, onHistory, scenario, onOpenRecords, onChat, paymentUnresolved = false, paymentConfirmed = false, unavailable = false, unreadCount, blocked = false, onReceipt, onUnavailableHome, homeService, onPreparationFailed }: {
  homeService?:HomeService
  onPreparationFailed?:()=>void
  paymentConfirmed?: boolean
  unavailable?: boolean
  unreadCount?: number
  blocked?: boolean
  onReceipt?:()=>void
  onUnavailableHome?:()=>void
  completed: boolean
  paymentUnresolved?: boolean
  preparing: boolean
  active: boolean
  actionStatus: ActionStatus
  nextAction: boolean
  progress: ActionProgress
  onOpenAction: () => void
  onFollowup: () => void
  onLearning: () => void
  onHistory: () => void
  scenario?: ProgramScenario
  onOpenRecords: (page: HomeDestination) => void
  onChat: () => void
  starting: boolean
  preparationReadyAt?: number
  onPreparationEnd: () => void
  onOpenCoach: () => void
  onStart: () => void
  onClose: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const programComplete = scenario === 'complete'
  const oneSystem = scenario === 'one-system'
  const returning = scenario === 'resume'
  function openRecords(destination: HomeDestination) {
    setMenuOpen(false)
    onOpenRecords(destination)
  }

  const homeContent = useRef<HTMLDivElement>(null)
  const covered = blocked || starting || preparationReadyAt !== undefined
  const awaitingProgram = preparing && !active
  const actionsComplete = progress.completed === progress.total
  const actionUnderReview = actionStatus !== 'current'
  const ongoingAction = active && !actionUnderReview && !programComplete && !oneSystem && !returning
  const actionTitle = actionStatus === 'revision' ? 'مشاهدهٔ بازخورد کوچ' : actionUnderReview ? 'مشاهدهٔ وضعیت'
    : nextAction ? 'مشاهدهٔ اقدام بعدی' : 'ادامهٔ اقدام'
  const activityTone = progress.completed >= 2 || oneSystem ? 'complete' : actionStatus === 'revision' ? 'revision' : actionUnderReview ? 'review' : 'current'
  const title = programComplete ? 'مشاهدهٔ گزارش نهایی' : actionsComplete ? 'مشاهدهٔ نتایج' : oneSystem ? 'مشاهدهٔ وضعیت سیستم‌ها'
    : returning ? 'ادامهٔ مسیر' : active ? actionTitle : awaitingProgram ? 'مشاهدهٔ جمع‌بندی جلسه'
      : completed ? 'جمع‌بندی و پیشنهاد کوچ' : 'شروع جلسهٔ رایگان با کوچ'
  const introduction = programComplete ? 'برنامهٔ هفت سیستم شما به پایان رسید.' : returning ? 'از همان اقدام قبلی ادامه دهید.'
    : actionsComplete ? 'اقدام‌ها تأیید شده‌اند؛ وضعیت آموزش‌ها و نتیجهٔ برنامه را ببینید.' : active ? actionStatus === 'revision' ? 'بازخورد کوچ برای اقدام شما آماده است.'
      : actionStatus === 'review' ? 'گزارش برای کوچ ارسال شده است.'
        : nextAction && actionStatus === 'current' ? 'اقدام بعدی در همین زیرسیستم آماده است.' : 'اقدام فعلی برنامهٔ کوچینگ را ادامه دهید.'
      : awaitingProgram ? 'پرداخت تأیید شد و برنامه در حال آماده‌سازی است.'
        : completed ? 'گام بعدی مسیر رشد کسب‌وکارتان را ببینید.' : 'مسیر رشد کسب‌وکارتان را آغاز کنید.'
  return (
    <>
      <section className={styles.screen} data-scenario={scenario} data-session-complete={completed || undefined} data-preparing={awaitingProgram || undefined} data-active={active || undefined} data-action-review={(actionUnderReview || nextAction || programComplete || oneSystem || returning) || undefined} inert={covered} aria-hidden={covered || undefined}>
        <ScrollArea className={styles.content} contentClassName={styles.homeBackground} ref={homeContent}>
          <header className={styles.hero}>
            <div className={styles.tools}>
              <button type="button" aria-label="منوی برنامه" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
                <img src={menu} alt="" width="22" height="22" />
              </button>
              <div className={styles.profile}>
                <button type="button" className={styles.avatarButton} aria-label="حساب کاربری" onClick={() => openRecords('account')}>
                  <img src={avatar} alt="" width="31" height="31" />
                </button>
                <button type="button" aria-label="گفت‌وگو با کوچ" onClick={onChat}><img src={chat} alt="" width="23" height="23" /></button>
                <button type="button" aria-label={unreadDescription(unreadCount)} style={unreadCount===undefined?undefined:{position:'relative'}} onClick={() => openRecords('notifications')}><img src={bell} alt="" width="23" height="23" /><UnreadBadge count={unreadCount}/></button>
              </div>
            </div>
            {menuOpen && <div className={styles.menu} aria-label="دسترسی‌های برنامه">
              {menuEntries.filter(([id]) => id !== 'report' || programComplete).map(([id, label]) => (
                <button key={id} type="button" onClick={() => openRecords(id)}>{label}<ProgramChevron /></button>
              ))}
            </div>}
            <h1>{paymentConfirmed?<>پرداخت <br/><span>تأیید شد</span></>:paymentUnresolved ? <>نتیجهٔ پرداخت <br/><span>هنوز مشخص نیست</span></> : <>سامان عزیز<br /><span>خوش آمدید!</span></>}</h1>
            {!unavailable&&<><p>{paymentConfirmed?'برنامهٔ اختصاصی شما در حال آماده‌سازی است.':paymentUnresolved ? 'تا اعلام نتیجه، پرداخت را تکرار نکنید.' : introduction}</p>
            <button type="button" className={styles.coach} onClick={paymentConfirmed?onReceipt:programComplete ? () => openRecords('report') : active ? onOpenAction : onOpenCoach}>
              <span className={styles.coachIcon} data-action={ongoingAction || undefined}>
                <span className={styles.mobileCoachIcon}>{ongoingAction
                  ? <img src={actionClock} alt="" width="42" height="42" />
                  : completed ? <DocumentIcon /> : <VoiceWave />}</span>
                <span className={styles.desktopCoachIcon}><img src={desktopVoice} alt="" width="36" height="36" /></span>
              </span>
              <span className={styles.coachLabel}>{paymentConfirmed?'مشاهدهٔ رسید':paymentUnresolved ? 'بررسی وضعیت پرداخت' : title}</span><ProgramChevron />
            </button></>}
          </header>
          {unavailable?<HomeUnavailable onHome={onUnavailableHome??onOpenCoach}/>:<>
          <section className={styles.roadmap} data-finished={programComplete || undefined} data-actions-complete={actionsComplete || undefined} aria-label="راهنمای مسیر شما">
            <h2>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2V5Zm6-2v15m6-12v15" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              راهنمای مسیر شما
            </h2>
            <ol>
              {milestones.map((milestone, index) => <li key={milestone}
                aria-current={!programComplete && index === (active ? actionsComplete ? 3 : 2 : 0) ? 'step' : undefined}>
                <span className={styles.marker} data-completed={programComplete || (completed && index === 0) || (active && index <= (actionsComplete ? 2 : 1))}
                  aria-hidden="true">
                  {(programComplete || index === 0 || (active && index <= (actionsComplete ? 2 : 1))) && <svg className={index === 0 && !completed && !programComplete ? styles.currentCheck : undefined} viewBox="0 0 12 12" width="10" height="10" fill="none">
                    <path d="m2 6 2.5 2.5L10 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>}
                </span><button type="button" className={styles.milestoneLink} onClick={index >= 2 ? onFollowup : onOpenCoach}>{milestone}</button>
              </li>)}
            </ol>
          </section>
          {awaitingProgram && <div className={styles.preparingCards} data-payment-confirmed={paymentConfirmed || undefined}>
            <section>
              <h2><span aria-hidden="true"><ClockIcon /></span>در حال آماده‌سازی برنامهٔ اختصاصی</h2>
              <strong>بستهٔ جامع هفت سیستم</strong>
              <p>برنامه بر اساس جمع‌بندی جلسه و نیازهای کسب‌وکار شما آماده می‌شود.</p>
            </section>
            <section>
              <h2><img src={documentIcon} alt="" />جلسهٔ رایگان</h2>
              <p>جمع‌بندی جلسه آمادهٔ مشاهده است.</p>
            </section>
          </div>}
          {programComplete && <div className={styles.activeCards}>
            <section className={styles.completedBanner}>
              <h2><span className={styles.mobileCompletionMark}><CompletionMark /></span><span className={styles.desktopCompletionMark}><HomeActivityIcon name="completion" /></span>برنامهٔ هفت سیستم تکمیل شد</h2>
              <p>نتایج، دستاوردها و اولویت‌های بعدی در گزارش نهایی ثبت شده‌اند.</p>
            </section>
            <section><h2><span className={styles.desktopActivityClock}><HomeActivityIcon name="header" /></span>آخرین فعالیت‌ها</h2><ul><ActivityEntry icon="check" status="تکمیل شد">تکمیل برنامهٔ جامع هفت سیستم</ActivityEntry></ul></section>
          </div>}
          {active && !programComplete && <div className={styles.activeCards}>
            <section>
              <header><h2>{progress.completed === progress.total ? 'زیرسیستم تکمیل‌شده' : oneSystem ? 'آخرین سیستم تکمیل‌شده' : 'سیستم جاری'}</h2><small>{oneSystem ? '۱' : '۰'} از ۷ سیستم تکمیل شده</small></header>
              <strong>مبانی سیستم مدیریت کسب‌وکار</strong>
              {!oneSystem && <>
                <p>زیرسیستم · توافق‌نامه‌های نقش، مسئولیت و نتایج مورد انتظار</p>
                <small>{progress.completed.toLocaleString('fa-IR')} از {progress.total.toLocaleString('fa-IR')} اقدام <span className={styles.mobileQualifier}>این زیرسیستم </span>انجام شده</small>
              </>}
            </section>
            <section>
              <header><h2><span className={styles.mobileActivityClock}><ClockIcon /></span><span className={styles.desktopActivityClock}><HomeActivityIcon name="header" /></span>فعالیت‌های اخیر</h2><button type="button" onClick={onFollowup}>مشاهدهٔ همه<span className={styles.activityArrow}><ProgramChevron /></span></button></header>
              <ul>
                <ActivityEntry icon="document" status="تکمیل شد">اتمام جلسهٔ رایگان</ActivityEntry>
                <ActivityEntry icon="check" status="تکمیل شد">تحلیل وضعیت فعلی تیم</ActivityEntry>
                <ActivityEntry icon="document" tone={activityTone} status={progress.completed >= 2 || oneSystem ? 'تکمیل شد' : actionStatus === 'revision' ? 'نیازمند اصلاح' : actionUnderReview ? 'در بررسی' : 'در جریان'}>مقایسهٔ نقش‌های فعلی با ساختار مطلوب</ActivityEntry>
                <ActivityEntry icon="clock" tone={progress.completed >= 3 || oneSystem ? 'complete' : nextAction ? 'current' : 'upcoming'} status={progress.completed >= 3 || oneSystem ? 'تکمیل شد' : nextAction ? 'در جریان' : 'پیش‌رو'}>تعیین شاخص‌های ارزیابی عملکرد</ActivityEntry>
              </ul>
            </section>
          </div>}
          {completed && !preparing && !active && <section className={styles.activities}>
            <h2><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.25" stroke="currentColor" />
              <path d="M8 4.5V8l2.5 1.5" stroke="currentColor" strokeLinecap="round" />
            </svg>فعالیت‌های اخیر</h2>
            <table>
              <thead><tr><th scope="col">فعالیت</th><th scope="col">زمان</th><th scope="col">وضعیت</th></tr></thead>
              <tbody><tr><td><div className={styles.activityCell}><span className={styles.activityIcon}><HomeActivityIcon name="after-document" /></span><span>اتمام جلسهٔ رایگان</span></div></td><td>—</td><td><span><svg className={styles.activityIcon} aria-hidden="true" viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>تکمیل شد</span></td></tr></tbody>
            </table>
          </section>}
          </>}
        </ScrollArea>
        <ProgramNavigation current="home" onHome={() => homeContent.current?.scrollTo(0, 0)} onCoaching={onOpenCoach} onFollowup={onFollowup} onLearning={onLearning} onHistory={onHistory} />
      </section>
      {starting && <StartSessionSheet onStart={onStart} onClose={onClose} />}
      {preparationReadyAt !== undefined && <ProgramPreparationTransition readyAt={preparationReadyAt} service={homeService} onFailed={onPreparationFailed} onDone={onPreparationEnd} />}
    </>
  )
}

function StartSessionSheet({ onStart, onClose }: { onStart: () => void; onClose: () => void }) {
  const service=useCoachService()
  const [entryFailed,setEntryFailed]=useState(false)
  const [enteringSession, setEnteringSession] = useState(false)
  const enterSession = useEffectEvent(onStart)
  useEffect(() => {
    if (!enteringSession) return
    const controller=new AbortController()
    const timer = window.setTimeout(()=>{if(!service.enter){enterSession();return}void service.enter(controller.signal).then(()=>{if(!controller.signal.aborted)enterSession()}).catch(()=>{if(!controller.signal.aborted){setEnteringSession(false);setEntryFailed(true)}})},1500)
    return () => {window.clearTimeout(timer);controller.abort()}
  }, [enteringSession,service])

  return (
    <ProgramSheet badge={startBadge} variant="start" onClose={onClose} title="شروع جلسهٔ اول با کوچ"
      description="یک ساعت مشاورهٔ رایگان برای شناخت اهداف و چالش‌های شما؛ پس از این جلسه، روند اختصاصی رشد و یادگیری‌تان را با قدرت آغاز خواهیم کرد.">
      {exit => <div className={styles.startActions}>
          {entryFailed&&<p role="alert">ورود به جلسه انجام نشد. دوباره تلاش کنید.</p>}
        <button type="button" disabled={enteringSession} aria-busy={enteringSession} onClick={() => setEnteringSession(true)}>
          {enteringSession ? <PendingLabel>در حال ورود به جلسه</PendingLabel> : 'شروع گفت‌وگو'}
        </button>
        <button type="button" onClick={() => {
          setEnteringSession(false)
          exit(onClose)
        }}>بعداً ادامه می‌دهم</button>
      </div>}
    </ProgramSheet>
  )
}
