import { isolatePreviewStorage } from './previewStorage'
import preview from './RecordsPreview.module.css'
import { StrictMode,useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoActions,demoProgramActions } from '../../fixtures/actions'
import { demoCourses } from '../../fixtures/learning'
import { markDemoSessionComplete } from '../../fixtures/demoSessionStorage'
import { ActionNoticeDescriptions } from '../../features/actions/actionNotices'
import { ActionError } from '../../features/actions/action'
import type { ActionService,ActionRequest,ActionReview } from '../../features/actions/action'
import type { actionCases } from './actionCases'
import template from '../../assets/program/role-comparison-template.pdf'
const mobileDescriptions = {
 'revision-failed':'متن و فایل انتخاب‌شده در فرم مانده‌اند.',
 'upload-failed':'فایل دیگری انتخاب کنید یا دوباره تلاش کنید.',
 'status-failed':'آخرین وضعیت دریافت‌شده نمایش داده می‌شود.',
 'review-waiting':'کوچ در حال بررسی همین اقدام است.',
}
const wait=(signal:AbortSignal,ms=90)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
const pending=(signal:AbortSignal)=>new Promise<never>((_,reject)=>{signal.throwIfAborted();signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
export function renderActionDevelopment(root:HTMLElement,scenario:typeof actionCases[number]){
 const mobile=matchMedia('(width < 600px)').matches
 if(mobile) isolatePreviewStorage()
 const key=scenario[0],id=key.slice(7),calls:string[]=[],counts:Record<string,number>={},requests:{operation:string;operationId:string;version?:string;summary?:string;attachmentId?:string;fileName?:string;text?:string}[]=[]
 sessionStorage.removeItem('raya-program-scenario');sessionStorage.removeItem('raya-return-home-after-signin')
 for(const action of demoProgramActions)for(const field of ['review','messages'])sessionStorage.removeItem('raya-demo-action:'+action.id+':'+field)
 for(const course of demoCourses)for(const lesson of course.lessons)sessionStorage.removeItem('raya-lesson:'+course.id+':'+lesson.id)
 if(id==='49e')sessionStorage.removeItem('raya-demo-package-order');else sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'action-order',status:'paid',outcome:'paid',readyAt:0}))
 markDemoSessionComplete()
 const save=(action:string,status:ActionReview['status'],revised=false)=>sessionStorage.setItem('raya-demo-action:'+action+':review',JSON.stringify({status,revised}))
 const feedback=scenario[2].endsWith('/feedback')
 if(feedback||id==='49c'||id==='56')save('compare-roles','revision')
 if(['49a','53','54','T18','T20'].includes(id))save('compare-roles','review')
 if(id==='T10')save('compare-roles','review',true)
 if(['49b','50a','51a','T12','T17a','T17b','55'].includes(id))save('compare-roles','approved')
 if(id==='50b'){save('compare-roles','approved');save('performance-indicators','approved')}
 if(id==='49d')sessionStorage.setItem('raya-program-scenario','complete')
 if(id==='49g')sessionStorage.setItem('raya-program-scenario','one-system')
 if(['51a','T12','T17a','T17b'].includes(id))demoActions.send('performance-indicators','از نقش فروش شروع کنیم. می‌خواهم پیشرفت را با عدد بسنجیم.')
 if(['52','T21'].includes(id))demoActions.send('compare-roles','الگوی مقایسه نقش‌ها را بفرست.')
 if(mobile && (id==='51'||id==='T21')){
  const sentAt=Date.now()-180000
  const messages=id==='51'?[
   {id:'intro',author:'coach',sentAt,text:'سلام سامان. در مقایسهٔ نقش‌های فعلی با ساختار مطلوب، روی کدام بخش کار می‌کنی؟'},
   {id:'question',author:'user',sentAt:sentAt+60000,text:'ساختار فعلی تیم را مشخص کردم. برای پیدا کردن تفاوت‌ها با ساختار مطلوب، کمک می‌خواهم.'},
   {id:'answer',author:'coach',sentAt:sentAt+120000,text:'از مسئولیت‌هایی شروع کن که بین دو یا چند نفر مشترک‌اند. برای هر مورد، نقش فعلی و مطلوب را در یک جدول بنویس.'},
  ]:[
   {id:'template',author:'coach',attachment:true,sentAt,text:'الگوی مقایسهٔ نقش‌ها را با شرایط تیم خودت تکمیل کن.'},
   {id:'guide',author:'coach',sentAt:sentAt+120000,text:'مسئولیت‌های مشترک یا خلأها را مشخص کن. برای هر مورد، مالک تصمیم را در جدول بنویس.'},
  ]
  sessionStorage.setItem('raya-demo-action:compare-roles:messages',JSON.stringify(messages))
 }
 let version='v1',remoteVersion='v1'
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);counts[name]=(counts[name]??0)+1;return counts[name]}
 function record(operation:string,request:ActionRequest,extra:object={}){requests.push({operation,operationId:request.operationId,version:request.version,...extra})}
 const read=(action:string)=>({...demoActions.read(action),version})
 const service:ActionService={...demoActions,read,check:read,
  ...(id==='54'?{async checkReview(action:string,signal:AbortSignal){await attempt('checkReview',signal);return read(action)}}:{}),
  async load(_action,signal){const n=await attempt('load',signal);if(id==='G05')throw new ActionError('denied');if(n===1&&['G02','T18','T20'].includes(id))throw new ActionError(id==='G02'?'connection':id==='T18'?'status-failed':'review-waiting');version=remoteVersion;if(id==='T20'&&n>1)save('compare-roles','approved');if(id==='T24'&&n>1)save('compare-roles','approved')},
  async submitReport(action,revision,request){const operation=revision?'revision':'report';const n=await attempt(operation,request.signal);record(operation,request,revision?{summary:revision.summary,attachmentId:revision.attachmentId,fileName:revision.attachment?.name}:{})
   if(['T15a','T15b'].includes(id))return pending(request.signal)
   if(n===1&&['T16a','T16b'].includes(id))throw new Error('Temporary action write failure')
   if(n===1&&['G11','T24'].includes(id)){remoteVersion='v2';throw new ActionError(id==='G11'?'conflict':'status-changed')}
   if(request.version!==remoteVersion)throw new ActionError('conflict')
   const current=read(action);if(current.status!==(revision?'revision':'current'))throw new ActionError('status-changed')
   demoActions.submit(action,revision?{summary:revision.summary,attachmentName:revision.attachmentName,attachmentId:revision.attachmentId}:undefined)
  },
  ...(['T17a','T17b'].includes(id)?{
   async sendMessage(action:string,text:string,request:ActionRequest){const n=await attempt('send',request.signal);record('send',request,{text});if(id==='T17a'&&n===1)throw new Error('Send unavailable');const messages=demoActions.send(action,text);if(id==='T17b'&&n===1){sessionStorage.setItem('raya-demo-action:'+action+':messages',JSON.stringify(messages.slice(0,-1)));throw new ActionError('reply-failed')}return messages},
   async retryReply(action:string,signal:AbortSignal){await attempt('reply',signal);const messages=[...demoActions.messages(action),{id:crypto.randomUUID(),author:'coach' as const,text:'پاسخ کوچ دریافت شد؛ شاخص‌ها را در جدول ثبت کنید.',sentAt:Date.now()}];sessionStorage.setItem('raya-demo-action:'+action+':messages',JSON.stringify(messages));return messages},
  }:{}),
  ...(['T22a','T22b','T22c','T23b'].includes(id)?{
   async upload(_action:string,file:File,request:ActionRequest){const n=await attempt('upload',request.signal);record('upload',request);if(id==='T22a')return pending(request.signal);if(id==='T22c'&&n===1)throw new Error('Upload unavailable');if(id==='T23b'&&n===1)throw new ActionError('file-unreadable');return {id:'attachment-'+n,name:file.name}},
  }:{}),
  ...(id==='T21'?{async download(_action:string,signal:AbortSignal){const n=await attempt('download',signal);if(n===1)throw new Error('Download unavailable');const response=await fetch(template,{signal});if(!response.ok)throw new Error('Missing document');return response.blob()}}:{}),
 }
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+scenario[2],location.origin);address.searchParams.set('auth-case',key);history.replaceState(null,'',address)
 function Scenario(){useEffect(()=>{
  const controller=new AbortController(),signal=controller.signal
  async function prepare(){
   const find=async<T extends Element>(selector:string)=>{for(let n=0;n<250;n++){signal.throwIfAborted();const element=document.querySelector<T>(selector);if(element)return element;await wait(signal,30)}throw new Error('Missing control: '+selector)}
   const until=async(test:()=>boolean)=>{for(let n=0;n<300;n++){signal.throwIfAborted();if(test())return;await wait(signal,30)}throw new Error('Scenario state did not settle')}
   const fill=async(selector:string,value:string)=>{const field=await find<HTMLInputElement|HTMLTextAreaElement>(selector);Object.getOwnPropertyDescriptor(field instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value')!.set!.call(field,value);field.dispatchEvent(new Event('input',{bubbles:true}));await wait(signal,100)}
   const submit=async()=>{const form=await find<HTMLFormElement>('form:has(textarea)');form.requestSubmit();await wait(signal,150)}
   await wait(signal,250)
   if(feedback){
    if(id!=='T07')await fill('textarea','جدول نقش‌های فعلی و مطلوب تکمیل و مسئول هر کار مشخص شد.')
    if(id==='T09')await fill('textarea','اصلاحات نقش‌ها و مسئولیت‌ها بررسی شد. '.repeat(50).slice(0,1000))
    if(['T08','T16b','G11','T22a','T22b','T22c','T23a','T23b'].includes(id)){
     const input=await find<HTMLInputElement>('input[type=file]'),transfer=new DataTransfer()
     transfer.items.add(new File([id==='T23a'?new Uint8Array(11*1024*1024):id==='T08'?'text file':'%PDF-1.4\n%%EOF'],id==='T08'?'گزارش.txt':'مقایسه نقش‌های تیم.pdf',{type:id==='T08'?'text/plain':'application/pdf'}));input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));await wait(signal,80)
     if(id==='T22a')await until(()=>Boolean(counts.upload))
     else await until(()=>!input.disabled)
    }
    if(['T07','T15b','T16b','G11','T24'].includes(id))await submit()
    if(id==='G10c'){const back=await find<HTMLButtonElement>('button[aria-label="بازگشت"]');back.click();await wait(signal,150)}
   }
   if(['T15a','T16a'].includes(id)){const button=Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(b=>b.textContent?.trim()==='اعلام انجام');if(!button)throw new Error('Missing report button');button.click();await wait(signal,250)}
   if(['T12','T17a','T17b'].includes(id)){
    await fill('input[aria-label="پیام"]',id==='T12'?'شاخص عملکرد و نتیجهٔ نقش‌ها '.repeat(40).slice(0,700):'نمونهٔ شاخص‌های عملکرد را بررسی کنیم.')
    if(id!=='T12'){document.querySelector<HTMLFormElement>('form')!.requestSubmit();await wait(signal,250)}
   }
   if(id==='T21'){const link=await find<HTMLAnchorElement>('a[download]');link.click();await wait(signal,250)}
   const expected:Record<string,string>={G02:'ارتباط با سرویس برقرار نشد',G05:'دسترسی به این بخش فعال نیست',G10c:'اصلاحیه هنوز ذخیره نشده است',G11:'اطلاعات این بخش تغییر کرده است',T07:'خلاصهٔ اصلاحات را بنویسید.',T08:'یک فایل PDF انتخاب کنید.',T16a:'گزارش ثبت نشد',T16b:'ارسال اصلاحیه انجام نشد',T17a:'پیام ارسال نشد',T17b:'پاسخ کوچ دریافت نشد',T18:'دریافت وضعیت اقدام انجام نشد',T20:'نتیجهٔ بررسی هنوز آماده نیست',T21:'دریافت فایل انجام نشد',T22b:'فایل ارسال شد',T22c:'ارسال فایل انجام نشد',T23a:'حجم فایل بیش از حد مجاز است.',T23b:'خواندن فایل ممکن نیست.',T24:'وضعیت این اقدام تغییر کرده است'}
   if(expected[id])await until(()=>Array.from(document.querySelectorAll('h2,[role=alert],p[role=status]')).some(e=>e.textContent?.trim()===expected[id]))
   if(['T15a','T15b'].includes(id))await until(()=>Boolean(counts[id==='T15a'?'report':'revision']))
   await wait(signal,80);document.documentElement.dataset.authLabReady=key
  }
  void prepare().catch(error=>{if(!signal.aborted)document.documentElement.dataset.actionLabError=String(error)})
  return()=>controller.abort()
 },[]);return <div className={preview.action} data-scenario-id={key}><ActionNoticeDescriptions.Provider value={mobile ? mobileDescriptions : {}}><App actionService={service}/></ActionNoticeDescriptions.Provider></div>}
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id:key,calls,requests},configurable:true})
 createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
