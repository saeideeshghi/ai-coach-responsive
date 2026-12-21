import { PendingLabel } from '../account/PendingLabel'
import { ProgramChevron } from '../../components/ProgramChevron'
import { ProgramSheet } from '../../components/ProgramSheet/ProgramSheet'
import warning from '../program/payment-incomplete.svg'
import styles from './CourseNotices.module.css'
export type MediaStatus='missing'|'not-found'|'playback'|'loading'|'completed'
const copy={
 missing:{title:'ویدیوی درس در دسترس نیست',detail:'می‌توانید به سرفصل‌ها یا درس بعدی بروید.'},
 'not-found':{title:'محتوای آموزشی پیدا نشد',detail:'می‌توانید سرفصل‌های دوره را ببینید.'},
 playback:{title:'ویدیو پخش نشد',detail:'پخش را دوباره امتحان کنید.'},
 loading:{title:'ویدیو در حال بارگذاری است',detail:'پخش پس از دریافت داده ادامه می‌یابد.'},
 completed:{title:'این درس تکمیل شد',detail:'درس بعدی در دسترس است.'},
} as const
export function MediaState({kind,onRetry}:{kind:MediaStatus;onRetry?:()=>void}){
 const value=copy[kind]
 return <div className={styles.mediaState} data-media-state={kind} role={kind==='playback'||kind==='missing'||kind==='not-found'?'alert':'status'}><h2>{value.title}</h2><p>{value.detail}</p>{onRetry&&kind!=='completed'&&kind!=='loading'&&<button type="button" onClick={onRetry}>بررسی دوباره</button>}{kind==='loading'&&<span className={styles.progress} aria-hidden="true"/>}</div>
}
export function MediaHint({kind}:{kind:'captions'|'fullscreen'}){
 return <p className={styles.hint} role="status"><strong>{kind==='captions'?'زیرنویس در دسترس نیست':'تمام‌صفحه در دسترس نیست'}</strong><small>{kind==='fullscreen'?'پخش در همین صفحه ادامه دارد.':'می‌توانید بدون زیرنویس ادامه دهید.'}</small></p>
}
export function CourseFailure({kind,onRetry,pending=false}:{pending?:boolean;kind:'catalog'|'section'|'not-found';onRetry:()=>void}){
 return <div className={styles.failure} data-failure={kind}><section role="alert"><div><h2>{kind==='catalog'?'دریافت دوره‌ها انجام نشد':kind==='not-found'?'محتوای آموزشی پیدا نشد':'این بخش باز نشد'}</h2><p>{kind==='catalog'?'برای دریافت فهرست دوره‌ها دوباره تلاش کنید.':'برای بازکردن این بخش دوباره تلاش کنید.'}</p></div><button type="button" disabled={pending} onClick={onRetry}>{pending?<PendingLabel>در حال دریافت</PendingLabel>:'تلاش دوباره'}<ProgramChevron/></button></section></div>
}
export function CourseCompleted({onReview,onBack}:{onReview:()=>void;onBack:()=>void}){
 return <div className={styles.complete}><ProgramSheet billing badge={warning} variant="course-completed" title="این دوره تکمیل شد" description="می‌توانید دوره را مرور کنید یا به آموزش برگردید." onClose={onBack}>
 <div className={styles.actions}><button type="button" onClick={onReview}><ProgramChevron/>مرور دوره</button><button type="button" onClick={onBack}>بازگشت به آموزش</button></div>
 </ProgramSheet></div>
}
