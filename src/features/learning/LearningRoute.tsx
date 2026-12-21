import { useEffect,useRef,useState } from 'react'
import type { ReactNode } from 'react'
import { CoursesPage,LessonPage } from './LearningPages'
import { useLearningService } from './LearningServiceContext'
import { LearningError } from './learningService'
import { CourseFailure } from './CourseNotices'
import { RecordPage } from '../records/RecordPage'
import type { Course,LearningProgress } from './learning'
import styles from './Learning.module.css'
export function LearningRoute({courseId,lessonId,progress,canWatch,nav,onBack,onCourse,onLesson,onOffer}:{courseId?:string;lessonId?:string;progress:LearningProgress;canWatch:boolean;nav:ReactNode;onBack:()=>void;onCourse:(id:string)=>void;onLesson:(courseId:string,lessonId:string)=>void;onOffer:()=>void}){
 const service=useLearningService(),[courses,setCourses]=useState<readonly Course[]|undefined>(()=>service.catalog?.()),[error,setError]=useState<'catalog'|'section'>(),[pending,setPending]=useState(false),[revision,reload]=useState(0),gate=useRef(false)
 useEffect(()=>{const controller=new AbortController()
  void service.loadCatalog(controller.signal).then(value=>{if(!controller.signal.aborted){setCourses(value);setError(undefined)}}).catch(error=>{if(!controller.signal.aborted)setError(error instanceof LearningError&&error.code==='section'?'section':'catalog')}).finally(()=>{if(!controller.signal.aborted){gate.current=false;setPending(false)}})
  return()=>controller.abort()
 },[service,revision])
 const course=courseId?courses?.find(item=>item.id===courseId):courses?.[0]
 const missing=Boolean(courses&&(!course||(lessonId&&!course?.lessons.some(item=>item.id===lessonId))))
 const retry=()=>{if(gate.current)return;gate.current=true;setPending(true);reload(n=>n+1)}
 return <>
 {course&&!missing?(lessonId?<LessonPage key={course.id+'/'+lessonId} course={course} lessonId={lessonId} progress={progress} canWatch={canWatch} nav={nav} onBack={onBack} onLesson={id=>onLesson(course.id,id)} onOffer={onOffer}/>:<CoursesPage key={course.id} courses={courses!} course={course} progress={progress} canWatch={canWatch} nav={nav} onBack={onBack} onCourse={onCourse} onLesson={onLesson} covered={Boolean(error)}/>):missing?<RecordPage title="محتوای آموزشی پیدا نشد" nav={nav} onBack={onBack}><p role="status">این دوره یا درس در نسخهٔ فعلی در دسترس نیست.</p></RecordPage>:<section className={styles.screen}><p role="status">در حال دریافت دوره‌ها…</p>{nav}</section>}
 {error&&<CourseFailure kind={error} pending={pending} onRetry={retry}/>}
 </>
}
