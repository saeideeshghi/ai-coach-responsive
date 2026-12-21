import { useEffect, useState } from 'react'
import { useCheckoutService } from './CheckoutServiceContext'
import type { PackageQuote } from './checkout'
const fallback:PackageQuote={available:true,revision:'demo-package'}
export function usePackageQuote(){
 const service=useCheckoutService(),[quote,setQuote]=useState<PackageQuote|undefined>(service.loadQuote?undefined:fallback),[revision,reload]=useState(0)
 useEffect(()=>{const controller=new AbortController()
  if(service.loadQuote)void service.loadQuote(controller.signal).then(value=>{if(!controller.signal.aborted)setQuote(value)}).catch(()=>{if(!controller.signal.aborted)setQuote({available:false,revision:''})})
  return()=>controller.abort()
 },[service,revision])
 return {quote,pending:!quote,reload:()=>{setQuote(service.loadQuote?undefined:fallback);reload(n=>n+1)}}
}
