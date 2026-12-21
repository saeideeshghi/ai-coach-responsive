import { useState } from 'react'
import { useMobileHistory } from './mobileHistory'
import type { ReactNode } from 'react'
import { ScrollArea } from '../../components/ScrollArea/ScrollArea'
import { ProgramChevron } from '../../components/ProgramChevron'
import type { Course, LearningProgress } from '../learning/learning'
import { number } from '../learning/learning'
import styles from './CompletedCourseHistory.module.css'

const date = new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', dateStyle: 'medium' })

export function CompletedCourseHistory({ course, progress, onLesson, onCalendar, onSummary, nav, notice, onBack }: {
  onBack: () => void
  notice?:ReactNode
  course: Course
  progress: LearningProgress
  onLesson: (courseId: string, lessonId: string) => void
  onCalendar: () => void
  onSummary: () => void
  nav: ReactNode
}) {
  const mobile = useMobileHistory()
  const [lessonsOpen, setLessonsOpen] = useState(true)
  const dates = course.lessons.flatMap(lesson => {
    const at = progress.read(course.id, lesson.id).completedAt
    return at === undefined ? [] : [at]
  })
  const completedAt = dates.length ? Math.max(...dates) : undefined
  const summaryCount = course.lessons.filter(lesson => lesson.summary).length
  return <section className={styles.page} aria-label="سوابق دورهٔ تکمیل‌شده">
    <ScrollArea className={styles.scroll}>
      <header className={styles.hero}>
        <span>آخرین دورهٔ تکمیل‌شده</span>
        <h1>{course.title}</h1>
        <p>{completedAt && <time>{date.format(completedAt)}</time>}<strong>✓ تکمیل شد</strong></p>
        {mobile && <button aria-label="بازگشت" onClick={onBack}><ProgramChevron direction="right" /></button>}
        <button aria-label="تقویم جلسات" onClick={onCalendar}>تقویم جلسات<ProgramChevron /></button>
      </header>
      {notice??<><dl className={styles.stats}>
        <div><dt>درس تکمیل‌شده</dt><dd>{number(course.lessons.length)} از {number(course.lessons.length)}</dd></div>
        {course.minutes > 0 && <div><dt>زمان دوره</dt><dd>{number(course.minutes)} دقیقه</dd></div>}
        <div><dt>خلاصهٔ ثبت‌شده</dt><dd>{number(summaryCount)}</dd></div>
      </dl>
      <section className={styles.lessons} aria-labelledby="completed-lessons-title">
        <header><h2 id="completed-lessons-title">درس‌های دوره</h2><span className={styles.lessonCount}><small>{number(course.lessons.length)} درس</small>{mobile && <button type="button" aria-label="نمایش درس‌های دوره" aria-expanded={lessonsOpen} aria-controls="completed-lesson-rows" onClick={() => setLessonsOpen(open => !open)} className={styles.collapse}><ProgramChevron /></button>}</span></header>
        <div id="completed-lesson-rows" hidden={mobile && !lessonsOpen} className={styles.lessonRows} tabIndex={0} role="region" aria-label="درس‌های دورهٔ تکمیل‌شده">
          {course.lessons.map((lesson, index) => {
            const at = progress.read(course.id, lesson.id).completedAt
            return <details key={lesson.id} open={index === 0}>
              <summary><span className={styles.title}>{mobile ? <><b>{number(index + 1)}</b>{lesson.title}</> : <>{number(index + 1)}　{lesson.title}</>}</span>
                <time>{at === undefined ? '—' : date.format(at)}</time><span className={styles.done}>{!mobile && "✓ "}تکمیل شده</span><ProgramChevron /></summary>
              <div className={styles.lessonContent}>
                {!mobile && (lesson.summary ? <p>{lesson.summary}</p> : <p>برای این درس خلاصه‌ای ثبت نشده است.</p>)}
                <div className={styles.lessonActions}>
                  <button type="button" onClick={() => onLesson(course.id, lesson.id)}>بازپخش درس <span aria-hidden="true">▷</span></button>
                  <button type="button" onClick={onSummary}>خلاصهٔ گفت‌وگو <span aria-hidden="true">▤</span></button>
                </div>
              </div>
            </details>
          })}
        </div>
      </section></>}
    </ScrollArea>
    {nav}
  </section>
}
