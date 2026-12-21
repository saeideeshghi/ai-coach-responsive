import { useEffect,useRef,useState } from 'react'
export function useHistoryResource<T>(key:string,cache:T,load:((signal:AbortSignal)=>Promise<T>)|undefined){
 const [state,setState]=useState<{key:string;value:T;pending:boolean;error:boolean}>({key,value:cache,pending:Boolean(load),error:false})
 const [revision,setRevision]=useState(0),gate=useRef(false)
 useEffect(()=>{
  if(!load)return
  const controller=new AbortController();gate.current=true
  void load(controller.signal).then(value=>{if(!controller.signal.aborted)setState({key,value,pending:false,error:false})}).catch(()=>{if(!controller.signal.aborted)setState({key,value:cache,pending:false,error:true})}).finally(()=>{if(!controller.signal.aborted)gate.current=false})
  return()=>{controller.abort();gate.current=false}
 },[key,load,revision,cache])
 return {...(state.key===key?state:{key,value:cache,pending:Boolean(load),error:false}),reload:()=>{if(gate.current||!load)return;gate.current=true;setState(previous=>({...previous,pending:true}));setRevision(n=>n+1)}}
}
