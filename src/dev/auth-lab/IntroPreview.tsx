import app from '../../app/App.module.css'
import { useLayoutEffect, type ReactNode } from 'react'
import { OpeningSplash } from '../../components/OpeningSplash/OpeningSplash'
import styles from './IntroPreview.module.css'

export function IntroPreview({ id, children }: { id: string; children: ReactNode }) {
  useLayoutEffect(() => {
    if (id !== '01' && id !== '02') return
    const animations = document.querySelector('[data-splash]')?.getAnimations({ subtree: true })
    animations?.forEach(animation => {
      animation.pause()
      animation.currentTime = id === '01' ? 2300 : 3400
    })
  }, [id])

  if (id === '01' || id === '02') {
    return <div data-splash className={app.app + ' ' + styles.splash}><OpeningSplash /></div>
  }

  return <div className={styles.frame} data-intro={id}>{children}</div>
}
