import { useEffect, useRef } from 'react'
import { ProgramChevron } from '../../components/ProgramChevron'
import { handleDialogKey } from '../account/dialogKeyboard'
import { useWideLayout } from '../../app/useWideLayout'
import styles from './ProfileNotice.module.css'

const profileNotices = {
 'industry-missing': { title: 'حوزه‌ای پیدا نشد', description: 'عبارت دیگری جست‌وجو کنید.', primary: 'پاک کردن جستجو' },
 'draft-unavailable': { title: 'پیش‌نویس قبلی در دسترس نیست', description: 'پرسش‌نامه را دوباره تکمیل کنید.', primary: 'تکمیل دوباره' },
 incomplete: { title: 'یک پاسخ هنوز تکمیل نشده است', description: 'برای شروع گفت‌وگو، این پاسخ را تکمیل کنید.', primary: 'تکمیل پاسخ', desktop: 'تکمیل پاسخ‌ها' },
 'submit-failed': { title: 'اطلاعات ثبت نشد', description: 'پاسخ‌های شما حفظ شده‌اند. لطفاً دوباره تلاش کنید.', desktopDescription: 'پاسخ‌های شما حفظ شده‌اند.', primary: 'تلاش دوباره', desktop: 'تلاش مجدد' },
 'draft-failed': { title: 'پیش‌نویس ذخیره نشد', description: 'در این مرورگر، پاسخ‌ها پس از خروج حفظ نمی‌شوند.', primary: 'تکمیل پاسخ', desktop: 'تلاش مجدد' },
} as const
export type ProfileNoticeKind = keyof typeof profileNotices
export function ProfileNotice({ kind, onAction, onClose }: { kind: ProfileNoticeKind; onAction: () => void; onClose: () => void }) {
 const wide = useWideLayout(), copy = profileNotices[kind], title = useRef<HTMLHeadingElement>(null)
 useEffect(() => {
  const previous = document.activeElement
  title.current?.focus({ preventScroll: true })
  return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true }) }
 }, [])
 return <div className={styles.overlay} data-profile-notice={kind} onKeyDown={event => handleDialogKey(event, onClose)}>
  <section className={styles.notice} role="dialog" aria-modal="true" aria-labelledby="profile-notice-title" aria-describedby="profile-notice-copy">
   <div><h2 id="profile-notice-title" ref={title} tabIndex={-1}>{copy.title}</h2><p id="profile-notice-copy">{wide && 'desktopDescription' in copy ? copy.desktopDescription : copy.description}</p></div>
   <button type="button" onClick={onAction}>{wide && 'desktop' in copy ? copy.desktop : copy.primary}<ProgramChevron /></button>
  </section>
 </div>
}
