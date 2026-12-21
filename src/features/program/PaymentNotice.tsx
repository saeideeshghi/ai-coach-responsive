import { useWideLayout } from '../../app/useWideLayout'
import { ProgramSheet } from '../../components/ProgramSheet/ProgramSheet'
import { ProgramChevron } from '../../components/ProgramChevron'
import { PendingLabel } from '../account/PendingLabel'
import { paymentNotices } from './paymentNotices'
import type { PaymentNoticeKind } from './paymentNotices'
import warning from './payment-incomplete.svg'
import styles from './OrderPage.module.css'
import './paymentNotices.css'
export function PaymentNotice({kind,onPrimary,onHome,pending=false}:{kind:PaymentNoticeKind;onPrimary:()=>void;onHome:()=>void;pending?:boolean}){
 const copy=paymentNotices[kind],wide=useWideLayout()
 return <ProgramSheet badge={warning} dismissible={!pending} billing variant={'payment-'+kind} onClose={()=>{if(!pending)onHome()}} title={copy.title} description={kind==='cancelled' && !wide ? 'می‌توانید جزئیات سفارش را دوباره بررسی کنید.' : copy.description}>
  <div className={styles.actions}><button type="button" disabled={pending} onClick={onPrimary}>{pending?<PendingLabel>در حال بررسی</PendingLabel>:<><ProgramChevron/>{copy.primary}</>}</button><button type="button" disabled={pending} onClick={onHome}>{kind==='gateway'&&!wide?'بازگشت':copy.secondary}</button></div>
 </ProgramSheet>
}
