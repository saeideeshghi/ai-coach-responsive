import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
try{for(const engine of [chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{for(const [width,height] of [[1200,570],[1280,540],[1440,520]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  for(const route of ['/program/package','/program/package/contents']){
   await page.goto(`http://127.0.0.1:${server.httpServer.address().port}`+route)
   await page.evaluate(()=>document.fonts.ready)
   const overflow=await page.locator('[data-variant]').evaluate(surface=>[surface,...surface.querySelectorAll('[data-raya-scroll]')].map(el=>el.scrollHeight-el.clientHeight))
   assert.ok(overflow.every(px=>px<=2),`${width}x${height} ${route}: ${overflow}`)
  }
  await page.close()
 }}finally{await browser.close()}
 console.log(engine.name(),'short desktop package and contents fit')
}}finally{await server.close()}
