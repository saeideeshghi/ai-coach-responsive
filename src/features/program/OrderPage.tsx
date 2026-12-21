import { useWideLayout } from '../../app/useWideLayout'
import { PaymentNotice } from './PaymentNotice'
import { PendingLabel } from '../account/PendingLabel'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { ProgramChevron } from '../../components/ProgramChevron'
import { ProgramSheet } from '../../components/ProgramSheet/ProgramSheet'
import { demoSystems } from '../../fixtures/program'
import type { CheckoutService, OrderView } from './checkout'
import { OrderReview } from './OrderReview'
import warning from './payment-incomplete.svg'
import paid from './payment-paid.svg'
import clock from './payment-verifying.svg'
import preparingBadge from './payment-preparing.svg'
import shell from './ProgramPackage.module.css'
import styles from './OrderPage.module.css'

const copy = {
  redirecting: { badge: <span className={styles.gatewayBadge}><i /><i /><i /></span>, title: 'در حال انتقال به درگاه پرداخت', description: 'برای پرداخت سفارش بستهٔ جامع، به درگاه بانکی منتقل می‌شوید.' },
  verifying: { badge: clock, title: 'در حال تأیید پرداخت', description: 'تا اعلام نتیجه از طرف درگاه بانکی، پرداخت را تکرار نکنید.' },
  paid: { badge: paid, title: 'پرداخت با موفقیت انجام شد', description: 'سفارش بستهٔ جامع هفت سیستم ثبت شد. برنامهٔ اختصاصی شما در حال آماده‌سازی است.' },
  incomplete: { badge: warning, title: 'پرداخت کامل نشد', description: 'پرداخت این سفارش به پایان نرسید. برای ادامه می‌توانید دوباره تلاش کنید.' },
  unknown: { badge: clock, title: 'نتیجهٔ پرداخت هنوز مشخص نیست', description: 'وضعیت سفارش از درگاه استعلام می‌شود. تا اعلام نتیجه، پرداخت را تکرار نکنید.' },
} as const

