import { isolatePreviewStorage } from './previewStorage'
import { MobileFeedback } from '../../features/records/mobileFeedback'
import preview from './RecordsPreview.module.css'
import { StrictMode,useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoNotificationService } from '../../fixtures/notificationService'
import { records,alerts } from '../../fixtures/records'
import { demoProgramActions } from '../../fixtures/actions'
import { markDemoSessionComplete } from '../../fixtures/demoSessionStorage'
import type { NotificationService,NotificationTarget,NotificationEntry } from '../../features/records/notificationService'
import type { RecordRequest } from '../../features/records/historyService'
import type { notificationCases } from './notificationCases'
const wait=(signal:AbortSignal,ms=90)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
const pending=(signal:AbortSignal)=>new Promise<never>((_,reject)=>{signal.throwIfAborted();signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
export function renderNotificationDevelopment(root:HTMLElement,scenario:typeof notificationCases[number]){
 if(matchMedia('(width < 600px)').matches) isolatePreviewStorage()
 const key=scenario[0],id=key.slice(7),calls:string[]=[],counts:Record<string,number>={},requests:({operation:string;input?:unknown}&Omit<RecordRequest,'signal'>)[]=[]
 sessionStorage.removeItem('raya-program-scenario');sessionStorage.removeItem('raya-return-home-after-signin')
 for(const field of ['account','preferences','read'])sessionStorage.removeItem('raya-records:'+field)
 for(const action of demoProgramActions)sessionStorage.removeItem('raya-demo-action:'+action.id+':review')
 if(id==='N11')sessionStorage.setItem('raya-program-scenario','one-system')
 if(['67','67a','R25a','R25b','R26','N12'].includes(id))sessionStorage.setItem('raya-program-scenario','complete')
 sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'notice-order',status:'paid',outcome:'paid',readyAt:0}));markDemoSessionComplete()
 if(id==='N07b')sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'notice-order',status:'incomplete',outcome:'incomplete'}))
 if(id==='N09')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'revision',revised:false}))
 if(id==='N10')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'approved',revised:false}))
 const noticeKinds:Record<string,NotificationTarget>={N03:{kind:'session',id:'sh-22'},N06:{kind:'payment',id:'notice-order'},N07a:{kind:'payment',id:'notice-order'},N07b:{kind:'payment',id:'notice-order'},N08:{kind:'home'},N09:{kind:'action',id:'compare-roles',view:'feedback'},N10:{kind:'action',id:'compare-roles'},N11:{kind:'systems'},N12:{kind:'report'},N13:{kind:'action',id:'compare-roles'},N14:{kind:'account'},N15:{kind:'session',id:'sh-18-am'}}
 const descriptions:Record<string,string>={N03:'جلسهٔ بعدی کوچینگ، سه‌شنبه ۱۲ آبان، ساعت ۱۴ برگزار می‌شود.',N06:'جزئیات همین سفارش در دسترس است.',N07a:'پرداخت این سفارش تأیید شد.',N07b:'پرداخت این سفارش کامل نشد.',N08:'اولین اقدام مسیر خود را ببینید.',N09:'بازخورد اقدام را ببینید و اصلاحیه را ثبت کنید.',N10:'نتیجهٔ بررسی اقدام را ببینید.',N11:'پیشرفت برنامهٔ هفت سیستم را ببینید.',N12:'دستاوردها و اولویت‌های بعدی را مرور کنید.',N13:'برای پیگیری، وضعیت همین اقدام را ببینید.',N14:'اطلاعات امنیت حساب را بررسی کنید.',N15:'ضبط را از جزئیات همان جلسه باز کنید.'}
 const extra:NotificationEntry|undefined=noticeKinds[id]?{id,title:scenario[1].replace(' · مشروط',''),description:descriptions[id],meta:'اکنون',kind:id==='N03'?'session':id==='N14'?'security':['N09','N13','N15'].includes(id)?'summary':'action'}:undefined
 let deviceStatus:'prompt'|'denied'|'granted'='prompt'
 const controls={failNextSave:false,deviceCalls:0,invalidTarget:false}
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);return counts[name]=(counts[name]??0)+1}
 function record(operation:string,request:RecordRequest,input?:unknown){requests.push({operation,operationId:request.operationId,version:request.version,input})}
 const read=()=>{const base=demoNotificationService.notifications(),items=id==='NC05'?[]:extra?id==='N03'?base.items.map(item=>item.id==='session'?extra:item):[extra,...base.items.slice(1)]:base.items;return {items,subtleCards:id==='NC02'||(!!extra&&id!=='N06'),readIds:id==='NC03'?items.map(item=>item.id):id==='NC02'?[...base.readIds,items[0].id]:base.readIds,...(id==='NC10'?{cursor:'page-2'}:{})}}
 const service:NotificationService={...demoNotificationService,
  notifications:read,
  ...(id==='NC06a'?{async loadNotifications(signal:AbortSignal){if(await attempt('load',signal)===1)throw new Error('Feed unavailable');return read()}}:{}),
  ...(id==='NC10'?{async moreNotifications(_cursor:string,signal:AbortSignal){if(await attempt('more',signal)===1)throw new Error('Page unavailable');return {items:[alerts[0],{...alerts[1],id:'later',title:'اعلان صفحهٔ بعد'}],readIds:[]}}}:{}),
  async openNotification(notice,request){const n=await attempt('read',request.signal);record('read',request,{id:notice});if(controls.invalidTarget)return {kind:'payment'};if(id==='NC06b'&&n===1)throw new Error('Read unavailable');if(id==='NC07')return undefined;const target=noticeKinds[notice];if(target){records.markRead(notice);return target}return demoNotificationService.openNotification(notice,request)},
  account(){const value=demoNotificationService.account();return {...value,version:'v1',...(id==='G13'?{avatar:undefined}:{})}},
  async saveAccount(profile,request){const n=await attempt('save',request.signal);record('save',request,profile);if(id==='R17a')return pending(request.signal);if((['G08','R17c'].includes(id)&&n===1)||controls.failNextSave){controls.failNextSave=false;throw new Error('Account write unavailable')}return demoNotificationService.saveAccount(profile,request)},
  async saveSettings(settings,request){const n=await attempt('settings',request.signal);record('settings',request,settings);if(id==='R19a')return pending(request.signal);if(id==='R19b'&&n===1)throw new Error('Settings write unavailable');return demoNotificationService.saveSettings(settings,request)},
  async logout(request){const n=await attempt('logout',request.signal);record('logout',request);if(id==='R22a')return pending(request.signal);if(id==='R22b'&&n===1)throw new Error('Logout unavailable');return demoNotificationService.logout(request)},
  report(systems){const value=demoNotificationService.report(systems);return {...value,...(id==='R26'?{status:'preparing' as const}:id==='R23'?{status:'unavailable' as const}:{})}},
  async downloadReport(systems,request){const n=await attempt('download',request.signal);record('download',request);if(id==='R25a')return pending(request.signal);if(id==='R25b'&&n===1)throw new Error('Download unavailable');return demoNotificationService.downloadReport(systems,request)},
  ...(['W04','W05'].includes(id)?{deviceNotifications:{status:()=>deviceStatus,async request(){controls.deviceCalls++;deviceStatus=id==='W05'?'denied':'granted';return deviceStatus}}}:{}),
 }
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+(id==='R17b'?'/account/edit':scenario[2]),location.origin);address.searchParams.set('auth-case',key);history.replaceState(null,'',address)
 function Scenario(){useEffect(()=>{
  const controller=new AbortController(),signal=controller.signal
  async function prepare(){
   const until=async(test:()=>boolean)=>{for(let n=0;n<300;n++){signal.throwIfAborted();if(test())return;await wait(signal,30)}throw new Error('Notification scenario did not settle')}
   const fill=async(name:string,value:string)=>{await until(()=>Boolean(document.querySelector('input[name="'+name+'"]')));const field=document.querySelector<HTMLInputElement>('input[name="'+name+'"]')!;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(field,value);field.dispatchEvent(new Event('input',{bubbles:true}));await wait(signal,80)}
   const click=async(text:string,scope:ParentNode=document)=>{const find=()=>Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find(b=>b.textContent?.trim()===text);await until(()=>Boolean(find()));find()!.click();await wait(signal,80)}
   await wait(signal,250)
   if(['G08','G10b','R15a','R15b','R17a','R17b','R17c','R18'].includes(id)){
    await fill('name',id==='R15a'?'':matchMedia('(width < 600px)').matches && id!=='G10b'?'سامان رضایی':'سامان رضایی — بررسی')
    if(id==='R15b')await fill('email','invalid-email')
    if(id==='R18')await fill('phone','123')
    if(id==='G10b'){document.querySelector<HTMLButtonElement>('button[aria-label="بازگشت"]')!.click();await wait(signal,100)}
    else {document.querySelector<HTMLFormElement>('form')!.requestSubmit();await wait(signal,120)}
   }
   if(['R19a','R19b','R20'].includes(id)){const switches=Array.from(document.querySelectorAll<HTMLInputElement>('input[role=switch]'));switches[id==='R20'?3:2].click();await wait(signal,150)}
   if(['R21','R22a','R22b'].includes(id)){await click('خروج از حساب');if(id!=='R21')await click('خروج از حساب',document.querySelector('[role=dialog]')!)}
   if(['NC06b','NC07'].includes(id)){document.querySelector<HTMLButtonElement>('button[data-unread]')!.click();await wait(signal,150)}
   if(id==='NC03')await click('خوانده‌نشده')
   if(id==='NC10')await click('اعلان‌های بیشتر')
   if(['W04','W05'].includes(id)){await click('اعلان‌های دستگاه');if(id==='W05')await click('فعال‌کردن اعلان‌ها',document.querySelector('[role=dialog]')!)}
   if(['R25a','R25b'].includes(id))await click('دریافت گزارش نهایی')
   const expected:Record<string,string>={G08:'تغییرات ذخیره نشد',G10b:'تغییرات ذخیره نشده‌اند',R15a:'نام و نام خانوادگی را وارد کنید.',R15b:'آدرس ایمیل معتبر وارد کنید.',R17b:'اطلاعات حساب به‌روزرسانی شد',R17c:'تغییرات ذخیره نشد',R18:'شمارهٔ همراه معتبر وارد کنید.',R19b:'ترجیح اعلان ذخیره نشد',R22b:'خروج از حساب انجام نشد',NC06a:'دریافت اعلان‌ها انجام نشد',NC06b:'وضعیت خواندن ذخیره نشد',NC07:'محتوای این اعلان دیگر در دسترس نیست',NC10:'دریافت اعلان‌های بیشتر انجام نشد',R25b:'دریافت گزارش انجام نشد'}
   if(expected[id])await until(()=>document.body.textContent?.includes(expected[id])??false)
   const pendingOperation:Record<string,string>={R17a:'save',R19a:'settings',R22a:'logout',R25a:'download'}
   if(pendingOperation[id])await until(()=>Boolean(counts[pendingOperation[id]]))
   document.documentElement.dataset.authLabReady=key
  }
  void prepare().catch(error=>{if(!signal.aborted)document.documentElement.dataset.notificationLabError=String(error)})
  return()=>controller.abort()
 },[]);return <div className={preview.notice} data-scenario-id={key}><MobileFeedback.Provider value={matchMedia('(width < 600px)').matches}><App notificationService={service}/></MobileFeedback.Provider></div>}
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id:key,calls,requests,controls},configurable:true})
 createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
