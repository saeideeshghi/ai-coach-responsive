import { sessionStore } from '../../lib/sessionStore'
const key='raya-checkout-pending-intent'
type Intent={requestId:string;quoteRevision:string}
function read():Intent|undefined{
 try{const item:unknown=JSON.parse(sessionStore.getItem(key)??'null');if(!item||typeof item!=='object')return
  const value=item as Partial<Intent>
  if(typeof value.requestId==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(value.requestId)&&typeof value.quoteRevision==='string'&&value.quoteRevision.length<=512)return {requestId:value.requestId,quoteRevision:value.quoteRevision}
 }catch{/* An invalid local intent cannot supply a request identifier. */}
}
export function paymentIntent(quoteRevision:string):string{
 const previous=read();if(previous?.quoteRevision===quoteRevision)return previous.requestId
 const requestId=crypto.randomUUID();sessionStore.setItem(key,JSON.stringify({requestId,quoteRevision}));return requestId
}
export function clearPaymentIntent(requestId?:string){if(!requestId||read()?.requestId===requestId)sessionStore.removeItem(key)}
