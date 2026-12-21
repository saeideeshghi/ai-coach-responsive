import { useEffect,useRef,useState } from 'react'
import type { Course } from './learning'
import { useLearningService } from './LearningServiceContext'
import { LearningError } from './learningService'
import type { LessonMedia } from './learningService'
type Resource={kind:'ready';sample:LessonMedia}|{kind:'loading'|'missing'|'not-found';sample?:undefined}
export function useLessonResource(course:Course,lessonId:string,canWatch:boolean){
 const service=useLearningService(),[revision,reload]=useState(0),gate=useRef(false)
 const [resource,setResource]=useState<Resource>(()=>service.loadLesson?{kind:'loading'}:course.sample?{kind:'ready',sample:course.sample}:{kind:'missing'})
 useEffect(()=>{
  if(!canWatch||!service.loadLesson)return
  const controller=new AbortController()
  void service.loadLesson(course.id,lessonId,controller.signal).then(sample=>{if(!controller.signal.aborted)setResource(sample?.source?{kind:'ready',sample}:{kind:'missing'})}).catch(error=>{if(!controller.signal.aborted)setResource({kind:error instanceof LearningError&&error.code==='not-found'?'not-found':'missing'})}).finally(()=>{if(!controller.signal.aborted)gate.current=false})
  return()=>controller.abort()
 },[canWatch,course.id,lessonId,service,revision])
 return {resource,reload:()=>{if(gate.current)return;if(!service.loadLesson){setResource(course.sample?{kind:'ready',sample:course.sample}:{kind:'missing'});return}gate.current=true;setResource({kind:'loading'});reload(n=>n+1)}}
}
