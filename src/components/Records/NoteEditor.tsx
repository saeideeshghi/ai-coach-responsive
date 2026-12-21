import { useMobileHistory } from '../../features/records/mobileHistory'
import states from '../../features/records/HistoryNotice.module.css'
import { useId, useState } from 'react'
import { RecordFilters, RecordGroup } from './Records'
import styles from './NoteEditor.module.css'

const tags = [
  { id: 'action', label: 'اقدام' },
  { id: 'learning', label: 'یادگیری' },
  { id: 'feedback', label: 'بازخورد' },
] as const
type Tag = (typeof tags)[number]['id']
export type NoteContent = {
  title: string
  description: string
  tag?: Tag
  sessionId?: string
}
const limit = 500

export function NoteEditor({
  initial,
  sessions,
  onSave,
  formId,
  disabled=false,
  onChange,
}: {
  disabled?:boolean
  onChange?:(note:NoteContent)=>void
  initial: NoteContent
  sessions: readonly { id: string; label: string }[]
  onSave: (note: NoteContent) => void
  formId: string
}) {
  const mobile = useMobileHistory()
  const TitleField = mobile ? 'textarea' : 'input'
  const id = useId()
  const [note, setNote] = useState(initial)
  const [invalid,setInvalid]=useState<'title'|'description'>()
  function change(value:NoteContent){const next={...value,title:value.title.slice(0,120),description:value.description.slice(0,limit)};setNote(next);setInvalid(undefined);onChange?.(next)}

  return (
    <form
      noValidate
      id={formId}
      className={styles.editor+' '+states.editor}
      onSubmit={(event) => {
        event.preventDefault()
        const title = note.title.trim()
        const description = note.description.trim()
        if(!title||!description){const field=!title?'title':'description';setInvalid(field);event.currentTarget.querySelector<HTMLElement>(field==='title'?'[data-note-title]':'[data-note-description]')?.focus();return}
        onSave({ ...note, title, description })
      }}
    >
      <div className={states.contentFields}>
      <RecordGroup title="عنوان یادداشت">
        <TitleField data-note-title="" placeholder={mobile ? "عنوان را بنویسید…" : undefined}
          disabled={disabled}
          className={invalid==='title'||note.title.length===120?states.invalid:undefined}
          aria-invalid={invalid==='title'}
          aria-describedby={invalid==='title'?id+'-title-error':note.title.length===120?id+'-title-limit':undefined}
          aria-label="عنوان یادداشت"
          required
          value={note.title}
          maxLength={120}
          pattern=".*\S.*"
          onChange={(event) =>
            change({ ...note, title: mobile ? event.currentTarget.value.replace(/[\r\n]+/g, " ") : event.currentTarget.value })
          }
        />
        {invalid==='title'&&<small id={id+'-title-error'} className={states.fieldError} role="alert">عنوان یادداشت را وارد کنید.</small>}
        {note.title.length===120&&<small id={id+'-title-limit'} className={states.fieldError} role="status">عنوان به سقف ۱۲۰ کاراکتر رسیده است.</small>}
      </RecordGroup>
      <RecordGroup title="متن یادداشت">
        <textarea data-note-description="" placeholder={mobile ? "متن یادداشت را بنویسید…" : undefined}
          disabled={disabled}
          className={invalid==='description'?states.invalid:undefined}
          aria-invalid={invalid==='description'}
          aria-label="متن یادداشت"
          aria-describedby={id+(invalid==='description'?' '+id+'-body-error':'')}
          required
          rows={4}
          maxLength={limit}
          value={note.description}
          onChange={(event) => {
            change({ ...note, description: event.currentTarget.value })
          }}
        />
        {invalid==='description'&&<small id={id+'-body-error'} className={states.fieldError} role="alert">متن یادداشت را وارد کنید.</small>}
        <small id={id} role={note.description.length===limit?'status':undefined} className={note.description.length===limit?states.limit:undefined}>
          {note.description.length.toLocaleString('fa-IR')}{mobile ? ' / ' : ' از '}
          {limit.toLocaleString('fa-IR')}
        </small>
      </RecordGroup>
      </div>
      <RecordGroup title={mobile ? <span>برچسب <span className={styles.optional}>(اختیاری)</span></span> : "برچسب اختیاری"}>
        <RecordFilters<Tag | ''>
          disabled={disabled}
          options={tags}
          showSelection
          selected={note.tag ?? ''}
          label="برچسب یادداشت"
          onSelect={(tag) =>
            change({ ...note, tag: tag && tag !== note.tag ? tag : undefined })
          }
        />
      </RecordGroup>
      <RecordGroup title={mobile ? <span>ارتباط با جلسه <span className={styles.optional}>(اختیاری)</span></span> : "ارتباط با جلسه"}>
        <div className={styles.sessionPicker}>
        <select
          disabled={disabled}
          aria-label="جلسهٔ مرتبط"
          value={note.sessionId ?? ''}
          onChange={(event) =>
            change({
              ...note,
              sessionId: event.currentTarget.value || undefined,
            })
          }
        >
          <option value="">{mobile ? "انتخاب جلسه" : "بدون ارتباط با جلسه"}</option>
          {sessions.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        {mobile && <svg aria-hidden="true" className={styles.sessionIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 11h16"/></svg>}
        </div>
      </RecordGroup>
    </form>
  )
}
