import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
try{for(const engine of [chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{
  const page=await browser.newPage({reducedMotion:'reduce'}), errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'security',status:'paid',outcome:'paid',readyAt:0}))
   sessionStorage.setItem('raya-demo-action:compare-roles:messages',JSON.stringify([{id:'bad-time',author:'coach',text:'تاریخ نامعتبر',sentAt:Number.MAX_SAFE_INTEGER}]))
   sessionStorage.setItem('raya-lesson:business-management:performance-standards',JSON.stringify({seconds:0,completed:true,completedAt:Number.MAX_SAFE_INTEGER}))
  })
  const base=`http://127.0.0.1:${server.httpServer.address().port}`
  await page.goto(base+'/actions/compare-roles/chat')
  await page.getByRole('log').waitFor()
  const csp=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
  assert.ok(csp.includes("script-src 'self'"))
  await page.evaluate(()=>{const script=document.createElement('script');script.textContent='window.injectedScriptRan=true';document.head.append(script)})
  assert.equal(await page.evaluate(()=>window.injectedScriptRan),undefined,'Inline script execution is blocked')
  const payload='<img src=x onerror="window.payloadRan=true">'
  await page.getByRole('textbox',{name:'پیام',exact:true}).fill(payload)
  await page.getByRole('button',{name:'ارسال پیام',exact:true}).click()
  await page.getByRole('log').getByText(payload,{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>window.payloadRan),undefined)
  assert.equal(await page.getByRole('log').locator('img[src="x"]').count(),0,'User content is rendered as text')
  await page.goto(base+'/history')
  await page.getByRole('heading').first().waitFor()
  assert.deepEqual(errors,[],'Invalid stored dates cannot crash the UI')
  await page.close()
 }finally{await browser.close()}
 console.log(engine.name(),'CSP, escaped chat content and malformed timestamps passed')
}}finally{await server.close()}
