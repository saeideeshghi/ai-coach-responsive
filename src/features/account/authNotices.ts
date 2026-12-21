export const authNotices = {
 'expired-link': { title: 'لینک بازیابی معتبر نیست', description: 'لینک تازه‌ای برای بازیابی رمز بگیرید.', primary: 'درخواست لینک بازیابی', secondary: 'ویرایش ایمیل' },
 'invalid-credentials': { title: 'ایمیل یا رمز عبور درست نیست', description: 'دوباره تلاش کنید یا رمز خود را بازیابی کنید.', primary: 'تلاش دوباره', secondary: 'بازیابی رمز' },
 'signup-failed': { title: 'ساخت حساب انجام نشد', description: 'اطلاعات فرم حفظ شده است.\nلطفاً اینترنت خود را بررسی کرده و دوباره تلاش کنید.', primary: 'تلاش دوباره' },
 'signin-failed': { title: 'ورود انجام نشد', description: 'برای ورود به حساب دوباره تلاش کنید.', primary: 'تلاش دوباره' },
 'recovery-failed': { title: 'درخواست بازیابی انجام نشد', description: 'ایمیل را بررسی کنید و دوباره تلاش کنید.', primary: 'تلاش دوباره', secondary: 'بازگشت به مرحلهٔ قبل' },
 'reset-failed': { title: 'تغییر رمز انجام نشد', description: 'اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.', primary: 'تلاش دوباره', secondary: 'بازگشت به مرحلهٔ قبل' },
 'provider-failed': { title: 'ورود با حساب دیگر انجام نشد', description: 'دوباره تلاش کنید یا با ایمیل وارد شوید.', primary: 'تلاش دوباره', secondary: 'ورود با ایمیل' },
 'email-unverified': { title: 'ایمیل‌تان را تأیید کنید', description: 'برای ادامه، لینک تأیید ایمیل را باز کنید.', primary: 'ارسال مجدد لینک', secondary: 'ویرایش ایمیل', blurred: true },
 'invalid-verification': { title: 'لینک تأیید معتبر نیست', description: 'برای ادامه یک لینک تازه بگیرید.', primary: 'دریافت لینک تازه', secondary: 'تغییر ایمیل', blurred: true },
 'email-verified': { title: 'ایمیل تأیید شد', description: 'اکنون می‌توانید تکمیل اطلاعات کسب‌وکار را شروع کنید.', primary: 'شروع تکمیل اطلاعات', secondary: 'بازگشت', blurred: true, success: true },
} as const
export type AuthNoticeKind = keyof typeof authNotices
export const authToasts = {
 'rate-limited': { title: 'تعداد درخواست‌ها بیش از حد مجاز است', description: 'کمی بعد دوباره تلاش کنید.' },
 cancelled: { title: 'ورود لغو شد', description: 'برای ادامه یکی از روش‌های ورود را انتخاب کنید.' },
 resent: { title: 'درخواست ارسال مجدد ثبت شد', description: 'صندوق ورودی ایمیل را بررسی کنید.', success: true },
} as const
export type AuthToastKind = keyof typeof authToasts

export function authFailure(code: import('./authService').AuthErrorCode, operation: 'signup' | 'signin' | 'recovery' | 'reset'): { notice?: AuthNoticeKind; toast?: AuthToastKind } {
 if (code === 'rate-limited' || code === 'cancelled') return { toast: code }
 if (code === 'invalid-credentials' || code === 'provider-failed' || code === 'email-unverified' || code === 'invalid-verification') return { notice: code }
 return { notice: `${operation}-failed` }
}
