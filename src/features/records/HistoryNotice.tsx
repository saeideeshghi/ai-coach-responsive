import type { ReactNode } from 'react'
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton'
import { PendingLabel } from '../account/PendingLabel'
import styles from './HistoryNotice.module.css'
const copy={
 'history-failed':['دریافت سوابق انجام نشد','برای دریافت سوابق دوباره تلاش کنید.'],
 'sessions-failed':['دریافت جلسات انجام نشد','برای دریافت جلسات دوباره تلاش کنید.'],
 'session-failed':['جزئیات جلسه دریافت نشد','برای دریافت جزئیات دوباره تلاش کنید.'],
 'session-missing':['این جلسه در سوابق پیدا نشد','از تقویم جلسات جلسهٔ دیگری را انتخاب کنید.'],
 'month-empty':['برای این ماه داده‌ای در دسترس نیست.','ماه دیگری را انتخاب کنید.'],
 'day-empty':['جلسه‌ای برای این روز ثبت نشده است.','برای دیدن جلسه‌ها، روز دیگری را انتخاب کنید.'],
 'recording-unavailable':['ضبط این جلسه در دسترس نیست','خلاصهٔ جلسه همچنان قابل مشاهده است.'],
 'playback-failed':['پخش ضبط انجام نشد','دوباره تلاش کنید.'],
 'notes-filter':['یادداشتی برای این فیلتر پیدا نشد','فیلتر دیگری را انتخاب کنید.'],
 'notes-empty':['هنوز یادداشتی ثبت نکرده‌اید','می‌توانید نخستین یادداشت خود را اضافه کنید.'],
 'notes-search':['جست‌وجوی یادداشت نتیجه‌ای نداشت','عبارت جست‌وجو را تغییر دهید.'],
 'note-missing':['این یادداشت پیدا نشد','به فهرست یادداشت‌ها برگردید.'],
 'notes-failed':['دریافت یادداشت‌ها انجام نشد','برای دریافت یادداشت‌ها دوباره تلاش کنید.'],
 'note-failed':['این یادداشت دریافت نشد','برای دریافت یادداشت دوباره تلاش کنید.'],
 'save-failed':['یادداشت ذخیره نشد','عنوان و متن یادداشت حفظ شده‌اند.'],
 'saved':['یادداشت ذخیره شد','تغییرات شما در فهرست یادداشت‌ها ثبت شد.'],
} as const
export type HistoryNoticeKind=keyof typeof copy
export function HistoryNotice({kind,onRetry,pending=false,action='تلاش دوباره',children}:{kind:HistoryNoticeKind;onRetry?:()=>void;pending?:boolean;action?:string;children?:ReactNode}){
 const value=copy[kind]
 return <section className={styles.notice} data-record-notice={kind} data-success={kind==='saved'||undefined} role={kind.includes('failed')?'alert':'status'}><h2>{value[0]}</h2><p>{value[1]}</p>{onRetry&&<PrimaryButton appearance="program" disabled={pending} onClick={onRetry}>{pending?<PendingLabel>در حال دریافت</PendingLabel>:action}</PrimaryButton>}{children}</section>
}
