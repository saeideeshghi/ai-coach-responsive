import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { hasAnswer, questions } from '../../features/profile/profileDraft'
import { ProfileQuestionsContext } from '../../features/profile/ProfileQuestionsContext'
import { ProfileNotice } from '../../features/profile/ProfileNotice'
import { useWideLayout } from '../../app/useWideLayout'
import styles from './ProfilePreview.module.css'

import type { ProfileDraft } from '../../features/profile/profileDraft'
import type { ProfileService } from '../../features/profile/profileService'
import type { profilingCases, ProfileCaseId } from './profileCases'

const mobileQuestions = questions.map((question,index) => index === 5
 ? {...question,lines:['اگر در ۳ تا ۶ ماه آینده فقط یک نتیجه','مهم بگیرید، دوست دارید آن نتیجه چه','باشد؟']}
 : question)

function seed(id: ProfileCaseId): ProfileDraft {
 const draft: ProfileDraft = { answers: {1:'tech',2:'offer-0',3:'stage-3',4:'priority-0',7:'time-2'}, reasons:['0','1'], goal:'افزایش فروش و روشن شدن مسئولیت‌های تیم در سه ماه آینده.' }
 if (id === '14.1a' || id === '14.1b') draft.answers[1]='manufacturing'
 if (id === '14.5') draft.reasons=['1','5']
 if (id === '14.6') draft.goal='مثلاً فروش ماهانه را ۷۰٪ افزایش دهم، یا وابستگی کسب‌وکار به خودم را کمتر کنم.'
 if(['P05','P06'].includes(id)) delete draft.answers[1]
 if(id==='P10') draft.answers[1]='retail'
 if(id==='P01') delete draft.answers[3]
 if(id==='P03') draft.goal=''
 if(id==='P07') delete draft.answers[2]
 if(id==='P04') draft.goal='افزایش فروش و کاهش وابستگی کسب‌وکار به من. '.repeat(10).slice(0,300)
 return draft
}
export function renderProfileDevelopment(root: HTMLElement, scenario: typeof profilingCases[number]) {
 const id=scenario[0], calls:string[]=[]
 let submissions=0,saves=0
 let saved = seed(id)
 const service: ProfileService={
  loadDraft:()=>({draft:structuredClone(saved),unavailable:id==='G09'}),
  async saveDraft(draft,signal){calls.push('saveDraft');saves++;if(id==='P10'&&saves===1)return {ok:false,error:'unavailable'};signal.throwIfAborted();saved=structuredClone(draft);return {ok:true}},
  async submit(draft,signal){
   calls.push('submit');submissions++
   if(id==='P09a')return new Promise((_,reject)=>{if(signal.aborted)reject(signal.reason);else signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})
   await new Promise<void>((resolve,reject)=>{if(signal.aborted){reject(signal.reason);return}const stop=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},180);signal.addEventListener('abort',stop,{once:true})})
   if(id==='P09b'&&submissions===1)return {ok:false,error:'unavailable'}
   if (!questions.every((_,index)=>hasAnswer(draft,index+1))) return {ok:false,error:'incomplete'}
   saved=structuredClone(draft)
   return {ok:true}
  },
 }
 const inline = id === 'P07' && !matchMedia('(min-width: 600px)').matches
 const address=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+(inline?'/profile/1':scenario[2]),location.origin)
 address.searchParams.set('auth-case',id);history.replaceState(null,'',address)
 function Scenario(){
  useEffect(()=>{
   const timer=setTimeout(()=>{
    const forms=Array.from(document.querySelectorAll('form'))
    if(!inline && ['P01','P03','P07','P09a','P09b','P06'].includes(id))forms.at(-1)?.requestSubmit()
    if(id==='P02')document.querySelectorAll('input[type=checkbox]')[2]?.closest('label')?.click()
    if(id==='P10')document.querySelector<HTMLInputElement>('input[aria-label="فناوری و نرم‌افزار"]')?.click()
    document.documentElement.dataset.authLabReady=id
   },100)
   return()=>clearTimeout(timer)
  },[])
  const wide = useWideLayout()
  const [missing,setMissing] = useState(id === 'P05')
  function clearSearch() {
   setMissing(false)
   const input = document.querySelector<HTMLInputElement>('input[type=search]')
   input?.parentElement?.querySelector('button')?.click()
   requestAnimationFrame(()=>input?.focus())
  }
  return <ProfileQuestionsContext.Provider value={{items:wide ? questions : mobileQuestions, initialMessage:inline ? 'یک پاسخ هنوز تکمیل نشده است' : undefined}}>
   <div className={styles.preview} data-profile-case={id}>
    <div className={styles.content} inert={missing}><App profileService={service}/></div>
    {missing && <ProfileNotice kind="industry-missing" onAction={clearSearch} onClose={clearSearch} />}
   </div>
  </ProfileQuestionsContext.Provider>
 }
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id,calls,get draft(){return structuredClone(saved)}},configurable:true})
 createRoot(root).render(<StrictMode><Scenario/></StrictMode>)
}
