import { createContext } from 'react'

export const actionNotices = {
 connection:{title:'ارتباط با سرویس برقرار نشد',detail:'برای دریافت اطلاعات دوباره تلاش کنید.',primary:'تلاش دوباره',toast:true},
 denied:{title:'دسترسی به این بخش فعال نیست',detail:'دسترسی شما به این بخش در حال حاضر فعال نیست.',primary:'بازگشت به برنامه'},
 'not-found':{title:'این اقدام در دسترس نیست',detail:'این اقدام در برنامهٔ فعلی شما وجود ندارد.',primary:'بازگشت به برنامه'},
 unsaved:{title:'اصلاحیه هنوز ذخیره نشده است',detail:'بدون ذخیره از این صفحه خارج می‌شوید؟',primary:'ادامهٔ ویرایش',secondary:'خروج بدون ذخیره'},
 conflict:{title:'اطلاعات این بخش تغییر کرده است',detail:'نسخهٔ جدید را دریافت کنید و دوباره بررسی کنید.',primary:'دریافت نسخهٔ جدید',secondary:'بازگشت به ویرایش'},
 'status-changed':{title:'وضعیت این اقدام تغییر کرده است',detail:'پیش از ارسال، آخرین وضعیت را بررسی کنید.',primary:'دریافت آخرین وضعیت',secondary:'ادامهٔ ویرایش'},
 'report-failed':{title:'گزارش ثبت نشد',detail:'گزارش شما حفظ شده است؛ دوباره تلاش کنید.',primary:'تلاش دوباره',toast:true},
 'revision-failed':{title:'ارسال اصلاحیه انجام نشد',detail:'متن و فایل انتخاب‌شده حفظ شده‌اند.',primary:'تلاش دوباره',toast:true},
 'send-failed':{title:'پیام ارسال نشد',detail:'برای ارسال دوباره تلاش کنید.',primary:'ارسال دوباره',toast:true},
 'reply-failed':{title:'پاسخ کوچ دریافت نشد',detail:'پیام شما ارسال شد؛ دریافت پاسخ را دوباره امتحان کنید.',primary:'تلاش دوباره',toast:true},
 'status-failed':{title:'دریافت وضعیت اقدام انجام نشد',detail:'برای دریافت وضعیت دوباره تلاش کنید.',primary:'تلاش دوباره',toast:true},
 'review-waiting':{title:'نتیجهٔ بررسی هنوز آماده نیست',detail:'گزارش شما ثبت شده و در انتظار بررسی کوچ است.',primary:'مشاهدهٔ وضعیت',toast:true},
 'download-failed':{title:'دریافت فایل انجام نشد',detail:'برای دریافت دوبارهٔ فایل تلاش کنید.',primary:'تلاش دوباره',toast:true},
 'upload-failed':{title:'ارسال فایل انجام نشد',detail:'فایل انتخاب‌شده را دوباره ارسال کنید.',primary:'انتخاب دوباره',toast:true},
} as const
export type ActionNoticeKind = keyof typeof actionNotices

export const ActionNoticeDescriptions = createContext<Partial<Record<ActionNoticeKind, string>>>({})
