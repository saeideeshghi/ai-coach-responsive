import { createContext,useContext } from 'react'
import type { AccountProfile } from '../../components/Records/AccountEditor'
import type { ReportDetails } from '../../components/Records/Records'
import type { ActionView } from '../actions/action'
import type { RecordRequest } from './historyService'
export type NotificationTarget={kind:'summary'|'action'|'session'|'course'|'progress'|'payment'|'report'|'account'|'home'|'systems';id?:string;view?:ActionView}
export function isNotificationTarget(value:unknown):value is NotificationTarget{
 if(!value||typeof value!=='object')return false
 const target=value as Record<string,unknown>
 if(typeof target.kind!=='string'||!['summary','action','session','course','progress','payment','report','account','home','systems'].includes(target.kind))return false
 if(['action','session','payment'].includes(target.kind)&&(typeof target.id!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(target.id)))return false
 return target.view===undefined||(typeof target.view==='string'&&['detail','chat','submitted','review','feedback'].includes(target.view))
}
export type NotificationEntry={id:string;title:string;description:string;meta:string;kind:'summary'|'action'|'session'|'course'|'progress'|'security'}
export type NotificationFeed={subtleCards?:boolean;items:readonly NotificationEntry[];readIds:readonly string[];cursor?:string}
export type AccountSettings={alerts:boolean;reminders:boolean;reports:boolean}
export type AccountSnapshot={profile:AccountProfile;settings:AccountSettings;avatar?:string;version?:string}
export type ReportSystem={id:string;title:string;completed:boolean}
export type ReportSnapshot={status:'ready'|'unavailable'|'preparing';summary:string;details:ReportDetails}
/** Adapters authorize resources, validate versions and operation IDs, and commit caches
 * only after accepted writes. Rejected/aborted operations must not report success. */
export interface NotificationService{
 notifications():NotificationFeed
 loadNotifications?(signal:AbortSignal):Promise<NotificationFeed>
 moreNotifications?(cursor:string,signal:AbortSignal):Promise<NotificationFeed>
 openNotification(id:string,request:RecordRequest):Promise<NotificationTarget|undefined>|NotificationTarget|undefined
 account():AccountSnapshot
 saveAccount(profile:AccountProfile,request:RecordRequest):Promise<AccountSnapshot>|AccountSnapshot
 saveSettings(settings:AccountSettings,request:RecordRequest):Promise<AccountSettings>|AccountSettings
 logout(request:RecordRequest):Promise<void>|void
 report(systems:readonly ReportSystem[]):ReportSnapshot
 loadReport?(systems:readonly ReportSystem[],signal:AbortSignal):Promise<ReportSnapshot>
 downloadReport(systems:readonly ReportSystem[],request:RecordRequest):Promise<{blob:Blob;name:string}>|{blob:Blob;name:string}
 deviceNotifications?:{status:()=> 'prompt'|'denied'|'granted';request:()=>Promise<'denied'|'granted'>}
}
export const NotificationServiceContext=createContext<NotificationService|null>(null)
export function useNotificationService(){const value=useContext(NotificationServiceContext);if(!value)throw new Error('Notification service missing');return value}
