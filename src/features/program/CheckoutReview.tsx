import { paymentIntent, clearPaymentIntent } from './paymentIntent'
import { useEffect, useRef, useState } from 'react'
import { OrderReview } from './OrderReview'
import { PaymentNotice } from './PaymentNotice'
import type { PaymentNoticeKind } from './paymentNotices'
import { useCheckoutService } from './CheckoutServiceContext'
import { usePackageQuote } from './usePackageQuote'
import { PaymentError } from './checkout'
import type { Order, PaymentOutcome } from './checkout'
export function CheckoutReview({onBack,onHome,onOrder,outcome='paid'}:{onBack:()=>void;onHome:()=>void;onOrder:(order:Order,receipt?:boolean)=>void;outcome?:PaymentOutcome}){
 const service=useCheckoutService(),{quote,pending:quoting,reload}=usePackageQuote()
 const [notice,setNotice]=useState<PaymentNoticeKind>(),[pending,setPending]=useState(false)
 const request=useRef<AbortController|null>(null),requestId=useRef<string|null>(null)
 useEffect(()=>()=>request.current?.abort(),[])
 async function pay(){
  if(request.current||!quote?.available)return
  const existing=service.currentOrder?.()
  if(service.program().status==='active'){setNotice('active');return}
  if(existing?.status==='paid'){setNotice('already-paid');return}
  if(existing&&['unknown','verifying','redirecting'].includes(existing.status)){onOrder(existing);return}
  const controller=new AbortController();request.current=controller;setPending(true);setNotice(undefined)
  requestId.current??=paymentIntent(quote.revision)
  try{const order=service.requestPayment?await service.requestPayment(outcome,controller.signal,{requestId:requestId.current,quoteRevision:quote.revision}):service.open(outcome);if(!controller.signal.aborted){clearPaymentIntent(requestId.current);onOrder(order)}}
  catch(error){if(!controller.signal.aborted)setNotice(error instanceof PaymentError&&['already-paid','active','changed','cancelled'].includes(error.code)?error.code as PaymentNoticeKind:'gateway')}
  finally{if(!controller.signal.aborted)setPending(false);if(request.current===controller)request.current=null}
 }
 function primary(){
  if(notice==='active'){onHome();return}
  const existing=service.currentOrder?.()
  if(existing&&notice!=='changed'){onOrder(existing,notice==='already-paid');return}
  if(notice==='changed'){clearPaymentIntent();requestId.current=null}
  setNotice(undefined);reload()
 }
 return <><OrderReview covered={Boolean(notice)} pending={pending||quoting} unavailable={quote?.available===false} onBack={onBack} onPay={()=>{if(quote?.available===false)reload();else void pay()}}/>{notice&&<PaymentNotice kind={notice} onPrimary={primary} onHome={onHome}/>}</>
}
