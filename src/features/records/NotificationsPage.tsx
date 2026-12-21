import { useMemo,useRef,useState } from 'react'
import { RecordFilters,NotificationCard } from '../../components/Records/Records'
import { SecondaryButton } from '../../components/SecondaryButton/SecondaryButton'
import { ProgramChevron } from '../../components/ProgramChevron'
import { PendingLabel } from '../account/PendingLabel'
import { isNotificationTarget,useNotificationService } from './notificationService'
import type { NotificationFeed,NotificationTarget } from './notificationService'
import { useHistoryResource } from './useHistoryResource'
import { useRecordTask } from './useRecordTask'
import { RecordFeedback,RecordsDialog } from './RecordFeedback'
import { RecordPage } from './RecordPage'
import styles from './RecordFeedback.module.css'
const filters=[{id:'all',label:'همه'},{id:'unread',label:'خوانده‌نشده'},{id:'read',label:'خوانده‌شده'}] as const
export function NotificationsPage({onBack,onSettings,onOpen}:{onBack:()=>void;onSettings:()=>void;onOpen:(target:NotificationTarget)=>void}){
 const service=useNotificationService(),cache=useMemo(()=>service.notifications(),[service]),load=useMemo(()=>service.loadNotifications?(signal:AbortSignal)=>service.loadNotifications!(signal):undefined,[service])
 const resource=useHistoryResource('notifications',cache,load),[override,setOverride]=useState<{base:NotificationFeed;value:NotificationFeed}>(),feed=override?.base===resource.value?override.value:resource.value
 const [filter,setFilter]=useState<typeof filters[number]['id']>('all'),[failure,setFailure]=useState<'read'|'more'>(),[dialog,setDialog]=useState<'missing'|'device'|undefined>(),[deviceDenied,setDeviceDenied]=useState(false),last=useRef<string|undefined>(undefined)
 const task=useRecordTask(()=>setFailure('read')),more=useRecordTask(()=>setFailure('more'))
 const [permissionPending,setPermissionPending]=useState(false)
 async function open(id:string){if(task.pending)return;last.current=id;setFailure(undefined);let target:NotificationTarget|undefined
  const ok=await task.run('read:'+id,async request=>{target=await service.openNotification(id,request);request.signal.throwIfAborted()})
  if(!ok)return
  if(!isNotificationTarget(target)){setDialog('missing');return}
  setOverride({base:resource.value,value:{...feed,readIds:[...new Set([...feed.readIds,id])]}});onOpen(target)
 }
 async function loadMore(){if(!feed.cursor||!service.moreNotifications)return;setFailure(undefined);let next:NotificationFeed|undefined
  const ok=await more.run('more:'+feed.cursor,async request=>{next=await service.moreNotifications!(feed.cursor!,request.signal);request.signal.throwIfAborted()})
  if(ok&&next){const entries=new Map([...feed.items,...next.items].map(item=>[item.id,item]));setOverride({base:resource.value,value:{...feed,items:[...entries.values()],readIds:[...new Set([...feed.readIds,...next.readIds])],cursor:next.cursor}})}
 }
 async function permission(){if(permissionPending||!service.deviceNotifications)return;setPermissionPending(true);try{const result=await service.deviceNotifications.request();setDeviceDenied(result!=='granted');setDialog(undefined)}catch{setDeviceDenied(true);setDialog(undefined)}finally{setPermissionPending(false)}}
 const items=feed.items.filter(item=>filter==='all'||feed.readIds.includes(item.id)===(filter==='read'))
 return <><RecordPage view="notifications" title="مرکز اعلان‌ها" subtitle="اطلاع‌رسانی‌های مهم، رویدادها و به‌روزرسانی‌ها" onBack={onBack}
 status={<>{failure&&<div className={styles.status}><RecordFeedback title={failure==='read'?'وضعیت خواندن ذخیره نشد':'دریافت اعلان‌های بیشتر انجام نشد'} description="دوباره تلاش کنید." mobileDescription={failure==='read'?'برای همگام‌سازی اعلان‌ها دوباره تلاش کنید.':'برای ادامهٔ فهرست دوباره تلاش کنید.'} mobileAction={failure==='read'?'تلاش دوباره':'بارگذاری بیشتر'} action="تلاش دوباره" pending={task.pending||more.pending} onAction={()=>{if(failure==='read'&&last.current)void open(last.current);else void loadMore()}}/></div>}{deviceDenied&&<div className={styles.status}><RecordFeedback title="اعلان دستگاه فعال نیست" description="اعلان‌ها همچنان در مرکز اعلان‌های اپ دیده می‌شوند." action="مشاهدهٔ اعلان‌ها" onAction={()=>setDeviceDenied(false)}/></div>}</>}
 footer={<><SecondaryButton onClick={onSettings}>تنظیمات اعلان‌ها<ProgramChevron/></SecondaryButton>{service.deviceNotifications&&service.deviceNotifications.status()!=='granted'&&<SecondaryButton onClick={()=>setDialog('device')}>اعلان‌های دستگاه</SecondaryButton>}</>}>
 <RecordFilters options={filters} selected={filter} onSelect={setFilter} label="وضعیت خواندن" appearance="notification"/>
 {resource.error?<RecordFeedback title="دریافت اعلان‌ها انجام نشد" description="برای دریافت اعلان‌ها دوباره تلاش کنید." action="تلاش دوباره" pending={resource.pending} onAction={resource.reload}/>:<>
 {items.map(item=><NotificationCard subtle={feed.subtleCards} key={item.id} {...item} disabled={task.pending} unread={!feed.readIds.includes(item.id)} onOpen={()=>void open(item.id)}/>)}
 {!items.length&&<RecordFeedback title={filter==='unread'&&feed.items.length?'همهٔ اعلان‌ها را دیده‌اید':!feed.items.length?'هنوز اعلانی ندارید':'اعلانی در این بخش وجود ندارد.'} description="رویدادهای مهم در این بخش نمایش داده می‌شوند."/>}
 {feed.cursor&&service.moreNotifications&&<button className={styles.more} disabled={more.pending} onClick={()=>void loadMore()}>{more.pending?<PendingLabel>در حال دریافت اعلان‌ها</PendingLabel>:'اعلان‌های بیشتر'}</button>}</>}
 </RecordPage>{dialog&&<RecordsDialog title={dialog==='missing'?'محتوای این اعلان دیگر در دسترس نیست':'فعال‌کردن اعلان‌های دستگاه؟'} description={dialog==='missing'?'می‌توانید به فهرست اعلان‌ها برگردید.':'برای دریافت یادآوری‌ها، دسترسی اعلان را فعال کنید.'} primary={dialog==='missing'?'بازگشت به اعلان‌ها':'فعال‌کردن اعلان‌ها'} secondary={dialog==='missing'?'بازگشت به خانه':'فعلاً نه'} pending={permissionPending} onPrimary={()=>{if(dialog==='missing')setDialog(undefined);else void permission()}} onSecondary={()=>{setDialog(undefined);if(dialog==='missing')onBack()}} onClose={()=>setDialog(undefined)}/>}</>
}
