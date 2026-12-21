import preview from './ProgramPreview.module.css'
import { demoProgramActions } from '../../fixtures/actions'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoAuthService } from '../../fixtures/authService'
import { demoCheckout } from '../../fixtures/checkout'
import { markDemoSessionComplete } from '../../fixtures/demoSessionStorage'
import type { HomeService, HomeSnapshot } from '../../features/program/homeService'
import type { homeCases } from './homeCases'
const wait=(signal:AbortSignal,ms=80)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
const pending=(signal:AbortSignal)=>new Promise<never>((_,reject)=>{if(signal.aborted)reject(signal.reason);else signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
export function renderHomeDevelopment(root:HTMLElement,scenario:typeof homeCases[number]){
 const key=scenario[0],id=key.slice(5),calls:string[]=[],counts:Record<string,number>={}
 const preparingPage = id === '40' && matchMedia('(width < 600px)').matches
 sessionStorage.removeItem('raya-program-scenario')
 sessionStorage.removeItem('raya-return-home-after-signin')
 for(const action of demoProgramActions)sessionStorage.removeItem('raya-demo-action:'+action.id+':review')
 let snapshot:HomeSnapshot=id==='B14'?{preparation:'confirmed'}:id==='B15a'?{preparation:'slow'}:id==='B15b'?{preparation:'not-ready'}:id==='G04'?{sessionExpired:true}:id==='G12'?{unavailable:true}:id==='NC08'?{feedback:{id:'feedback-compare',actionId:'compare-roles'}}:id==='NC09'?{unreadCount:5}:{}
 let listener:((value:HomeSnapshot)=>void)|undefined
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);counts[name]=(counts[name]??0)+1;return counts[name]}
 const order={id:'home-order',status:'paid',outcome:'paid',...(['40','B14','B15a','B15b'].includes(id)?{}:{readyAt:0})}
 sessionStorage.setItem('raya-demo-package-order',JSON.stringify(id==='40'&&!preparingPage?{...order,readyAt:Date.now()+2200}:order));markDemoSessionComplete()
 if(id==='41a')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'review',revised:false,dueAt:Date.now()+1500}))
 if(id==='41b')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'approved',revised:false}))
 if(id==='41c')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'revision',revised:false}))
 if(id==='42')sessionStorage.setItem('raya-program-scenario','resume')
 if(id==='43')sessionStorage.setItem('raya-program-scenario','complete')
 const service:HomeService={
  async load(signal){await attempt('load',signal);return snapshot},
  subscribe(callback){listener=callback;return()=>{listener=undefined}},
  async waitForProgram(signal){await attempt('waitForProgram',signal);if(id==='40')return pending(signal)},
  async checkPreparation(signal){const n=await attempt('checkPreparation',signal);if(id==='B15b'&&n===1)throw new Error('Temporary service error')
   if(id==='B15a'&&n===1)snapshot={preparation:'not-ready'}
   else{sessionStorage.setItem('raya-demo-package-order',JSON.stringify({...order,readyAt:0}));snapshot={preparation:'ready'}}
   return snapshot
  },
  async acknowledgeFeedback(_feedback,signal){await attempt('feedback',signal);sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'revision',revised:false}));snapshot={...snapshot,feedback:undefined}},
 }
 const auth={...demoAuthService,async signIn(input:Parameters<typeof demoAuthService.signIn>[0],signal:AbortSignal){await attempt('signIn',signal);const result=await demoAuthService.signIn(input,signal);if(result.ok)snapshot={...snapshot,sessionExpired:false};return result}}
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+(preparingPage?'/home':scenario[2]),location.origin);address.searchParams.set('auth-case',key);history.replaceState(null,'',address)
 function Scenario(){useEffect(()=>{
  const controller=new AbortController(),signal=controller.signal
  let fillTimer:ReturnType<typeof setTimeout>|undefined
  const fill=()=>{if(id!=='G04')return;const form=document.querySelector<HTMLFormElement>('form:has(input[name="email"]):has(input[name="password"])');if(!form||form.dataset.homeFilled)return;form.dataset.homeFilled='1';fillTimer=setTimeout(()=>{if(signal.aborted)return;for(const [name,value]of [['email','demo@example.com'],['password','RayaDemo1!']]){const field=form.querySelector<HTMLInputElement>('input[name="'+name+'"]');if(field){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(field,value);field.dispatchEvent(new Event('input',{bubbles:true}))}}},100)}
  const observer=new MutationObserver(fill);observer.observe(document.body,{childList:true,subtree:true});fill()
  async function prepare(){for(let n=0;n<250;n++){signal.throwIfAborted();if(document.querySelector('[aria-label="راهنمای مسیر شما"]')||document.querySelector('[role="alert"]')){await wait(signal,matchMedia('(width < 600px)').matches && ['B15a','B15b','G04'].includes(id) ? 650 : 250);document.documentElement.dataset.authLabReady=key;return}await wait(signal,40)}throw new Error('Home did not mount')}
  void prepare().catch(error=>{if(!signal.aborted)document.documentElement.dataset.homeLabError=String(error)})
  return()=>{controller.abort();observer.disconnect();clearTimeout(fillTimer)}
 },[]);return <div className={preview.home} data-preview={id}><App homeService={service} authService={auth} checkoutService={demoCheckout}/></div>}
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id:key,calls,emit:(value:HomeSnapshot)=>{snapshot=value;listener?.(value)}},configurable:true})
 createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
