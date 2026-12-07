import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const base=`http://127.0.0.1:${server.httpServer.address().port}`
try{for(const engine of [chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{for(const width of [390,1672]){
  for(const readyAt of [0,undefined]){
   const page=await browser.newPage({viewport:{width,height:941},reducedMotion:'reduce'})
   await page.clock.install()
   await page.addInitScript(readyAt=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'paid-nav',status:'paid',outcome:'paid',readyAt})),readyAt)
   await page.goto(base+'/courses')
   await page.getByRole('button',{name:'کوچینگ',exact:true}).click()
   await page.waitForURL(url=>url.pathname==='/home')
   await page.clock.runFor(5000)
   await page.getByRole('heading',{name:'سیستم جاری',exact:true}).waitFor()
   assert.equal(await page.getByRole('button',{name:'مشاهدهٔ بسته و تعرفه‌ها',exact:true}).count(),0)
   await page.close()
  }
  const unpaid=await browser.newPage({viewport:{width,height:941},reducedMotion:'reduce'})
  await unpaid.addInitScript(()=>sessionStorage.setItem('raya-demo-coach-completed','1'))
  await unpaid.goto(base+'/courses')
  await unpaid.getByRole('button',{name:'کوچینگ',exact:true}).click()
  await unpaid.waitForURL('**/coach/session/demo/summary')
  await unpaid.close()
  for(const [id,revised,title] of [['performance-indicators',false,'تأیید موفق اقدام'],['compare-roles',false,'نیازمند اصلاح'],['compare-roles',true,'تأیید موفق اقدام']]){
   const page=await browser.newPage({viewport:{width,height:941},reducedMotion:'no-preference'})
   await page.clock.install()
   await page.addInitScript(({id,revised})=>{
    sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'auto-review',status:'paid',outcome:'paid',readyAt:0}))
    if(id!=='compare-roles')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'approved',revised:true}))
    sessionStorage.setItem(`raya-demo-action:${id}:review`,JSON.stringify({status:'review',revised,dueAt:Date.now()+60000}))
   },{id,revised})
   await page.goto(base+`/actions/${id}/review`)
   await page.getByRole('dialog',{name:'در انتظار تأیید کوچ',exact:true}).waitFor()
   await page.clock.runFor(4500)
   await page.getByRole('dialog',{name:title,exact:true}).waitFor()
   const timings=await page.getByRole('dialog').evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.effect.getTiming().duration).filter(v=>typeof v==='number'))
   assert.ok(timings.every(ms=>ms<=5000),'Status motion stays within five seconds')
   await page.close()
  }
  const payment=await browser.newPage({viewport:{width,height:941},reducedMotion:'no-preference'})
  await payment.clock.install()
  await payment.addInitScript(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'timed-payment',status:'redirecting',outcome:'paid'})))
  await payment.goto(base+'/orders/timed-payment')
  await payment.getByRole('dialog',{name:'در حال انتقال به درگاه پرداخت',exact:true}).waitFor()
  await payment.clock.runFor(4500)
  await payment.getByRole('dialog',{name:'پرداخت با موفقیت انجام شد',exact:true}).waitFor()
  await payment.close()
 }
 console.log(engine.name(),'paid coaching routing and automatic review/payment results within five seconds on mobile and desktop')
 }finally{await browser.close()}
}}finally{await server.close()}
