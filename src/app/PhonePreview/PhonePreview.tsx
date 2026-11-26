import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import styles from './PhonePreview.module.css'

export function PhonePreview({ children, variant }: {
  children: ReactNode
  variant: 'opening' | 'onboarding' | 'welcome' | 'account' | 'recovery' | 'profile' | 'coach' | 'summary' | 'home' | 'followup' | 'package'
}) {
  const surface = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = surface.current
    if (!element) return
    const measure = () => {
      if (matchMedia('(min-width: 600px)').matches) element.style.setProperty('--raya-surface-height', element.clientHeight + 'px')
      else element.style.removeProperty('--raya-surface-height')
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [])
  return (
    <div className={styles.frame} data-variant={variant} ref={surface}>
      {children}
    </div>
  )
}
