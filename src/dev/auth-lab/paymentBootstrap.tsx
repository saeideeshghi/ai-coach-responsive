import { isolatePreviewStorage } from './previewStorage'
import paymentStyles from './PaymentPreview.module.css'
import { OrderReceipt } from '../../features/program/OrderPage'
import { VerificationBackground } from './VerificationBackground'
import { useWideLayout } from '../../app/useWideLayout'
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoCheckout } from '../../fixtures/checkout'
import { demoCoachService, demoSummary } from '../../fixtures/coach'
import { markDemoSessionComplete, storeDemoCorrection } from '../../fixtures/demoSessionStorage'
import { PaymentError } from '../../features/program/checkout'
import type { CheckoutService, Order, PaymentStatus } from '../../features/program/checkout'
import { CoachError } from '../../features/coach/coachErrors'
import type { CoachService } from '../../features/coach/coachSession'
import type { UpdateService } from '../../components/UpdateNotice'
import styles from './CoachPreview.module.css'
import type { paymentCases } from './paymentCases'
const wait=(signal:AbortSignal,ms=80)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
const pending=(signal:AbortSignal)=>new Promise<never>((_,reject)=>{if(signal.aborted)reject(signal.reason);else signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
export function renderPaymentDevelopment(root:HTMLElement,scenario:typeof paymentCases[number], previewId?:string){
 if (!previewId) isolatePreviewStorage()
 const key=previewId ?? scenario[0],id=scenario[0].slice(4),calls:string[]=[],requestIds:string[]=[],counts:Record<string,number>={}
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);counts[name]=(counts[name]??0)+1;return counts[name]}
 let current:Order|undefined
 const write=(order:Order)=>{current=order;sessionStorage.setItem('raya-demo-package-order',JSON.stringify(order));return order}
 const status:PaymentStatus|undefined=['34'].includes(id)?'redirecting':['35','B03'].includes(id)?'verifying':['36','36a','39','B07','B09','B16a','B16b'].includes(id)?'paid':['37','B04'].includes(id)?'incomplete':['38','B05','B05h','B13'].includes(id)?'unknown':undefined
 if(status)write({id:'lab-order',status,outcome:status==='redirecting'||status==='verifying'?'paid':status,readyAt:id==='B16b'?Date.now()-1:undefined})
 const checkout:CheckoutService={...demoCheckout,currentOrder:()=>current,read:order=>current?.id===order?current:undefined,
  async loadQuote(signal){const n=await attempt('quote',signal);return {available:id!=='B11'||n>1,revision:n>1&&id==='B17'?'updated-quote':'lab-quote'}},
  async requestPayment(outcome,signal,context){const n=await attempt('requestPayment',signal);requestIds.push(context.requestId);if(n===1&&['B12','B17','B18'].includes(id))throw new PaymentError(id==='B12'?'gateway':id==='B17'?'changed':'cancelled');return current??write({id:'lab-order',status:'redirecting',outcome})},
  async pollPayment(order,from,signal){await attempt('pollPayment',signal);if(['34','35','B03'].includes(id))return pending(signal);const value=demoCheckout.advance(order,from);return value?write(value):undefined},
  async retryPayment(order,signal){await attempt('retryPayment',signal);const value=demoCheckout.retry(order);return value?write(value):undefined},
  async checkPayment(order,signal){const n=await attempt('checkPayment',signal);if(id==='B13'&&n===1)throw new PaymentError('verification');const value=demoCheckout.check(order);return value?write(value):undefined},
 }
 const coach:CoachService={...demoCoachService,
  cachedSummary: () => ['S01','S02','S07','S08'].includes(id) ? demoSummary : undefined,
  async enter(signal){await attempt('enter',signal);if(id==='C02')return pending(signal)},
  async getSummary(session,signal){const n=await attempt('summary',signal);if(id==='S01')return pending(signal);if(n===1&&['S02','S07','S08'].includes(id))throw new CoachError(id==='S07'?'preparing':id==='S08'?'preparation-failed':'unavailable');return demoCoachService.getSummary(session,signal)},
  async saveCorrection(session,note,signal){const n=await attempt('correction',signal);if(id==='S04')return pending(signal);if(id==='S05'&&n===1)throw new CoachError('unavailable');return demoCoachService.saveCorrection(session,note,signal)},
 }
 const update:UpdateService={subscribe(callback){const timer=setTimeout(callback,150);return()=>clearTimeout(timer)},async apply(signal){await attempt('update',signal)}}
 if(['25','28','29','30','B05h','G01','W01','W02'].includes(id)||id.startsWith('S'))markDemoSessionComplete()
 if(id==='29')storeDemoCorrection('demo','اصلاح نمونهٔ جمع‌بندی')
 if(['G01','W01'].includes(id))Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false})
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+scenario[2],location.origin);address.searchParams.set('auth-case',key);history.replaceState(null,'',address)
 function Scenario(){
 const wide=useWideLayout()
 const [showReceipt, setShowReceipt]=useState(id!=='B07')
 useEffect(()=>{const controller=new AbortController(),signal=controller.signal
  async function find<T extends Element>(get:()=>T|null|undefined):Promise<T>{for(let n=0;n<250;n++){signal.throwIfAborted();const el=get();if(el)return el;await wait(signal,40)}throw new Error('Payment scenario target missing: '+id)}
  const button=(label:string)=>find(()=>Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(b=>(b.getAttribute('aria-label')===label||b.textContent?.trim()===label)&&!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length>0))
  async function prepare(){
   if(['B12','B16a','B16b','B17','B18'].includes(id)){(await button('پرداخت آزمایشی')).click();await find(()=>document.querySelector('[data-sheet^="payment-"]'));return}
   if(id==='B13'){(await button('بررسی وضعیت پرداخت')).click();await find(()=>document.querySelector('[data-sheet="payment-verification"]'));return}
   if(id==='C02'){(await button('شروع گفت‌وگو')).click();return}
   if(['S03','S04','S05'].includes(id)){
    const field=await find(()=>document.querySelector<HTMLTextAreaElement>('textarea'));await wait(signal,120)
    if(id!=='S03'){Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')!.set!.call(field,'مثلاً اولویت من روشن‌کردن مسئولیت‌های تیم فروش است.');field.dispatchEvent(new Event('input',{bubbles:true}));await wait(signal,50)}
    field.closest('form')?.requestSubmit();if(id==='S05')await find(()=>Array.from(document.querySelectorAll('h2')).find(h=>h.textContent==='یادداشت ثبت نشد'));return
   }
   await find(()=>document.querySelector('h1,h2'))
   if(['31','B11'].includes(id))await find(()=>document.querySelector('[data-package]'))
  }
  void prepare().then(()=>wait(signal,500)).then(()=>{document.documentElement.dataset.authLabReady=key}).catch(error=>{if(!signal.aborted)document.documentElement.dataset.paymentLabError=String(error)})
  return()=>controller.abort()
 },[])
 const revealReceipt = () => setShowReceipt(true)
 const app = !wide && !showReceipt
   ? <OrderReceipt onBack={revealReceipt} onDetails={revealReceipt} onHome={revealReceipt}/>
   : <App checkoutService={checkout} coachService={coach} updateService={id==='W02'?update:undefined}/>
 return previewId ? <div className={styles.preview} data-coach-case={previewId}>{app}</div> : <div className={paymentStyles.preview} data-payment-case={id}>
   {id==='B13' && !wide && <VerificationBackground/>}
   {app}</div>
 }
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id:key,calls,requestIds},configurable:true});createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
