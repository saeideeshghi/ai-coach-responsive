import { CompactCourseLayout } from '../../features/learning/compactCourseLayout'
import preview from './ProgramPreview.module.css'
import { StrictMode,useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoCourses,demoLearning } from '../../fixtures/learning'
import { demoProgramActions } from '../../fixtures/actions'
import { markDemoSessionComplete } from '../../fixtures/demoSessionStorage'
import { LearningError } from '../../features/learning/learningService'
import type { LearningService } from '../../features/learning/learningService'
import type { courseCases } from './courseCases'
const wait=(signal:AbortSignal,ms=90)=>new Promise<void>((resolve,reject)=>{signal.throwIfAborted();const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);signal.addEventListener('abort',stop,{once:true})})
const pending=(signal:AbortSignal)=>new Promise<never>((_,reject)=>{signal.throwIfAborted();signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
export function renderCourseDevelopment(root:HTMLElement,scenario:typeof courseCases[number]){
 const key=scenario[0],id=key.slice(7),calls:string[]=[],counts:Record<string,number>={}
 for(const course of demoCourses)for(const lesson of course.lessons)sessionStorage.removeItem('raya-lesson:'+course.id+':'+lesson.id)
 for(const action of demoProgramActions)sessionStorage.removeItem('raya-demo-action:'+action.id+':review')
 sessionStorage.removeItem('raya-program-scenario');sessionStorage.removeItem('raya-return-home-after-signin')
 const course=demoCourses[0],sample=course.sample!
 if(['44b','45a'].includes(id))sessionStorage.removeItem('raya-demo-package-order')
 else sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'course-order',status:'paid',outcome:'paid',readyAt:0}))
 markDemoSessionComplete()
 const mobile = matchMedia('(width < 600px)').matches
 const resumeLoading = mobile && id === 'L09'
 const inProgress = resumeLoading || ['44a','46'].includes(id)
 const done=['47','48'].includes(id)?course.lessons.length:id==='L12'?course.lessons.length-1:inProgress?2:0
 for(const lesson of course.lessons.slice(0,done))demoLearning.save(course.id,lesson.id,{seconds:5,completed:true})
 if(inProgress)demoLearning.save(course.id,course.lessons[2].id,{seconds:1.5,completed:false})
 async function attempt(name:string,signal:AbortSignal){await wait(signal);calls.push(name);counts[name]=(counts[name]??0)+1;return counts[name]}
 const service:LearningService={
  catalog:()=>demoCourses,
  async loadCatalog(signal){const n=await attempt('catalog',signal);if(n===1&&['G07','L08'].includes(id))throw new LearningError(id==='G07'?'section':'catalog');return demoCourses},
  ...(['L02','L04','L09','L11a','45a','44b'].includes(id)?{async loadLesson(_course:string,_lesson:string,signal:AbortSignal){const n=await attempt('lesson',signal);if(id==='L09')return pending(signal);if(id==='L02'&&n===1)return undefined;if(id==='L04'&&n===1)throw new LearningError('not-found');return id==='L11a'?{...sample,captions:mobile ? undefined : '/__course-missing-captions.vtt'}:sample}}:{}),
  media:{
   async play(media,signal){const n=await attempt('play',signal);if(id==='L03'&&n===1)throw new Error('Simulated playback refusal');signal.throwIfAborted();await media.play()},
   async fullscreen(surface,signal){const n=await attempt('fullscreen',signal);if(id==='L11b'&&n===1)throw new Error('Simulated fullscreen refusal');signal.throwIfAborted();await surface.requestFullscreen()},
  },
 }
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+(resumeLoading ? '/courses/'+course.id+'/lessons/'+course.lessons[2].id : scenario[2]),location.origin);address.searchParams.set('auth-case',key);history.replaceState(null,'',address)
 function Scenario(){useEffect(()=>{
  const controller=new AbortController(),signal=controller.signal
  async function prepare(){
   const click=async(label:string)=>{for(let n=0;n<200;n++){signal.throwIfAborted();const button=Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(b=>!b.disabled&&(b.textContent?.trim()===label||b.getAttribute('aria-label')===label));if(button){button.click();return}await wait(signal,30)}throw new Error('Missing scenario control: '+label)}
   await wait(signal,200)
   if(['L06','L12'].includes(id))await click('تکمیل آزمایشی درس')
   if(id==='L03'||(!mobile && id==='L11a'))await click('پخش ویدیو')
   if(!mobile && id==='L11a')for(let n=0;n<200;n++){
    signal.throwIfAborted();const media=document.querySelector('video')
    if(media&&media.readyState>=3&&!media.paused){await wait(signal,100);media.pause();break}
    await wait(signal,30)
   }
   if(mobile && id==='L11a')await click('زیرنویس فارسی')
   if(id==='L11b')await click('تمام‌صفحه')
   for(let n=0;n<200;n++){signal.throwIfAborted();if(document.querySelector('[aria-label="آموزش"],[aria-label="درس"]')){await wait(signal,300);document.documentElement.dataset.authLabReady=key;return}await wait(signal,30)}throw new Error('Course did not mount')
  }
  void prepare().catch(error=>{if(!signal.aborted)document.documentElement.dataset.courseLabError=String(error)})
  return()=>controller.abort()
 },[]);return <div className={preview.course} data-preview={id}><CompactCourseLayout.Provider value={mobile}><App learningService={service}/></CompactCourseLayout.Provider></div>}
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id:key,calls},configurable:true})
 createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
