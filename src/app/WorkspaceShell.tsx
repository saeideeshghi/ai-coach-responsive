import type { ReactNode } from 'react'
import { useWideLayout } from './useWideLayout'
import brand from '../assets/desktop/brand-mark.webp'
import avatar from '../assets/coach/summary-profile.png'
import coaching from '../assets/coach/summary-coach.svg'
import learning from '../assets/coach/summary-course.svg'
import followup from '../assets/coach/summary-progress.svg'
import bell from '../features/program/home-bell.svg'
import styles from './WorkspaceShell.module.css'

const destinations = [
  ['home', 'خانه', '/home', null],
  ['coaching', 'کوچینگ', null, coaching],
  ['learning', 'آموزش', '/courses', learning],
  ['followup', 'پیگیری', '/followup', followup],
  ['history', 'سوابق', '/history', null],
] as const

export function WorkspaceShell({ active, current, go, onCoaching, children, immersive = false, overlayHeader = false, layout = 'home' }: {
  active: boolean
  current: string
  onCoaching: () => void
  go: (path: string) => void
  children: ReactNode
  immersive?: boolean
  overlayHeader?: boolean
  layout?: string
}) {
  const wide = useWideLayout()
  return <div className={styles.shell} data-workspace={active || undefined} data-layout={layout} data-immersive={immersive || undefined} data-overlay-header={overlayHeader || undefined}>
    {active && wide && <>
      <aside className={styles.sidebar}>
        <button className={styles.brand} aria-label="خانه" onClick={() => go('/home')}><img src={brand} alt="Ai Coach" /></button>
        <nav aria-label="منوی فضای کاری">
          {destinations.map(([id, label, path, icon]) => <button key={id} aria-current={current === id ? 'page' : undefined} onClick={() => { if (id === 'coaching') onCoaching(); else if (path) go(path) }}>
            <span aria-hidden="true">{icon ? <img src={icon} alt="" /> : id === 'history' ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9.5" /><path d="M12 5v7l5 3" strokeLinecap="round" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z" /></svg>}</span><span>{label}</span>
          </button>)}
        </nav>
        <div className={styles.secondary}>
          <button onClick={() => go('/account')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m9 3-.8 2.4-2.4 1L3.5 6l-1 3 1.8 1.8v2.4L2.5 15l1 3 2.3-.4 2.4 1L9 21h6l.8-2.4 2.4-1 2.3.4 1-3-1.8-1.8v-2.4L21.5 9l-1-3-2.3.4-2.4-1L15 3H9Z"/><circle cx="12" cy="12" r="3.5"/></svg>تنظیمات</button>
          <button aria-current={current === 'account' ? 'page' : undefined} onClick={() => go('/account')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21v-3c0-6 16-6 16 0v3H4Z"/></svg>پروفایل</button>
        </div>
      </aside>
      {!immersive && <header className={styles.header}>
        <button onClick={() => go('/account')}><img src={avatar} alt="" /><span>سامان عزیز</span><svg className={styles.profileChevron} aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" /></svg></button>
        <button aria-label="گفت‌وگو با کوچ" onClick={onCoaching}><svg className={styles.chatIcon} aria-hidden="true" viewBox="0 0 32 32" fill="none"><path d="M5 4h19a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5H12l-9 5V6a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M9 10h13M9 16h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></button>
        <button aria-label="اعلان‌ها" onClick={() => go('/notifications')}><img src={bell} alt="" /></button>
      </header>}
    </>}
    <div className={styles.content}>{children}</div>
  </div>
}
