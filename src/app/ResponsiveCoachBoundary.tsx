import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useWideLayout } from './useWideLayout'
import styles from './App.module.css'

/** Defer the wide room without discarding a mobile session on rotation. */
export function ResponsiveCoachBoundary({ room, onHome, children }: { room: boolean; onHome: () => void; children: ReactNode }) {
  const wide = useWideLayout()
  const [visitedMobile, setVisitedMobile] = useState(!wide)
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const media = matchMedia('(min-width: 600px)')
    const visit = () => { if (!media.matches) setVisitedMobile(true) }
    media.addEventListener('change', visit)
    return () => media.removeEventListener('change', visit)
  }, [])
  useEffect(() => {
    if (wide && room) content.current?.querySelectorAll('video,audio').forEach(media => {
      if (media instanceof HTMLMediaElement) media.pause()
    })
  }, [wide, room])
  return <>
    {wide && room && <section className={styles.deferredRoom}>
      <h1>اتاق کوچ در نسخهٔ دسکتاپ در حال آماده‌سازی است</h1>
      <p>برای جلسه از نسخهٔ موبایل استفاده کنید.</p>
      <button onClick={onHome}>بازگشت به خانه</button>
    </section>}
    <div ref={content} hidden={wide && room} style={{ height: '100%' }}>
      {(!wide || visitedMobile || !room) && children}
    </div>
  </>
}
