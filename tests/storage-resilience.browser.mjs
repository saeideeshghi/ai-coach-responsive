import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
try{for(const engine of [chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{
  const page=await browser.newPage({reducedMotion:'reduce'}), errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>{
   Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('Storage denied','SecurityError')}})
  })
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/home`)
  await page.waitForTimeout(300)
  assert.deepEqual(errors,[],'Unavailable browser storage must not crash rendering')
  await page.getByRole('heading').first().waitFor({timeout:3000})
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/home?demo=complete`)
  await page.getByRole('navigation',{name:'منوی فضای کاری'}).getByRole('button',{name:'آموزش',exact:true}).click()
  await page.waitForURL('**/courses')
  assert.deepEqual(errors,[],'Memory fallback supports writes and subsequent navigation')
  await page.close()
 }finally{await browser.close()}
 console.log(engine.name(),'restricted storage remains usable')
}}finally{await server.close()}
