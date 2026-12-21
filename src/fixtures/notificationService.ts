import type { NotificationService,NotificationTarget } from '../features/records/notificationService'
import { alerts,records } from './records'
import avatar from '../assets/coach/summary-profile.png'
const summary='مسئولیت‌های تیم روشن‌تر شده‌اند. پایش شاخص‌های فروش به ادامهٔ کار نیاز دارد.'
const details={goals:[{title:'شفافیت نقش‌ها',percent:85},{title:'تفویض مسئولیت',percent:75},{title:'پایش عملکرد',percent:60}],impact:'جلسه‌های بازبینی منظم شدند و برای هر اقدام، مسئول و زمان پیگیری تعیین شد.',gaps:'پایش فروش هنوز به تعریف شاخص‌ها، داشبورد و چرخهٔ گزارش‌دهی منظم نیاز دارد.',priorities:['تکمیل و راه‌اندازی داشبورد فروش','بهبود تفویض و نظارت بر اجرا','بازتنظیم اهداف فصل بعد بر اساس نتایج']}
const targets:Record<string,NotificationTarget>={summary:{kind:'summary'},action:{kind:'action',id:'compare-roles'},session:{kind:'session',id:'sh-22'},course:{kind:'course'},progress:{kind:'progress'}}
export const demoNotificationService:NotificationService={
 notifications:()=>({items:alerts,readIds:records.readAlerts()}),
 openNotification(id,request){request.signal.throwIfAborted();const target=targets[id];if(target)records.markRead(id);return target},
 account:()=>({profile:records.profile(),settings:records.preferences(),avatar}),
 saveAccount(profile,request){request.signal.throwIfAborted();records.saveProfile(profile);return this.account()},
 saveSettings(settings,request){request.signal.throwIfAborted();return records.savePreferences(settings)},
 // Demo has no server session; a production adapter must revoke the real session here.
 logout(request){request.signal.throwIfAborted()},
 report:systems=>({status:systems.length>0&&systems.every(system=>system.completed)?'ready':'unavailable',summary,details}),
 downloadReport(systems,request){request.signal.throwIfAborted();if(this.report(systems).status!=='ready')throw new Error('Report unavailable');const contents=['گزارش نهایی آزمایشی Ai Coach','','وضعیت هفت سیستم',...systems.map(system=>system.title+' — تکمیل شد'),'','جمع‌بندی مدیریتی',summary,'','میزان تحقق اهداف',...details.goals.map(goal=>goal.title+' — '+goal.percent.toLocaleString('fa-IR')+'٪'),'','اثر بر عملکرد مدیریتی',details.impact,'','شکاف‌های باقی‌مانده',details.gaps,'','اولویت‌های ۹۰ روز آینده',...details.priorities];return {blob:new Blob(['\uFEFF',contents.join('\r\n')],{type:'text/plain;charset=utf-8'}),name:'گزارش-نمونه-Ai Coach.txt'}},
}
