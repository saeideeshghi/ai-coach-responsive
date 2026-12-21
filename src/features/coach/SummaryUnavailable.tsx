import { ProgramChevron } from '../../components/ProgramChevron'
import styles from './SummaryUnavailable.module.css'
export function SummaryUnavailable({kind,onRetry}:{kind:string;onRetry:()=>void;onHome:()=>void}){
 const title=kind==='preparing'?'جمع‌بندی در حال آماده‌شدن است':kind==='preparation-failed'?'آماده‌سازی جمع‌بندی انجام نشد':'جمع‌بندی جلسه در دسترس نیست'
 return <div className={styles.overlay} data-kind={kind}><div className={styles.card} role="alert"><h2>{title}</h2><p>{kind==='preparing'?'پس از آماده‌شدن، در مرکز اعلان‌ها خبر می‌دهیم.':kind==='preparation-failed'?'وضعیت جمع‌بندی را دوباره بررسی کنید.':'دریافت جمع‌بندی را دوباره بررسی کنید.'}</p></div><button type="button" onClick={onRetry}><ProgramChevron/>تلاش دوباره</button></div>
}
