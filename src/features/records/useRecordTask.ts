import { useEffect,useRef,useState } from 'react'
import type { RecordRequest } from './historyService'
export function useRecordTask(onError:()=>void){
 const current=useRef<AbortController|null>(null),ids=useRef(new Map<string,string>()),[pending,setPending]=useState(false)
 useEffect(()=>()=>current.current?.abort(),[])
 async function run(key:string,task:(request:RecordRequest)=>Promise<void>|void,version?:string){
  if(current.current)return false
  const controller=new AbortController();current.current=controller;const signature=key+':'+(version??'')
  let operationId=ids.current.get(signature);if(!operationId){operationId=crypto.randomUUID();ids.current.set(signature,operationId)}
  setPending(true)
  try{await task({signal:controller.signal,operationId,version});if(controller.signal.aborted)return false;ids.current.delete(signature);return true}
  catch{if(!controller.signal.aborted)onError();return false}
  finally{if(!controller.signal.aborted)setPending(false);if(current.current===controller)current.current=null}
 }
 return {pending,run}
}
