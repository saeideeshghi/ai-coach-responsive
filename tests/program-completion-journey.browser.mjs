import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
try {
 for(const engine of [chromium,firefox]) {
  const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
  try {for(const [width,height] of [[390,844],[1672,941]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
   await page.addInitScript(()=>{
    if(sessionStorage.getItem('journey-seeded')) return
    sessionStorage.setItem('journey-seeded','1')
    sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'complete-demo',status:'paid',outcome:'paid',readyAt:0}))
    for(const id of ['compare-roles','performance-indicators','responsibility-plan','responsibility-pilot','review-roles']) sessionStorage.setItem(`raya-demo-action:${id}:review`,JSON.stringify({status:'approved',revised:true}))
    for(const id of ['performance-standards','organizational-structure','role-agreements','growth-meetings','working-relationships','company-meeting','systemize-operations','operations-guide','document-processes']) sessionStorage.setItem(`raya-lesson:business-management:${id}`,JSON.stringify({seconds:0,completed:true}))
    for(const id of ['leadership','marketing','finance','operations']) sessionStorage.setItem(`raya-lesson:${id}:introduction`,JSON.stringify({seconds:0,completed:true}))
   })
   const origin=`http://127.0.0.1:${server.httpServer.address().port}`
   await page.goto(origin+'/followup')
   await page.evaluate(()=>sessionStorage.removeItem('raya-lesson:finance:introduction'))
   await page.reload()
   await page.getByRole('button',{name:'ادامهٔ آموزش‌ها',exact:true}).click()
   await page.waitForURL('**/courses')
   await page.goto(origin+'/courses/finance/lessons/introduction')
   await page.getByRole('button',{name:'تکمیل آزمایشی درس',exact:false}).click()
   await page.goto(origin+'/followup')
   await page.getByRole('heading',{name:'برنامهٔ هفت سیستم تکمیل شد',exact:true}).waitFor({timeout:5000})
   assert.equal(await page.locator('[aria-label="وضعیت هفت سیستم"] li').count(),7)
   await page.evaluate(()=>sessionStorage.removeItem('raya-demo-action:review-roles:review'))
   await page.reload()
   assert.equal(await page.getByRole('heading',{name:'برنامهٔ هفت سیستم تکمیل شد',exact:true}).count(),0,'Training alone must not complete the program')
   await page.evaluate(()=>sessionStorage.setItem('raya-demo-action:review-roles:review',JSON.stringify({status:'approved',revised:false})))
   await page.reload()
   await page.getByRole('heading',{name:'برنامهٔ هفت سیستم تکمیل شد',exact:true}).waitFor()

   await page.getByRole('button',{name:'مشاهدهٔ گزارش نهایی',exact:true}).click()
   await page.waitForURL('**/reports/final')
   await page.goto(origin+'/home')
   await page.getByRole('button',{name:'مشاهدهٔ گزارش نهایی',exact:false}).first().click()
   await page.waitForURL('**/reports/final')
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await page.close()
  }} finally {await browser.close()}
  console.log(engine.name(),'completed learning and approved actions reach final report on mobile and desktop')
 }
} finally {await server.close()}

