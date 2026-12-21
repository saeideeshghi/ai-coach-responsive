import { createContext,useContext } from 'react'
import type { Course,LearningProgress } from '../learning/learning'
import type { CalendarMonth } from '../../components/Records/SessionCalendar'
import type { NoteContent } from '../../components/Records/NoteEditor'
import type { Note } from '../../fixtures/records'
export type HistoryMonth=CalendarMonth&{id:string;initial:number}
export type HistorySession={id:string;day:number;date:string;title:string;description:string;meta:string;status:'completed'|'scheduled';summary?:string}
export type HistorySnapshot={courses:readonly Course[];progress:LearningProgress}
export type Recording={status:'ready';source:string}|{status:'processing'|'unavailable'}
export type RecordRequest={signal:AbortSignal;operationId:string;version?:string}
export type NoteSave=NoteContent&{id:string}
/** Adapters authorize reads/writes, validate versions and hydrate caches only after acceptance.
 * Unknown content resolves undefined; transport failures reject instead of becoming empty data. */
export interface HistoryService{
 history():HistorySnapshot
 months():readonly HistoryMonth[]
 session(id:string):HistorySession|undefined
 notes():readonly Note[]
 loadHistory?(signal:AbortSignal):Promise<HistorySnapshot>
 loadMonth?(id:string,signal:AbortSignal):Promise<HistoryMonth|undefined>
 loadSession?(id:string,signal:AbortSignal):Promise<HistorySession|undefined>
 loadNotes?(signal:AbortSignal):Promise<readonly Note[]>
 loadNote?(id:string,signal:AbortSignal):Promise<Note|undefined>
 recording(id:string,signal:AbortSignal):Promise<Recording>|Recording
 saveNote(input:NoteSave,request:RecordRequest):Promise<Note>|Note
}
export const HistoryServiceContext=createContext<HistoryService|null>(null)
export function useHistoryService(){const value=useContext(HistoryServiceContext);if(!value)throw new Error('History service missing');return value}
