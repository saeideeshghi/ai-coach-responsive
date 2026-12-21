import { ProgramSheet } from '../../components/ProgramSheet/ProgramSheet'
import { ProgramChevron } from '../../components/ProgramChevron'
import { PendingLabel } from '../account/PendingLabel'
import { useWideLayout } from '../../app/useWideLayout'
import warning from './payment-incomplete.svg'
import styles from './HomeNotice.module.css'
const copy={
 slow:{title:'آماده‌سازی بیشتر از معمول طول کشید',description:'وضعیت برنامه را دوباره بررسی کنید.',primary:'بررسی وضعیت'},
 'not-ready':{title:'برنامه هنوز آماده نشده است',description:'می‌توانید وضعیت آماده‌سازی را بررسی کنید.',primary:'بررسی دوباره'},
 expired:{title:'دوباره وارد حساب شوید',description:'برای ادامه، دوباره وارد حساب کاربری‌تان شوید.',primary:'ورود به حساب'},
} as const
export function HomeNotice({kind,pending,failed,onPrimary,onHome}:{kind:keyof typeof copy;pending:boolean;failed:boolean;onPrimary:()=>void;onHome:()=>void}){
 const value=copy[kind],wide=useWideLayout()
 return <div className={styles.host}><ProgramSheet billing badge={warning} variant={'home-'+kind} dismissible={!pending} onClose={onHome} title={value.title} description={value.description}>
  <div className={styles.actions}>{failed&&<p role="alert">بررسی وضعیت انجام نشد. دوباره تلاش کنید.</p>}<button type="button" disabled={pending} onClick={onPrimary}>{pending?<PendingLabel>در حال بررسی</PendingLabel>:<><ProgramChevron/>{value.primary}</>}</button><button type="button" disabled={pending} onClick={onHome}>{kind==='expired'&&!wide?'بازگشت':'بازگشت به خانه'}</button></div>
 </ProgramSheet></div>
}
export function HomeFeedbackNotice({pending,failed,onOpen}:{pending:boolean;failed:boolean;onOpen:()=>void}){
 return <aside className={styles.feedback} role="status" aria-label="بازخورد کوچ"><h2>بازخورد کوچ آماده است</h2><p>{failed?'دریافت بازخورد انجام نشد. دوباره تلاش کنید.':'نتیجهٔ بررسی اقدام را ببینید.'}</p><button type="button" disabled={pending} onClick={onOpen}>{pending?<PendingLabel>در حال دریافت</PendingLabel>:'مشاهده'}</button></aside>
}
export function HomeUnavailable({onHome}:{onHome:()=>void}){
 return <section className={styles.unavailable}><div role="alert"><h2>این بخش موقتاً در دسترس نیست</h2><p>سرویس در حال نگه‌داری است. بعداً دوباره بررسی کنید.</p></div><button type="button" onClick={onHome}><ProgramChevron/>بازگشت به خانه</button></section>
}
