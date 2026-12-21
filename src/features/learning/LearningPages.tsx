import { CourseCompleted, MediaState } from './CourseNotices'
import { useLessonResource } from './useLessonResource'
import stateStyles from './CourseNotices.module.css'
import { ScrollArea } from '../../components/ScrollArea/ScrollArea'
import { CompactCourseLayout } from './compactCourseLayout'
import { useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ProgramChevron } from '../../components/ProgramChevron'
import type { Course, CourseStatus, LearningProgress } from './learning'
import { courseProgress, number } from './learning'
import { InactiveControls, LessonPlayer, PlaybackIcon } from './LessonPlayer'
import { CourseArtwork } from './CourseArtwork'
import styles from './Learning.module.css'

const filters = [
  ['not-started', 'شروع‌نشده'],
  ['in-progress', 'در حال یادگیری'],
  ['completed', 'تکمیل‌شده‌ها'],
] as const

const actionLabel: Record<CourseStatus, string> = {
  'not-started': 'شروع دوره',
  'in-progress': 'ادامهٔ یادگیری',
  completed: 'مرور دوره',
}

function Back({ onClick }: { onClick: () => void }) {
  return <button className={styles.back} type="button" onClick={onClick} aria-label="بازگشت">
    <ProgramChevron direction="right" />
  </button>
}

function usePageHeading() {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus({ preventScroll: true }), [])
  return title
}

type CoursePageProps = {
  covered?:boolean
  courses: readonly Course[]
  course: Course
  progress: LearningProgress
  canWatch: boolean
  nav: ReactNode
  onBack: () => void
  onCourse: (id: string) => void
  onLesson: (courseId: string, lessonId: string) => void
}

export function CoursesPage({ courses, course, progress, canWatch, nav, onBack, onCourse, onLesson, covered = false }: CoursePageProps) {
  const showCompletedLessons = useContext(CompactCourseLayout)
  const featured = courseProgress(course, progress)
  const orderedFilters = featured.status === 'not-started' ? filters : [filters[1], filters[0], filters[2]]
  const currentLessonNumber = featured.status === 'completed' ? course.lessons.length : course.lessons.indexOf(featured.next) + 1
  const [filter, setFilter] = useState<CourseStatus>(featured.status)
  const title = usePageHeading()
  const items = courses.filter(item => item.id !== course.id && courseProgress(item, progress).status === filter)
  const percent = Math.floor(featured.completed * 100 / course.lessons.length)
  const stateLabel = featured.status === 'completed' ? 'تکمیل‌شده' : filters.find(([key]) => key === featured.status)?.[1]

  return <section className={styles.screen} aria-label="آموزش" inert={covered} aria-hidden={covered||undefined}>
    <ScrollArea className={styles.scroll}>
      <div className={styles.catalog}>
        <header className={styles.courseHero}>
          <div className={styles.heroArtwork}><CourseArtwork course={course} banner /></div>
          <Back onClick={onBack} />
          <div>
            <h1 ref={title} tabIndex={-1}>{course.title}</h1>
            <p>{!canWatch ? 'پیش‌نمایش قبل از تأیید پرداخت' : featured.status === 'not-started' ? 'از بستهٔ جامع هفت سیستم' : stateLabel}</p>
          </div>
        </header>
        <section className={styles.featured} data-completed={featured.status === 'completed' || undefined} aria-label="دورهٔ منتخب">
          <div className={styles.featureSummary}>
            <CourseArtwork course={course} className={styles.featureImage} />
            <div className={styles.featureCopy} data-english={Boolean(course.englishTitle) || undefined}>
              <span className={styles.badge}>{stateLabel}</span>
              <h2>{course.title}</h2>
              {course.instructor && <span className={styles.instructor} lang="en">{course.instructor}</span>}
              {course.englishTitle && <span className={styles.courseEnglish} lang="en" dir="ltr">{course.englishTitle}</span>}
              <p data-description={Boolean(course.description) || undefined}><span className={styles.mobileCopy}>{course.subtitle}</span>{course.description && <span className={styles.desktopCopy}>{course.description}</span>}</p>
            </div>
          </div>
          <div className={styles.metadata}>
            <span>▷　 جلسه {number(currentLessonNumber)} از {number(course.lessons.length)}</span>
            {course.minutes > 0 && <span>◷　 مدت زمان: {number(course.minutes)} دقیقه</span>}
          </div>
          <div className={styles.progressRow}>
            <span>{number(percent)}٪</span>
            <progress aria-label="پیشرفت دوره" value={percent} max={100} />
          </div>
          <button type="button" className={styles.pill} onClick={() => onLesson(course.id, featured.next.id)}>
            {actionLabel[featured.status]}<ProgramChevron />
          </button>
        </section>

        <div className={styles.filters} role="group" aria-label="وضعیت دوره‌ها">
          {orderedFilters.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} data-accent={showCompletedLessons && id === (featured.status === 'completed' ? 'completed' : 'in-progress') || undefined}
            onClick={() => setFilter(id)}>{label}</button>)}
        </div>
        {showCompletedLessons && filter === 'completed' && featured.completed === course.lessons.length &&
          <section className={styles.syllabus} aria-label="درس‌های گذرانده‌شده">
            <header><h2>سرفصل‌های دوره</h2><span>{number(featured.completed)} درس</span></header>
            <ol>{course.lessons.map((lesson, index) => (
              <li key={lesson.id}>
                <button type="button" onClick={() => onLesson(course.id, lesson.id)}>
                  <span>{number(index + 1)}</span><strong>{lesson.title}</strong>
                  <span className={styles.lessonIndicator} data-done="true" aria-label="تکمیل شد">✓</span>
                </button>
              </li>
            ))}</ol>
          </section>}
        <ul className={styles.courses} tabIndex={0} aria-label="دوره‌های موجود">
          {items.map(item => <li key={item.id}>
            <button type="button" className={styles.courseCard} onClick={() => onCourse(item.id)}>
              <CourseArtwork course={item} />
              <span className={styles.cardCopy}><strong>{item.title}</strong><small className={item.englishTitle ? styles.instructorSubtitle : undefined}>{item.subtitle}</small>
                {item.englishTitle && <span className={styles.courseEnglish} lang="en" dir="ltr">{item.englishTitle}</span>}
                <span>▷　 جلسه {number(1)} از {number(item.lessons.length)}</span>
              </span><ProgramChevron />
            </button>
          </li>)}
        </ul>
      </div>
    </ScrollArea>
    {nav}
  </section>
}

