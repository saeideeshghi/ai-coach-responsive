import { useEffect,useLayoutEffect,useRef,useState } from 'react'
import { navigationRequestEvent } from '../../app/navigationGuard'
export function useRevisionGuard(dirty:boolean){
 const active=useRef(dirty),[leave,setLeave]=useState<()=>void>()
 useLayoutEffect(()=>{active.current=dirty},[dirty])
 useEffect(()=>{
  const guard=(event:Event)=>{if(!active.current)return;event.preventDefault();const next=(event as CustomEvent<()=>void>).detail;setLeave(()=>next)}
  const unload=(event:BeforeUnloadEvent)=>{if(active.current){event.preventDefault();event.returnValue=''}}
  window.addEventListener(navigationRequestEvent,guard);window.addEventListener('beforeunload',unload)
  return()=>{window.removeEventListener(navigationRequestEvent,guard);window.removeEventListener('beforeunload',unload)}
 },[])
 function allow(next:()=>void){active.current=false;setLeave(undefined);next()}
 return {leave,keep:()=>setLeave(undefined),discard:()=>{if(leave)allow(leave)},allow}
}
