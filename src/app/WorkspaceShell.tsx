import type { ReactNode } from 'react'
import { useWideLayout } from './useWideLayout'
import brand from '../assets/desktop/brand-mark.webp'
import avatar from '../assets/coach/summary-profile.png'
import recordIcons from '../assets/desktop/workspace-record-icons.svg?no-inline'
import homeIcons from '../assets/desktop/workspace-home-icons.svg?no-inline'
import programIcons from '../assets/desktop/workspace-program-icons.svg?no-inline'
import learningIcons from '../assets/desktop/workspace-learning-icons.svg?no-inline'
import trackingIcons from '../assets/desktop/workspace-tracking-icons.svg?no-inline'
import receiptIcons from '../assets/desktop/workspace-receipt-icons.svg?no-inline'
import styles from './WorkspaceShell.module.css'

const destinations = [
  ['home', 'خانه', '/home'],
  ['coaching', 'کوچینگ', null],
  ['learning', 'آموزش', '/courses'],
  ['followup', 'پیگیری', '/followup'],
  ['history', 'سوابق', '/history'],
  ['calendar', 'تقویم', '/sessions/calendar'],
] as const

type WorkspaceIconName = typeof destinations[number][0] | 'settings' | 'profile' | 'chevron' | 'chat' | 'bell'
const iconSources = { home: homeIcons, program: programIcons, learning: learningIcons, tracking: trackingIcons, receipt: receiptIcons, records: recordIcons }
type ArtworkFamily = keyof typeof iconSources

function WorkspaceIcon({ name, family, className }: {
  name: WorkspaceIconName
  family: ArtworkFamily
  className?: string
}) {
  if (name === 'calendar') return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 2v6m10-6v6M3 11h18" /></svg>
  return <svg className={className} aria-hidden="true"><use href={`${iconSources[family]}#${name}`} /></svg>
}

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
  const records = layout === 'records'
  const family: ArtworkFamily = records ? 'records' : layout === 'home' ? 'home' : layout === 'courses' ? 'learning' : ['action', 'followup', 'progress'].includes(layout) ? 'tracking' : layout === 'receipt' ? 'receipt' : 'program'
  return <div className={styles.shell} data-workspace={active || undefined} data-layout={layout} data-section={current} data-artwork={family} data-immersive={immersive || undefined} data-overlay-header={overlayHeader || undefined}>
    {active && wide && <>
      <aside className={styles.sidebar}>
        <button className={styles.brand} aria-label="خانه" onClick={() => go('/home')}><img src={brand} alt="Ai Coach" /></button>
        <nav aria-label="منوی فضای کاری">
          {destinations.map(([id, label, path]) => <button key={id} data-destination={id} aria-current={current === id ? 'page' : undefined} onClick={() => { if (id === 'coaching') onCoaching(); else if (path) go(path) }}>
            <span aria-hidden="true"><WorkspaceIcon name={id} family={id === 'home' && current !== 'account' ? 'home' : 'records'} /></span><span>{label}</span>
          </button>)}
        </nav>
        <div className={styles.secondary}>
          <button onClick={() => go('/account')}><WorkspaceIcon name="settings" family="records" /><span>تنظیمات</span></button>
          <button aria-current={current === 'account' ? 'page' : undefined} onClick={() => go('/account')}><WorkspaceIcon name="profile" family="records" /><span>پروفایل</span></button>
        </div>
      </aside>
      {!immersive && <header className={styles.header}>
        <button onClick={() => go('/account')}><img src={avatar} alt="" /><span>سامان عزیز</span><WorkspaceIcon name="chevron" family="home" className={styles.profileChevron} /></button>
        <button aria-label="گفت‌وگو با کوچ" onClick={onCoaching}><WorkspaceIcon name="chat" family="records" className={styles.chatIcon} /></button>
        <button aria-label="اعلان‌ها" onClick={() => go('/notifications')}><WorkspaceIcon name="bell" family="records" /><span className={styles.notificationDot} aria-hidden="true" /></button>
      </header>}
    </>}
    <div className={styles.content}>{children}</div>
  </div>
}
