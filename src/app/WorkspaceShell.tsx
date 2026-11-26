import type { ReactNode } from 'react'
import { useWideLayout } from './useWideLayout'
import brand from '../assets/desktop/brand-mark.webp'
import avatar from '../assets/coach/summary-profile.png'
import coaching from '../assets/coach/summary-coach.svg'
import learning from '../assets/coach/summary-course.svg'
import followup from '../assets/coach/summary-progress.svg'
import history from '../assets/coach/summary-history.svg'
import bell from '../features/program/home-bell.svg'
import chat from '../features/program/home-chat.svg'
import styles from './WorkspaceShell.module.css'

const destinations = [
  ['home', 'خانه', '/home', null],
  ['coaching', 'کوچینگ', null, coaching],
  ['learning', 'آموزش', '/courses', learning],
  ['followup', 'پیگیری', '/followup', followup],
  ['history', 'سوابق', '/history', history],
] as const

export function WorkspaceShell({ active, current, go, onCoaching, children }: {
  active: boolean
  current: string
  onCoaching: () => void
  go: (path: string) => void
  children: ReactNode
}) {
  const wide = useWideLayout()
  return <div className={styles.shell} data-workspace={active || undefined}>
    {active && wide && <>
      <aside className={styles.sidebar}>
        <button className={styles.brand} aria-label="خانه" onClick={() => go('/home')}><img src={brand} alt="Ai Coach" /></button>
        <nav aria-label="منوی فضای کاری">
          {destinations.map(([id, label, path, icon]) => <button key={id} aria-current={current === id ? 'page' : undefined} onClick={() => { if (id === 'coaching') onCoaching(); else if (path) go(path) }}>
            <span aria-hidden="true">{icon ? <img src={icon} alt="" /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z" /></svg>}</span><span>{label}</span>
          </button>)}
        </nav>
        <div className={styles.secondary}>
          <button disabled title="تنظیمات دسکتاپ در مرحلهٔ بعد آماده می‌شود">تنظیمات</button>
          <button onClick={() => go('/account')}>پروفایل</button>
        </div>
      </aside>
      <header className={styles.header}>
        <button onClick={() => go('/account')}><img src={avatar} alt="" />سامان عزیز</button>
        <button aria-label="گفت‌وگو با کوچ" onClick={onCoaching}><img src={chat} alt="" /></button>
        <button aria-label="اعلان‌ها" onClick={() => go('/notifications')}><img src={bell} alt="" /></button>
      </header>
    </>}
    <div className={styles.content}>{children}</div>
  </div>
}
