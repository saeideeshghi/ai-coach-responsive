import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
try{for(const engine of [chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{for(const [width,height] of [[390,844],[1355,600],[1672,941]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  await page.addInitScript(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'sheets',status:'paid',outcome:'paid',readyAt:0})))
  const base=`http://127.0.0.1:${server.httpServer.address().port}`
  for(const status of ['review','revision','approved']){
   await page.goto(base+'/home')
   await page.evaluate(status=>sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status,revised:true,dueAt:Date.now()+60000})),status)
   await page.goto(base+'/actions/compare-roles/review')
   const dialog=page.getByRole('dialog');await dialog.waitFor()
   for(const button of await dialog.locator('button').all()){
    const fit=await button.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,nowrap:getComputedStyle(el).whiteSpace}))
    assert.ok(fit.scroll<=fit.width+1,`${status} ${width} label fits`)
   }
  }
  await page.close()
 }}finally{await browser.close()}
 console.log(engine.name(),'review, revision and approval labels fit mobile and desktop')
}}finally{await server.close()}
