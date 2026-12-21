import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { HomeService, HomeSnapshot } from './homeService'
export function useHomeState(service:HomeService|undefined,enabled:boolean){
 const [dismissed,setDismissed]=useState(false)
 const [snapshot,setSnapshot]=useState<HomeSnapshot>({}),[pending,setPending]=useState(false),[feedbackPending,setFeedbackPending]=useState(false),[failed,setFailed]=useState(false),[feedbackFailed,setFeedbackFailed]=useState(false)
 const request=useRef<AbortController|null>(null),feedbackRequest=useRef<AbortController|null>(null),epoch=useRef(0)
 const abortRequests=useEffectEvent(()=>{++epoch.current;request.current?.abort();request.current=null;feedbackRequest.current?.abort();feedbackRequest.current=null;setPending(false);setFeedbackPending(false)})
 useEffect(()=>{
  const entry=++epoch.current
  if(!service||!enabled)return
  const controller=new AbortController()
  const unsubscribe=service.subscribe?.(value=>{if(!controller.signal.aborted){if(value.sessionExpired){abortRequests();setPending(false);setFeedbackPending(false)}++epoch.current;setSnapshot(value);setDismissed(false);setFailed(false);setFeedbackFailed(false)}})
  // An event received after this request started supersedes that response.
  void service.load(controller.signal).then(value=>{if(!controller.signal.aborted&&epoch.current===entry){setSnapshot(value);setDismissed(false);setFailed(false);setFeedbackFailed(false);if(!request.current)setPending(false);if(!feedbackRequest.current)setFeedbackPending(false)}}).catch(()=>{/* Keep cached Home content available on a transient load failure. */})
  return()=>{controller.abort();unsubscribe?.();abortRequests()}
 },[service,enabled])
 async function check(){
  if(!service||!enabled||request.current)return
  const controller=new AbortController(),entry=++epoch.current;request.current=controller;setPending(true);setFailed(false)
  try{const value=await service.checkPreparation(controller.signal);if(!controller.signal.aborted&&epoch.current===entry)setSnapshot(value)}
  catch{if(!controller.signal.aborted&&epoch.current===entry)setFailed(true)}
  finally{if(request.current===controller)request.current=null;if(!controller.signal.aborted)setPending(false)}
 }
 async function openFeedback(onOpen:(actionId:string)=>void){
  const feedback=snapshot.feedback
  if(!feedback||!enabled||feedbackRequest.current)return
  const controller=new AbortController();feedbackRequest.current=controller;setFeedbackPending(true);setFeedbackFailed(false)
  try{await service?.acknowledgeFeedback?.(feedback.id,controller.signal)
   if(!controller.signal.aborted){setSnapshot(value=>value.feedback?.id===feedback.id?{...value,feedback:undefined}:value);onOpen(feedback.actionId)}
  }catch{if(!controller.signal.aborted)setFeedbackFailed(true)}
  finally{if(feedbackRequest.current===controller)feedbackRequest.current=null;if(!controller.signal.aborted)setFeedbackPending(false)}
 }
 return {snapshot,dismissed,dismiss:()=>setDismissed(true),preparationFailed:()=>{++epoch.current;setSnapshot(value=>({...value,preparation:'slow'}));setFailed(false)},pending:enabled&&pending,feedbackPending:enabled&&feedbackPending,failed,feedbackFailed,check,openFeedback,clear:()=>{++epoch.current;setSnapshot({});setDismissed(false);setPending(false);setFeedbackPending(false);setFailed(false);setFeedbackFailed(false)}}
}
