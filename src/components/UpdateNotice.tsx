import { useEffect, useRef, useState } from 'react'
import { PaymentNotice } from '../features/program/PaymentNotice'
export interface UpdateService { subscribe(listener:()=>void):()=>void; apply(signal:AbortSignal):Promise<void> }
export function UpdateNotice({service}:{service?:UpdateService}){
 const [visible,setVisible]=useState(false),[pending,setPending]=useState(false),[failed,setFailed]=useState(false),request=useRef<AbortController|null>(null)
 useEffect(()=>{if(!service)return;const off=service.subscribe(()=>setVisible(true));return()=>{off();request.current?.abort()}},[service])
 async function apply(){if(!service||request.current)return;const controller=new AbortController();request.current=controller;setPending(true);setFailed(false)
  try{await service.apply(controller.signal);if(!controller.signal.aborted)setVisible(false)}catch{if(!controller.signal.aborted)setFailed(true)}finally{if(!controller.signal.aborted)setPending(false);if(request.current===controller)request.current=null}}
 return visible?<><PaymentNotice kind="update" pending={pending} onPrimary={()=>void apply()} onHome={()=>{if(!pending)setVisible(false)}}/>{failed&&<p role="alert" style={{position:'fixed',bottom:12,left:20,zIndex:100,color:'#ffb18a'}}>به‌روزرسانی انجام نشد. دوباره تلاش کنید.</p>}</>:null
}
