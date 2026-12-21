import { isolatePreviewStorage } from './previewStorage'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { OfflineMessage } from '../../components/ConnectivityBanner'
import { App } from '../../app/App'
import { findPaymentCase } from './paymentCases'
import { renderPaymentDevelopment } from './paymentBootstrap'
import { ChatFragment } from './ChatFragment'
import styles from './CoachPreview.module.css'
import { demoCoachService, demoSummary } from '../../fixtures/coach'
import { markDemoSessionComplete, storeDemoCorrection } from '../../fixtures/demoSessionStorage'
import { CoachError } from '../../features/coach/coachErrors'
import type { CoachService } from '../../features/coach/coachSession'
import type { coachingCases } from './coachCases'
const wait=(signal:AbortSignal,ms=80)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
const pending=(signal:AbortSignal)=>new Promise<never>((_,reject)=>{if(signal.aborted)reject(signal.reason);else signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
export function renderCoachDevelopment(root:HTMLElement,scenario:typeof coachingCases[number]){
 isolatePreviewStorage()
 const id=scenario[0],calls:string[]=[],counts:Record<string,number>={}
 if (id === 'chat-fragment') {
  createRoot(root).render(<ChatFragment />)
  return
 }
 const shared = findPaymentCase('pay:' + id)
 if (shared && ['26','C02','S02','S05','S07','S08','W01','W02'].includes(id)) {
  renderPaymentDevelopment(root,shared,id)
  return
 }
 let listener:((event:'disconnected'|'expired')=>void)|undefined
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);counts[name]=(counts[name]??0)+1;return counts[name]}
 const service:CoachService={...demoCoachService,
  cachedSummary: () => ['S01','S02','S07','S08'].includes(id) ? demoSummary : undefined,
  capabilities:{microphone:/^C2[5678]/.test(id),recordingConsent:id==='C30',responseWarningMs:id==='G03'?100:100000,responseTimeoutMs:id==='C22'?180:100000},
  subscribe:(_session,callback)=>{listener=callback;return()=>{listener=undefined}},
  async open(session,signal){const n=await attempt('open',signal);if(id==='C03')return pending(signal);if(id==='C04'&&n===1)throw new CoachError('not-found');const value=await demoCoachService.open(session,signal);return id==='C14'?{...value,voices:value.voices.map((v,i)=>i===0?{...v,sampleUrl:'/missing-coach-sample.m4a'}:v)}:value},
  async start(session,signal){const n=await attempt('start',signal);if(id==='C07'&&n===1)throw new CoachError('unavailable');await demoCoachService.start(session,signal);if(['C21a','C21b','C29'].includes(id))setTimeout(()=>{if(!signal.aborted)listener?.(id==='C29'?'expired':'disconnected')},150)},
  async reconnect(_session,signal){await attempt('reconnect',signal);if(id==='C21b')return pending(signal)},
  async sendMessage(session,text,signal,context){const n=await attempt('sendMessage',signal);if(id==='C09'&&n===1)throw new CoachError('unavailable');if(['C22','G03'].includes(id)&&n===1)return pending(signal);return demoCoachService.sendMessage(session,text,signal,context)},
  async end(session,signal){const n=await attempt('end',signal);if(id==='C11')return pending(signal);if(id==='C12'&&n===1)throw new CoachError('unavailable');return demoCoachService.end(session,signal)},
  async savePreferences(session,value,signal){const n=await attempt('savePreferences',signal);if(id==='C16')return pending(signal);if(id==='C17'&&n===1)throw new CoachError('unavailable');return demoCoachService.savePreferences(session,value,signal)},
  async getSummary(session,signal){await attempt('getSummary',signal);if(id==='S01')return pending(signal);return demoCoachService.getSummary(session,signal)},
  async saveCorrection(session,note,signal){await attempt('saveCorrection',signal);if(id==='S04')return pending(signal);return demoCoachService.saveCorrection(session,note,signal)},
  async requestMicrophone(signal){const n=await attempt('microphone',signal);return n===1&&id==='C26'?'denied':n===1&&id==='C27'?'unavailable':'granted'},
  async recordVoice(signal){const n=await attempt('recordVoice',signal);if(id==='C28a')return pending(signal);return id==='C28b'&&n===1?null:'پیام صوتی نمونه برای بررسی جلسه'},
  async reviewRecording(signal){await attempt('reviewRecording',signal);return true},
 }
 if(['30','W03','G01','B05h'].includes(id))markDemoSessionComplete()
 if(id==='29')storeDemoCorrection('demo','اصلاح نمونهٔ جمع‌بندی')
 if(id==='B05h')sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'lab-order',status:'unknown',outcome:'unknown'}))
 if(id==='W03')Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false})
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+scenario[2],location.origin);address.searchParams.set('auth-case',id);history.replaceState(null,'',address)
 function Scenario(){useEffect(()=>{const controller=new AbortController();const signal=controller.signal
  async function find<T extends Element>(get:()=>T|undefined|null):Promise<T>{for(let n=0;n<200;n++){signal.throwIfAborted();const el=get();if(el)return el;await wait(signal,40)}throw new Error('Scenario target missing: '+id)}
  const button=(label:string)=>find(()=>Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(b=>(b.getAttribute('aria-label')===label||b.textContent?.trim()===label)&&!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length>0))
  const click=async(label:string)=>(await button(label)).click()
  async function text(value:string){const input=await find(()=>document.querySelector<HTMLInputElement|HTMLTextAreaElement>('[aria-label="متن پیام"], textarea'));const proto=input instanceof HTMLInputElement?HTMLInputElement.prototype:HTMLTextAreaElement.prototype;Object.getOwnPropertyDescriptor(proto,'value')!.set!.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}));await wait(signal,50);return input}
  async function prepare(){
   if(['20','25','27','28','29','30','B05h','C03','C04','G01','S01','W03'].includes(id))return
   if(['S03','S04'].includes(id)){const field=await find(()=>document.querySelector<HTMLTextAreaElement>('textarea'));if(id==='S04')await text('مثلاً اولویت من روشن‌کردن مسئولیت‌های تیم فروش است.');field.closest('form')?.requestSubmit();return}
   await find(()=>document.querySelector('[aria-label="اتاق کوچ"]'))
   await wait(signal,120)
   if(['23','C14','C15','C16','C17','C18'].includes(id)){
    await click('تنظیمات صدا')
    if(id==='C15'){(await find(()=>Array.from(document.querySelectorAll<HTMLInputElement>('input[type=radio]')).find(el=>el.closest('label')?.textContent?.includes('صدای دوم')))).click();return}
    if(id==='C14'){document.querySelectorAll('audio').forEach(el=>{el.muted=true});await click('شنیدن نمونه صدا');return}
    if(id==='23')return
    ;(await find(()=>document.querySelector<HTMLInputElement>('[aria-label="نمایش متن مکالمه"]'))).click()
    await click(id==='C18'?'بستن تنظیمات':'ذخیره تنظیمات');return
   }
   if(['22','C09','C10','C22','G03','C28a','C28b'].includes(id)){
    await click('صفحه چت')
    if(id.startsWith('C28')){await click('ضبط پیام صوتی');await click('فعال‌کردن میکروفون');return}
    if(id==='22')return
    const field=await text(id==='C10'?'پیام نمونه برای بررسی محدودیت ارسال متن. '.repeat(30).slice(0,1000):'برای افزایش فروش و روشن شدن مسئولیت‌های تیم چه اقدامی پیشنهاد می‌کنید؟');if(id!=='C10')field.closest('form')?.requestSubmit();return
   }
   if(id==='C24'){await click('بازگشت');return}
   document.querySelectorAll('video,audio').forEach(el=>{(el as HTMLMediaElement).muted=true})
   await click('شروع مکالمه')
   if(['C25','C30','C07'].includes(id))return
   if(['C26','C27'].includes(id)){await click('فعال‌کردن میکروفون');return}
   if(['C21a','C29'].includes(id)){await find(()=>document.querySelector('[data-kind="'+(id==='C29'?'expired':'disconnected')+'"]'));return}
   if(id==='C21b'){await click('اتصال دوباره');return}
   await button('مکث مکالمه')
   if(id==='21'){
    const video=document.querySelector('video')
    if(video && video.duration>10)video.currentTime=8
   }
   if(id==='C06')await click('مکث مکالمه')
   if(['24','C11','C12','C23'].includes(id)){await click('پایان جلسه');if(id!=='C23')await click('پایان جلسه')}
  }
  void prepare().then(()=>wait(signal,300)).then(()=>{document.documentElement.dataset.authLabReady=id}).catch(error=>{if(!signal.aborted)document.documentElement.dataset.coachLabError=String(error)})
  return()=>controller.abort()
 },[]);return <div className={styles.preview} data-coach-case={id}><App coachService={service}/>{id==='G01' && <OfflineMessage/>}</div>}
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id,calls},configurable:true});createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