export function OrderPage({ orderId, view, service, onView, onHome, onReview }: {
  orderId: string; view: OrderView; service: CheckoutService; onView:(view:OrderView)=>void; onHome:(animatePreparation?:boolean)=>void; onReview:()=>void
}) {
 const [order,setOrder]=useState(()=>service.read(orderId)),[loading,setLoading]=useState(Boolean(service.loadOrder)),[pending,setPending]=useState(false),[error,setError]=useState<'gateway'|'verification'>()
 const status=order?.status,request=useRef<AbortController|null>(null),handoff=useRef(false)
 useEffect(()=>()=>request.current?.abort(),[])
 useEffect(()=>{if(!service.loadOrder)return;const controller=new AbortController()
  void service.loadOrder(orderId,controller.signal).then(value=>{if(!controller.signal.aborted)setOrder(value?.id===orderId?value:undefined)}).catch(()=>{if(!controller.signal.aborted)setOrder(undefined)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return()=>controller.abort()
 },[orderId,service])
 async function command(kind:'poll'|'retry'|'check'){
  if(request.current)return
  const controller=new AbortController();request.current=controller;setPending(true);setError(undefined)
  try{
   const value=kind==='poll'&&(status==='redirecting'||status==='verifying')?(service.pollPayment?await service.pollPayment(orderId,status,controller.signal):service.advance(orderId,status)):
    kind==='retry'?(service.retryPayment?await service.retryPayment(orderId,controller.signal):service.retry(orderId)):
     (service.checkPayment?await service.checkPayment(orderId,controller.signal):service.check(orderId))
   if(!value||value.id!==orderId)throw new Error('Order unavailable')
   if(!controller.signal.aborted)setOrder(value)
  }catch{if(!controller.signal.aborted)setError(kind==='poll'&&status==='redirecting'?'gateway':'verification')}
  finally{if(request.current===controller)request.current=null;if(!controller.signal.aborted)setPending(false)}
 }
 const poll=useEffectEvent(()=>void command('poll'))
 useEffect(()=>{
  if(loading||pending||error||(status!=='redirecting'&&status!=='verifying'))return
  const timer=setTimeout(poll,status==='redirecting'?2820:1100)
  return()=>clearTimeout(timer)
 // command reads only the order state and service captured by these dependencies.
 },[orderId,service,status,loading,pending,error])
 const goHome=()=>{if(handoff.current)return;handoff.current=true;onHome(true)}
 if(loading)return <><OrderReview covered onBack={onReview} onPay={onReview}/><ProgramSheet badge={clock} billing variant="verifying" entrance="fade" onClose={onHome} title="در حال تأیید پرداخت" description="تا اعلام نتیجه، پرداخت را تکرار نکنید."><div className={styles.wait} role="status"><span className={styles.verificationDots} aria-hidden="true"><i/><i/><i/></span>در حال دریافت وضعیت سفارش</div></ProgramSheet></>
 if(!status)return <OrderReceipt unavailable onHome={()=>onHome()} onBack={onReview}/>
 if(status==='paid'&&view==='receipt')return <OrderReceipt onHome={goHome} onBack={()=>onView('status')}/>
 if(status==='paid'&&view==='preparing')return <><OrderReview covered onBack={onReview} onPay={onReview}/><ProgramSheet badge={preparingBadge} variant="preparing" onClose={goHome} title={service.program().status==='active'?'برنامهٔ اختصاصی شما آماده است':'برنامه در حال آماده‌سازی است'} description="برنامهٔ هفت سیستم بر اساس جمع‌بندی جلسهٔ شما در حال آماده‌سازی است.">{exit=><div className={styles.actions}><button type="button" onClick={()=>exit(goHome)}>بازگشت به خانه</button></div>}</ProgramSheet></>
 if(error)return <><OrderReview covered onBack={onReview} onPay={onReview}/><PaymentNotice kind={error} pending={pending} onHome={()=>onHome()} onPrimary={()=>void command('check')}/></>
 const {badge,title,description}=copy[status],waiting=status==='redirecting'||status==='verifying'
 return <><OrderReview covered onBack={onReview} onPay={onReview}/><ProgramSheet badge={badge} variant={status} billing entrance={waiting?'fade':'slide'} onClose={status==='unknown'?()=>onHome():onReview} title={title} description={description}>
 {exit=>waiting?<div className={styles.wait} role="status">{status==='redirecting'?<span className={styles.gatewayLine} data-payment-progress aria-hidden="true"/>:<span className={styles.verificationDots} aria-hidden="true"><i/><i/><i/></span>}{status==='redirecting'?'در حال باز کردن درگاه بانکی':'در انتظار پاسخ درگاه بانکی'}</div>:<div className={styles.actions}>
 {status==='paid'&&<><button type="button" onClick={goHome}><ProgramChevron/>بازگشت به خانه</button><button type="button" onClick={()=>exit(()=>onView('receipt'))}>مشاهدهٔ خلاصهٔ سفارش</button></>}
 {status==='incomplete'&&<><button type="button" disabled={pending} onClick={()=>void command('retry')}><ProgramChevron/>{pending?<PendingLabel>در حال بررسی</PendingLabel>:'تلاش دوباره'}</button><button type="button" disabled={pending} onClick={()=>exit(onReview)}>بازگشت به سفارش</button></>}
 {status==='unknown'&&<><button type="button" disabled={pending} onClick={()=>void command('check')}><ProgramChevron/>{pending?<PendingLabel>در حال بررسی</PendingLabel>:'بررسی وضعیت پرداخت'}</button><button type="button" disabled={pending} onClick={()=>exit(()=>onHome())}>بازگشت به خانه</button></>}
 </div>}
 </ProgramSheet></>
}

export function OrderReceipt({ onBack, onHome, unavailable=false, onDetails }: { onDetails?: () => void; onBack: () => void; onHome: () => void; unavailable?:boolean }) {
  const wide = useWideLayout()
  const returnToOrder = wide && unavailable
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus() }, [])

  return (
    <section className={shell.screen + ' ' + styles.receipt} aria-labelledby="order-receipt-title">
      <button type="button" className={shell.back} aria-label="بازگشت" onClick={onBack}><ProgramChevron direction="right" /></button>
      <header className={styles.receiptHeader}>
        <h1 id="order-receipt-title" ref={title} tabIndex={-1}>خلاصهٔ سفارش</h1>
        <p>سفارش بستهٔ جامع هفت سیستم</p>
      </header>
      {!unavailable&&<><section className={styles.success} aria-label="وضعیت پرداخت آزمایشی">
        <svg aria-hidden="true" width="42" height="42" viewBox="0 0 42 42">
          <rect width="42" height="42" rx="8" fill="#63d6a2" />
          <path d="m13 21 5 5 11-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2>پرداخت با موفقیت انجام شد</h2>
        <p className={styles.successDescription}>{copy.paid.description}</p>
      </section>
      <section className={styles.card}>
        <h2><span className={styles.receiptIcon} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <rect x="1.5" y="3.5" width="13" height="9" rx="2" />
            <path d="M2 6.5h12M4.5 9.5h3" strokeLinecap="round" />
          </svg>
        </span>جزئیات سفارش</h2>
        <dl><dt>مبلغ پرداخت‌شده</dt><dd>— تومان</dd></dl>
      </section>
      <section className={styles.card}>
        <h2>محتوای سفارش</h2>
        <ul>{demoSystems.map(system => <li key={system.id}>{system.title}</li>)}</ul>
      </section>
      </>}
      {unavailable&&<section className={styles.card} role="alert"><h2>این سفارش در دسترس نیست</h2><p>وضعیت سفارش را از خانه بررسی کنید.</p></section>}
      <footer className={shell.footer}><button type="button" className={onDetails ? styles.receiptDetails : undefined} onClick={onDetails ?? (returnToOrder?onBack:onHome)}><ProgramChevron />{onDetails?'جزئیات رسید پرداخت':returnToOrder?'بازگشت به سفارش':'بازگشت به خانه'}</button></footer>
    </section>
  )
}
