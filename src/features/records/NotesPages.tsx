import { useMobileHistory } from './mobileHistory'
import { useHistoryService } from './historyService'
import { useHistoryResource } from './useHistoryResource'
import { useRecordTask } from './useRecordTask'
import { HistoryNotice } from './HistoryNotice'
import { useRevisionGuard } from '../actions/useRevisionGuard'
import { ActionNotice } from '../actions/ActionNotice'
import { PendingLabel } from '../account/PendingLabel'
import type { NoteContent } from '../../components/Records/NoteEditor'
import type { Note } from '../../fixtures/records'
import states from './HistoryNotice.module.css'
import { useId, useMemo, useRef, useState } from 'react'
import { NoteEditor } from '../../components/Records/NoteEditor'
import { RecordCard, RecordFilters } from '../../components/Records/Records'
import { SecondaryButton } from '../../components/SecondaryButton/SecondaryButton'
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton'
import search from '../../assets/profile/search.svg'
import { recordSessions } from '../../fixtures/records'
import { RecordPage } from './RecordPage'
import styles from './RecordPages.module.css'

const filters = [
  { id: 'all', label: 'همه' },
  { id: 'session', label: 'جلسات' },
  { id: 'action', label: 'اقدامات' },
  { id: 'course', label: 'دوره‌ها' },
] as const
const categories = { session: 'جلسهٔ کوچ', action: 'اقدام', course: 'دوره' }
const normalize = (value: string) => value.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\s\u200c]+/g, ' ').trim()

export function NotesPage({ onBack, onOpen, onAdd, saved=false, onClearSaved }: { saved?:boolean;onClearSaved?:()=>void; onBack: () => void; onOpen: (id: string) => void; onAdd: () => void }) {
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('all')
  const [query, setQuery] = useState('')
  const service=useHistoryService(),cache=useMemo(()=>service.notes(),[service])
  const load=useMemo(()=>service.loadNotes?(signal:AbortSignal)=>service.loadNotes!(signal):undefined,[service])
  const resource=useHistoryResource('notes',cache,load),notes=resource.value
  const items = notes.filter(note => (filter === 'all' || note.kind === filter)
    && normalize(note.title + ' ' + note.description).includes(normalize(query)))

  return <RecordPage title="یادداشت‌های من" subtitle="مرور همهٔ یادداشت‌های ثبت‌شده در جلسات و اقدامات" onBack={onBack} endBack status={saved&&<div className={states.saved}><HistoryNotice kind="saved"/></div>}
    footer={<PrimaryButton appearance="program" onClick={onAdd}>
      <svg className={styles.noteAddIcon} aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 10 7.5-7.5 3 3L6 13l-4 1 1-4Zm6-6 3 3" />
      </svg>افزودن یادداشت
    </PrimaryButton>}>
    <label className={styles.search}>
      <img src={search} alt="" width="17" height="17" />
      <input type="search" aria-label="جست‌وجو در یادداشت‌ها" placeholder="جست‌وجو در یادداشت‌ها" value={query} onChange={event => {setQuery(event.currentTarget.value);onClearSaved?.()}} />
    </label>
    <RecordFilters options={filters} selected={filter} onSelect={value=>{setFilter(value);onClearSaved?.()}} label="نوع یادداشت" />
    <p className={styles.meta} aria-live="polite">{items.length.toLocaleString('fa-IR')} یادداشت</p>
    {resource.error&&<HistoryNotice kind="notes-failed" onRetry={resource.reload} pending={resource.pending}/>}
    {items.map(note => <RecordCard key={note.id} title={note.title} description={note.description} appearance="note"
      category={categories[note.kind]} meta={note.meta} onOpen={() => onOpen(note.id)} />)}
    {!resource.error&&!items.length&&<HistoryNotice kind={query.trim()?'notes-search':!notes.length?'notes-empty':'notes-filter'} onRetry={query.trim()?()=>setQuery(''):undefined} action="پاک کردن جست‌وجو"/>}
  </RecordPage>
}

const sameContent=(a:NoteContent,b:NoteContent)=>a.title===b.title&&a.description===b.description&&(a.tag??'')===(b.tag??'')&&(a.sessionId??'')===(b.sessionId??'')
export function NoteEditPage({id,onBack,onSaved}:{id:string;onBack:()=>void;onSaved:()=>void}){
 const mobile=useMobileHistory()
 const service=useHistoryService(),formId=useId(),[stableId]=useState(()=>id==='new'?crypto.randomUUID():id)
 const cache=useMemo<Note|undefined>(()=>id==='new'?{id:stableId,title:'',description:'',meta:'',kind:'session'}:service.notes().find(note=>note.id===id),[service,id,stableId])
 const load=useMemo(()=>id!=='new'&&service.loadNote?(signal:AbortSignal)=>service.loadNote!(id,signal):undefined,[service,id])
 const resource=useHistoryResource(id,cache,load),note=resource.value
 const [dirty,setDirty]=useState(false),[failed,setFailed]=useState(false),[validNew,setValidNew]=useState(false)
 const latest=useRef<NoteContent|undefined>(undefined),guard=useRevisionGuard(dirty),task=useRecordTask(()=>setFailed(true))
 async function save(content:NoteContent){
  latest.current=content;setFailed(false)
  const input={...content,id:stableId}
  const ok=await task.run(JSON.stringify(input),request=>Promise.resolve(service.saveNote(input,request)).then(()=>{}),note?.version)
  if(ok)guard.allow(onSaved)
 }
 const busy=task.pending||resource.pending
 const footer=note&&!resource.error&&<><PrimaryButton appearance="program" form={formId} type="submit" disabled={busy||(id==='new'&&!validNew)}>{task.pending?<span className={states.pendingSave}>{mobile&&<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6"/></svg>}<PendingLabel>در حال ذخیرهٔ یادداشت</PendingLabel></span>:id==='new'?'ثبت یادداشت':mobile?'ذخیرهٔ تغییرات':'ذخیرهٔ یادداشت'}</PrimaryButton><SecondaryButton onClick={onBack}>انصراف</SecondaryButton></>
 return <><RecordPage className={states.notePage} view="note-edit" title={id==='new'?'افزودن یادداشت':'ثبت و ویرایش یادداشت'} subtitle="ثبت خلاصه جلسات، نکات مهم و اقدامات بعدی" onBack={onBack} footer={footer}
  status={failed&&<div className={states.status}><HistoryNotice kind="save-failed" pending={task.pending} onRetry={()=>{if(latest.current)void save(latest.current)}}/></div>}>
  {resource.pending?<p className={states.editorLoading} role="status">در حال دریافت یادداشت…</p>:resource.error?<HistoryNotice kind="note-failed" pending={resource.pending} onRetry={resource.reload}/>:note?<NoteEditor initial={note} sessions={recordSessions.map(session=>({id:session.id,label:mobile?'جلسه کوچ · '+session.date:session.title}))} disabled={task.pending} formId={formId}
   onChange={value=>{latest.current=value;setDirty(!sameContent(value,note));setFailed(false);setValidNew(Boolean(value.title.trim()&&value.description.trim()))}} onSave={content=>void save(content)}/>:<HistoryNotice kind="note-missing"/>}
 </RecordPage>{guard.leave&&<div><ActionNotice kind="unsaved" title="تغییرات ذخیره نشده‌اند" description="بدون ذخیره از این صفحه خارج می‌شوید؟" onPrimary={guard.keep} onSecondary={guard.discard} onClose={guard.keep}/></div>}</>
}
