import './mobileAppearance.css'
import { findNotificationCase } from './notificationCases'
import { renderNotificationDevelopment } from './notificationBootstrap'
import { findHistoryCase } from './historyCases'
import { renderHistoryDevelopment } from './historyBootstrap'
import { findActionCase } from './actionCases'
import { renderActionDevelopment } from './actionBootstrap'
import { findCourseCase } from './courseCases'
import { renderCourseDevelopment } from './courseBootstrap'
import { findHomeCase } from './homeCases'
import { renderHomeDevelopment } from './homeBootstrap'
import { findPaymentCase } from './paymentCases'
import { renderPaymentDevelopment } from './paymentBootstrap'
import { findCoachCase } from './coachCases'
import { renderCoachDevelopment } from './coachBootstrap'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../app/App'
import { demoAuth, demoAccount } from '../../fixtures/auth'
import { IntroPreview } from './IntroPreview'
import { AuthLab } from './AuthLab'
import { findAuthCase } from './cases'
import type { AuthCaseId } from './cases'
import { createScenarioService } from './scenarioService'
import { prepareCase } from './prepareCase'
import { findProfileCase } from './profileCases'
import { renderProfileDevelopment } from './profileBootstrap'

export function renderAuthDevelopment(root:HTMLElement) {
 const params = new URLSearchParams(location.search)
 const id=params.get('auth-case')??''
 if (id) root.dataset.mobileProof = id
 const notice=findNotificationCase(id)
 if(notice){renderNotificationDevelopment(root,notice);return}
 const historyCase=findHistoryCase(id)
 if(historyCase){renderHistoryDevelopment(root,historyCase);return}
 const action=findActionCase(id)
 if(action){renderActionDevelopment(root,action);return}
 const course=findCourseCase(id)
 if(course){renderCourseDevelopment(root,course);return}
 const home=findHomeCase(id)
 if(home){renderHomeDevelopment(root,home);return}
 const payment=findPaymentCase(id)
 if(payment){renderPaymentDevelopment(root,payment);return}
 const coach=findCoachCase(id)
 if(coach){renderCoachDevelopment(root,coach);return}
 const profile=findProfileCase(id)
 if(profile){renderProfileDevelopment(root,profile);return}
 const scenario=findAuthCase(id)
 if(!scenario){createRoot(root).render(<StrictMode><AuthLab /></StrictMode>);return}
 const empty = params.get('empty') === '1' && ['07','09','10','12'].includes(id)
 const fixture=createScenarioService(scenario[0])
 const token=scenario[2]==='/password/reset'?demoAuth.requestRecovery(demoAccount.email):undefined
 const address = new URL(import.meta.env.BASE_URL.replace(/\/$/,'') + scenario[2], location.origin)
 address.searchParams.set('auth-case', id)
 if (empty) address.searchParams.set('empty','1')
 if (token) address.searchParams.set('token', token)
 history.replaceState(null,'',address)
 function Scenario(){
  useEffect(()=>{
   let cleanup:(()=>void)|undefined
   const timer=setTimeout(()=>{if (!empty) cleanup=prepareCase(scenario![0] as AuthCaseId);document.documentElement.dataset.authLabReady=id},80)
   return()=>{clearTimeout(timer);cleanup?.()}
  },[])
  return <IntroPreview id={id}><App authService={fixture.service} /></IntroPreview>
 }
 Object.defineProperty(window,'__RAYA_AUTH_LAB__',{value:{id,calls:fixture.calls},configurable:true})
 createRoot(root).render(<StrictMode><Scenario /></StrictMode>)
}
