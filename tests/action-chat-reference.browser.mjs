import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
try {
 for(const engine of [chromium,firefox]) {
  const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
  try {for(const [width,height] of [[1672,941],[1355,600],[390,844]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
   await page.addInitScript(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'chat-reference',status:'paid',outcome:'paid',readyAt:0})))
   await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/actions/compare-roles/chat`)
   await page.getByRole('heading',{name:'گفت‌وگو با کوچ',exact:true}).waitFor()
   await page.getByRole('button',{name:'درخواست فایل نمونه',exact:true}).click()
   await page.getByRole('link',{name:/الگوی مقایسه نقش/}).waitFor()
   const link=page.getByRole('link',{name:/الگوی مقایسه نقش/})
   assert.ok(await link.getAttribute('download'))
   const input=page.getByRole('textbox',{name:'پیام',exact:true})
   await input.fill('مسئول تصمیم را چطور مشخص کنم؟')
   await page.getByRole('button',{name:'ارسال پیام',exact:true}).click()
   await page.getByText('مسئول تصمیم را چطور مشخص کنم؟',{exact:true}).waitFor()
   assert.equal(await input.inputValue(),'')
   const fit=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}))
   assert.ok(fit.w<=fit.vw+1 && fit.h<=fit.vh+1,JSON.stringify(fit))
   if(engine===chromium && width===1672) await page.screenshot({path:'C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/action-chat-frame52.png'})
   await page.close()
  }} finally {await browser.close()}
  console.log(engine.name(),'chat send, attachment, responsive fit passed')
 }
} finally {await server.close()}