function CourseRoadmap({ course, progress, activeId, preview }: {
  course: Course
  progress: LearningProgress
  activeId: string
  preview: boolean
}) {
  const active = course.lessons.findIndex(lesson => lesson.id === activeId)
  const { completed } = courseProgress(course, progress)
  return <section className={styles.courseRoadmap} aria-label="پیشرفت درس‌ها">
    <h2>{course.title}</h2>
    <div><p>درس {number(active + 1)} از {number(course.lessons.length)}</p>
      <p>{preview ? `${number(course.lessons.length)} درس` : `${number(completed)} از ${number(course.lessons.length)} تکمیل شده`}</p>
    </div>
    <ol>
      {course.lessons.map((lesson, index) => <li key={lesson.id}
        data-done={!preview && progress.read(course.id, lesson.id).completed || undefined}
        aria-current={lesson.id === activeId ? 'step' : undefined}>
        <span aria-hidden="true" />{number(index + 1)}
      </li>)}
    </ol>
  </section>
}

export function LessonPage({ course, lessonId, progress, canWatch, nav, onBack, onLesson, onOffer }: {
  course: Course
  lessonId: string
  progress: LearningProgress
  canWatch: boolean
  nav: ReactNode
  onBack: () => void
  onLesson: (id: string) => void
  onOffer: () => void
}) {
  const compact = useContext(CompactCourseLayout)
  const index = course.lessons.findIndex(lesson => lesson.id === lessonId)
  const lesson = course.lessons[index]
  const next = course.lessons[index + 1]
  const hasUnfinishedLessons = courseProgress(course, progress).status !== 'completed'
  const title = usePageHeading()
  const [initial] = useState(() => progress.read(course.id, lessonId))
  const [completed, setCompleted] = useState(initial.completed)
  const {resource,reload}=useLessonResource(course,lessonId,canWatch)
  const sample = canWatch&&resource.kind==='ready'?resource.sample:undefined
  const [lessonNotice,setLessonNotice]=useState(false),[courseNotice,setCourseNotice]=useState(false)
  const announced=useRef(initial.completed)
  const player = useRef<{ toggle: () => void; pause:()=>void }>(null)
  const [playing, setPlaying] = useState(false)

  function saveProgress(seconds:number,ended:boolean){
    const done=announced.current||ended
    progress.save(course.id,lessonId,{seconds,completed:done})
    if(ended){setCompleted(true);if(!announced.current){announced.current=true;if(courseProgress(course,progress).status==='completed')setCourseNotice(true);else setLessonNotice(true)}}
  }
  return <><section className={styles.screen} aria-label="درس" data-learning="lesson" inert={courseNotice}>
    <ScrollArea className={styles.scroll} contentClassName={styles.lessonBody}>
      <header className={styles.lessonHero} data-locked={!canWatch || undefined}
        data-resume={initial.completed || initial.seconds > 0 || undefined}>
        <Back onClick={onBack} />
        <p className={styles.lessonBreadcrumb}>{course.title}</p>
        <h1 className={styles.videoTitle} data-title-length={lesson.title.length > 40 ? 'long' : undefined}
          ref={title} tabIndex={-1}>{lesson.title}</h1>
        {sample ? <>
          <LessonPlayer ref={player} sample={sample} initial={initial} playing={playing} completedNotice={lessonNotice} onPlayingChange={value=>{setPlaying(value);if(value)setLessonNotice(false)}} onProgress={saveProgress}/>
        </> : canWatch?<div className={styles.player} data-resource={resource.kind}>
          <img className={stateStyles.resourcePoster} src={course.sample?.poster??course.image} alt=""/>
          <MediaState kind={resource.kind==='ready'?'missing':resource.kind} onRetry={reload}/>
          <div className={styles.controls} aria-label="کنترل‌های پخش غیرفعال"><button type="button" disabled aria-label="پخش ویدیو"><PlaybackIcon playing={false}/></button><time>00:00</time><input type="range" aria-label="موقعیت پخش" disabled value={0} readOnly/>{compact ? <InactiveControls /> : <span>1×</span>}</div>
        </div>:<div className={styles.locked}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="6" y="10" width="12" height="11" rx="2" /><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3M12 14v3" />
          </svg>
          <h2>پیش‌نمایش سرفصل‌ها</h2>
          <p>{canWatch ? 'ویدیوی نمونهٔ این دوره در دسترس نیست.' : 'پخش درس پس از تأیید پرداخت در دسترس است.'}</p>
          {!canWatch && <button type="button" onClick={onOffer}>مشاهدهٔ بسته</button>}
        </div>}
      </header>
      <CourseRoadmap course={course} progress={progress} activeId={lessonId} preview={!canWatch} />
      <section className={styles.syllabus}>
        <header><h2>سرفصل‌های دوره</h2><span>{number(course.lessons.length)} درس</span></header>
        <ol>
          {course.lessons.map((item, position) => {
            const current = item.id === lessonId
            const done = progress.read(course.id, item.id).completed
            return <li key={item.id}>
              <button type="button" aria-current={current ? 'page' : undefined} aria-pressed={current && sample ? playing : undefined}
                onClick={() => { if (current && sample) player.current?.toggle(); else if (!current) onLesson(item.id) }}>
                <span>{number(position + 1)}</span><strong>{item.title}</strong>
                <span className={styles.lessonIndicator} data-done={done || undefined} aria-hidden="true">
                  {current && sample && !(compact && done && !playing) ? <PlaybackIcon playing={playing} /> : done ? '✓' : <ProgramChevron />}
                </span>
              </button>
            </li>
          })}
        </ol>
      </section>
      {canWatch && !completed && <button className={styles.next} type="button" onClick={() => {
        player.current?.pause()
        saveProgress(progress.read(course.id,lessonId).seconds,true)
        setPlaying(false)
      }}>
        تکمیل آزمایشی درس<ProgramChevron />
      </button>}
      {canWatch && completed && !next && <button className={styles.next} type="button" onClick={onBack}>
        بازگشت به دوره‌ها<ProgramChevron />
      </button>}
      {canWatch && completed && next && hasUnfinishedLessons && <button className={styles.next} type="button" onClick={() => onLesson(next.id)}>
        درس بعدی<ProgramChevron />
      </button>}
    </ScrollArea>
    {nav}
  </section>{courseNotice&&<CourseCompleted onReview={()=>{setCourseNotice(false);onLesson(course.lessons[0].id)}} onBack={onBack}/>}</>
}
