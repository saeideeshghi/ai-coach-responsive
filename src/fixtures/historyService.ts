import type { HistoryService } from '../features/records/historyService'
import { records,months,recordSessions } from './records'
import { demoCourses,demoLearning } from './learning'
import recording from '../assets/coach/coach-demo.mp4?url'
const date=new Intl.DateTimeFormat('fa-IR',{calendar:'persian',dateStyle:'long'})
export const demoHistoryService:HistoryService={
 history:()=>({courses:demoCourses,progress:demoLearning}),months:()=>months,
 session:id=>recordSessions.find(session=>session.id===id),notes:()=>records.notes(),
 recording(id,signal){signal.throwIfAborted();return recordSessions.some(session=>session.id===id&&session.status==='completed')?{status:'ready',source:recording}:{status:'unavailable'}},
 saveNote(input,request){request.signal.throwIfAborted();const note={...input,meta:date.format(new Date()),kind:input.sessionId?'session' as const:input.tag==='action'?'action' as const:input.tag==='learning'?'course' as const:'session' as const};records.saveNote(note);return note},
}
