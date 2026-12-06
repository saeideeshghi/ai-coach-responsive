import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
import {verifyActionRevision} from './action-revision-browser.mjs'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try{for(const engine of [chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{
  await verifyActionRevision(browser,origin)
  for(const width of [390,1672]){
   const page=await browser.newPage({viewport:{width,height:941},reducedMotion:'reduce'})
   await page.clock.install()
   await page.addInitScript(()=>{
    if(sessionStorage.getItem('transitions-seeded')) return
    sessionStorage.setItem('transitions-seeded','1')
    sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'transitions',status:'paid',outcome:'paid',readyAt:0}))
    sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'approved',revised:true}))
   })
   for(const id of ['performance-indicators','responsibility-plan','responsibility-pilot','review-roles']){
    await page.goto(origin+`/actions/${id}`)
    await page.getByRole('button',{name:'اعلام انجام',exact:true}).click()
    await page.getByRole('dialog',{name:'اعلام انجام ثبت شد',exact:true}).waitFor()
    await page.getByRole('button',{name:'مشاهدهٔ وضعیت',exact:true}).click()
    await page.getByRole('dialog',{name:'در انتظار تأیید کوچ',exact:true}).waitFor()
    await page.getByRole('button',{name:'بازگشت به برنامه',exact:true}).click()
    await page.clock.fastForward(2000)
    await page.getByRole('button',{name:'مشاهدهٔ وضعیت',exact:true}).click()
    await page.getByRole('dialog',{name:'تأیید موفق اقدام',exact:true}).waitFor()
    assert.equal(await page.evaluate(id=>JSON.parse(sessionStorage.getItem(`raya-demo-action:${id}:review`)).status,id),'approved')
    await page.reload()
    await page.getByRole('dialog',{name:'تأیید موفق اقدام',exact:true}).waitFor()
    if(id!=='review-roles'){
     await page.getByRole('button',{name:'مشاهدهٔ اقدام بعدی',exact:true}).click()
     assert.equal(await page.getByRole('button',{name:'اعلام انجام',exact:true}).count(),1)
    }else{
     await page.getByRole('button',{name:'بازگشت به برنامه',exact:true}).click()
     await page.getByRole('button',{name:'ادامهٔ آموزش‌ها',exact:true}).waitFor()
    }
   }
   await page.close()
  }
  console.log(engine.name(),'revision, every remaining action, reload and education handoff passed')
 }finally{await browser.close()}
}}finally{await server.close()}
