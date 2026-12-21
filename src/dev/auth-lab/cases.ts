import { notificationCases } from './notificationCases'
import { historyCases } from './historyCases'
import { actionCases } from './actionCases'
import { courseCases } from './courseCases'
import { homeCases } from './homeCases'
import { paymentCases } from './paymentCases'
import { coachingCases } from './coachCases'
import { profilingCases } from './profileCases'
const accountCases = [
 ['01','آغاز','/'], ['02','بارگذاری','/'],
 ['03','معرفی اول','/onboarding'], ['04','معرفی دوم','/onboarding?slide=2'], ['05','معرفی سوم','/onboarding?slide=3'],
 ['06','خوش آمدید','/welcome'], ['07','ساخت حساب','/signup'], ['08','حساب ساخته شد','/account-created'],
 ['09','ورود به حساب','/signin'], ['10','بازیابی رمز عبور','/password/recovery'], ['11','لینک بازیابی ارسال شد','/password/recovery'], ['12','رمز عبور جدید','/password/reset'], ['13','رمز تغییر کرد','/password/reset'],
 ['A01','نام خالی','/signup'],['A02','نام خانوادگی خالی','/signup'],['A03a','ایمیل نامعتبر در ثبت‌نام','/signup'],['A03b','ایمیل نامعتبر در ورود','/signin'],['A03c','ایمیل نامعتبر در بازیابی','/password/recovery'],
 ['A04','شرایط رمز','/signup'],['A05','تکرار رمز ثبت‌نام','/signup'],['A06','پذیرش شرایط','/signup'],['A07','ایمیل تکراری','/signup'],['A09','رمز خالی','/signin'],['A10','ورود نامعتبر','/signin'],['A12','ارسال مجدد لینک','/password/recovery'],['A13','لینک بازیابی نامعتبر','/password/reset'],['A14','رمز جدید ضعیف','/password/reset'],['A15','تکرار رمز جدید','/password/reset'],
 ['A17','روش‌های ورود غیرفعال','/signin'],['A17b','روش‌های ثبت‌نام غیرفعال','/signup'],
 ['A18a','در حال ساخت حساب','/signup'],['A18b','در حال ورود','/signin'],['A18c','در حال ارسال','/password/recovery'],['A18d','در حال تغییر رمز','/password/reset'],
 ['A19a','خطای ساخت حساب','/signup'],['A19b','خطای ورود','/signin'],['A19c','خطای بازیابی','/password/recovery'],['A19d','خطای تغییر رمز','/password/reset'],
 ['A20','درخواست بیش از حد','/signin'],['A21','ورود لغو شد','/signin'],['A22','خطای حساب دیگر','/signin'],['A23a','تأیید ایمیل لازم است','/signup'],['A23b','لینک تأیید نامعتبر','/signup'],['A23c','ایمیل تأیید شد','/signup'],['G06','صفحه پیدا نشد','/missing-auth-page'],
] as const
export const authCases = [...accountCases, ...profilingCases, ...coachingCases, ...paymentCases, ...homeCases, ...courseCases, ...actionCases, ...historyCases, ...notificationCases] as const
export type AuthCaseId = typeof authCases[number][0]
export const findAuthCase = (id: string) => authCases.find(item => item[0] === id)
