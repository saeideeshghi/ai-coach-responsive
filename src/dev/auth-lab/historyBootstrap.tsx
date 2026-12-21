import { isolatePreviewStorage } from './previewStorage'
import preview from './RecordsPreview.module.css'
import { StrictMode,useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoHistoryService } from '../../fixtures/historyService'
import { MobileHistory } from '../../features/records/mobileHistory'
import { initialNotes } from '../../fixtures/records'
import { demoCourses,demoLearning } from '../../fixtures/learning'
import { demoProgramActions } from '../../fixtures/actions'
import { markDemoSessionComplete } from '../../fixtures/demoSessionStorage'
import type { HistoryService,RecordRequest } from '../../features/records/historyService'
import type { historyCases } from './historyCases'
const wait=(signal:AbortSignal,ms=90)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
export function renderHistoryDevelopment(root:HTMLElement,scenario:typeof historyCases[number]){
 const mobile=matchMedia('(width < 600px)').matches
 if(mobile) isolatePreviewStorage()
 const key=scenario[0],id=key.slice(8),calls:string[]=[],counts:Record<string,number>={},requests:({operation:string;input:unknown}&Omit<RecordRequest,'signal'>)[]=[]
 sessionStorage.removeItem('raya-program-scenario');sessionStorage.removeItem('raya-return-home-after-signin')
 for(const action of demoProgramActions)sessionStorage.removeItem('raya-demo-action:'+action.id+':review')
 for(const course of demoCourses)for(const lesson of course.lessons)sessionStorage.removeItem('raya-lesson:'+course.id+':'+lesson.id)
 if(id==='58'||id==='R06a')for(const lesson of demoCourses[0].lessons)demoLearning.save(demoCourses[0].id,lesson.id,{seconds:60,completed:true})
 sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'history-order',status:'paid',outcome:'paid',readyAt:0}));markDemoSessionComplete()
 const notes=mobile ? initialNotes.map(note=>note.id==='weekly-priorities'?{
  ...note,tag:'action',title:'جمع‌بندی جلسه سوم',
  description:'تمرکز جلسه روی مدیریت جلسات و تفویض مؤثر بود. نیاز است تا جلسه بعد، روند اجرای اقدامات را مرور کنم.',
 }:note):initialNotes
 sessionStorage.setItem('raya-records:notes',JSON.stringify(['R09','R09a'].includes(id)?[]:id==='R08'?notes.filter(note=>note.kind!=='course'):notes))
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);return counts[name]=(counts[name]??0)+1}
 const controls={failNextSave:false}
 const service:HistoryService={...demoHistoryService,
  ...(id==='R06a'?{async loadHistory(signal:AbortSignal){if(await attempt('history',signal)===1)throw new Error('History unavailable');return demoHistoryService.history()}}:{}),
  ...(['R03','R06b'].includes(id)?{async loadMonth(month:string,signal:AbortSignal){const n=await attempt('month',signal);if(id==='R03')return undefined;if(n===1)throw new Error('Calendar unavailable');return demoHistoryService.months().find(item=>item.id===month)}}:{}),
  ...(id==='R06c'?{async loadSession(session:string,signal:AbortSignal){if(await attempt('session',signal)===1)throw new Error('Session unavailable');return demoHistoryService.session(session)}}:{}),
  async recording(session,signal){const n=await attempt('recording',signal);if(['R05a','R07a'].includes(id))return {status:'processing'};if(id==='R07b'&&n===1)return {status:'unavailable'};if(id==='R07c'&&n===1)return {status:'ready',source:import.meta.env.BASE_URL+'missing-history-recording.mp4'};return demoHistoryService.recording(session,signal)},
  async saveNote(input,request){const n=await attempt('save',request.signal);requests.push({operation:'save',operationId:request.operationId,version:request.version,input});if(id==='R14a')return new Promise<never>((_,reject)=>request.signal.addEventListener('abort',()=>reject(request.signal.reason),{once:true}));if((id==='R14c'&&n===1)||controls.failNextSave){controls.failNextSave=false;throw new Error('Save unavailable')}return demoHistoryService.saveNote(input,request)},
 }
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+scenario[2],location.origin);address.searchParams.set('auth-case',key);history.replaceState(null,'',address)
 function Scenario(){useEffect(()=>{
  const controller=new AbortController(),signal=controller.signal
  async function prepare(){
   const until=async(test:()=>boolean)=>{for(let n=0;n<300;n++){signal.throwIfAborted();if(test())return;await wait(signal,30)}throw new Error('History scenario did not settle')}
   const fill=async(selector:string,value:string)=>{await until(()=>Boolean(document.querySelector(selector)));const field=document.querySelector<HTMLInputElement|HTMLTextAreaElement>(selector)!;Object.getOwnPropertyDescriptor(field instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value')!.set!.call(field,value);field.dispatchEvent(new Event('input',{bubbles:true}));await wait(signal,80)}
   const click=async(text:string)=>{await until(()=>Array.from(document.querySelectorAll<HTMLButtonElement>('button')).some(b=>b.textContent?.trim()===text));Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(b=>b.textContent?.trim()===text)!.click();await wait(signal,80)}
   await wait(signal,250)
   if(['R05a','R07a','R07b','R07c'].includes(id))await click('مشاهدهٔ ضبط جلسه')
   if(id==='R08')await click('دوره‌ها')
   if(id==='R10')await fill('input[type=search]','عبارت بدون نتیجه')
   if(['R12a','R12b','R13b','500','G10a','R14a','R14b','R14c'].includes(id)){
    await fill('[data-note-title]',id==='G10a'?'پیش‌نویس ویرایش‌شده':id==='R12a'?'':id==='R13b'?(mobile?'جمع‌بندی جلسه سوم و مرور تصمیم‌های مربوط به تقسیم مسئولیت‌ها، پایش فروش، زمان‌بندی پیگیری و اولویت‌های اجرایی تیم ':'عنوان یادداشت ').repeat(15).slice(0,120):mobile?'جمع‌بندی جلسه سوم':'یادداشت آمادهٔ بررسی')
    if(id==='R12b'||id==='500')await fill('[data-note-description]',id==='R12b'?'':'متن یادداشت '.repeat(60).slice(0,500))
    if(['R12a','R12b','R14a','R14b','R14c'].includes(id)){document.querySelector<HTMLFormElement>('form:has(textarea)')!.requestSubmit();await wait(signal,100)}
    if(id==='G10a'){document.querySelector<HTMLButtonElement>('button[aria-label="بازگشت"]')!.click();await wait(signal,80)}
   }
   if(id==='R14a')await until(()=>Boolean(counts.save))
   const expected:Record<string,string>={G10a:'تغییرات ذخیره نشده‌اند',R06a:'دریافت سوابق انجام نشد',R06b:'دریافت جلسات انجام نشد',R06c:'جزئیات جلسه دریافت نشد',R07b:'ضبط این جلسه در دسترس نیست',R07c:'پخش ضبط انجام نشد',R14b:'یادداشت ذخیره شد',R14c:'یادداشت ذخیره نشد'}
   if(expected[id])await until(()=>document.body.textContent?.includes(expected[id])??false)
   document.documentElement.dataset.authLabReady=key
  }
  void prepare().catch(error=>{if(!signal.aborted)document.documentElement.dataset.historyLabError=String(error)})
  return()=>controller.abort()
 },[]);return <div className={preview.history} data-scenario-id={key}><MobileHistory.Provider value={mobile}><App historyService={service}/></MobileHistory.Provider></div>}
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id:key,calls,requests,controls},configurable:true})
 createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
