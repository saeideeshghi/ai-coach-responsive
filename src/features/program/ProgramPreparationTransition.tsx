import type { HomeService } from './homeService'
import { useEffect, useEffectEvent, useState } from 'react'
import styles from './ProgramPreparationTransition.module.css'

export function ProgramPreparationTransition({ readyAt, onDone, service, onFailed }: { readyAt: number; onDone: () => void; service?:HomeService; onFailed?:()=>void }) {
  const done = useEffectEvent(onDone)
  const failed=useEffectEvent(()=>onFailed?.())

  const [duration] = useState(() => Math.max(0, readyAt - Date.now()))

  useEffect(() => {
    const controller=new AbortController()
    let delayComplete=false,requestComplete=!service?.waitForProgram
    const finish=()=>{if(!controller.signal.aborted&&delayComplete&&requestComplete)done()}
    const timer = window.setTimeout(()=>{delayComplete=true;finish()}, Math.max(0, readyAt - Date.now()))
    if(service?.waitForProgram)void service.waitForProgram(controller.signal).then(()=>{requestComplete=true;finish()}).catch(()=>{if(!controller.signal.aborted)failed()})
    return () => {window.clearTimeout(timer);controller.abort()}
  }, [readyAt,service])

  return (
    <div className={styles.overlay} role="status" aria-label="آماده‌سازی برنامه"
      style={{ '--preparation-time': duration + 'ms' } as React.CSSProperties}>
      <div className={styles.message}>
        <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
        <strong>در حال آماده‌سازی برنامهٔ اختصاصی شما</strong>
        <p>برنامهٔ کوچینگ شما بر اساس جمع‌بندی جلسه و بستهٔ انتخابی در حال آماده‌سازی است.</p>
      </div>
    </div>
  )
}
