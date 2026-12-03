import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try {for(const engine of [chromium,firefox]) {
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try {const page=await browser.newPage({viewport:{width:1672,height:941},reducedMotion:'reduce'})
 await page.goto(origin+'/coach/session/demo/summary/correction')
 const field=page.getByRole('textbox',{name:'توضیح شما'})
 await field.fill('اصلاحیهٔ آزمایشی برای بررسی نمای دسکتاپ')
 const dialog=page.getByRole('dialog',{name:'ثبت نکته دربارهٔ جمع‌بندی'})
 // Desktop frame 28 specifies a 1060.85px correction panel at 1672px.
 const bounds=await dialog.boundingBox();assert.ok(Math.abs(bounds.width-1060.85)<2)
 assert.ok(bounds.y>=0 && bounds.y+bounds.height<=942)
 await page.getByRole('button',{name:'ثبت یادداشت',exact:true}).click()
 await page.waitForURL('**/saved')
 const saved=page.getByRole('dialog',{name:'یادداشت شما ثبت شد'})
 assert.ok(Math.abs((await saved.boundingBox()).width-849.145)<2)
 await page.setViewportSize({width:1440,height:300})
 await page.waitForFunction(() => Number.parseFloat(getComputedStyle(document.querySelector('[data-variant]')).getPropertyValue('--raya-surface-height')) <= 300)
 const short=await saved.boundingBox();assert.ok(short.y>=0 && short.y+short.height<=301,'saved confirmation stays inside a short desktop window')
 await saved.getByRole('button',{name:'بستن پنجره',exact:true}).scrollIntoViewIfNeeded()
 await saved.getByRole('button',{name:'بستن پنجره',exact:true}).click()
 await page.setViewportSize({width:1672,height:941})
 await page.waitForURL('**/summary')
 await page.getByRole('button',{name:'ثبت اصلاحیه',exact:true}).click()
 assert.equal(await field.inputValue(),'اصلاحیهٔ آزمایشی برای بررسی نمای دسکتاپ')
 console.log(engine.name(),'desktop correction sizing, save, dismissal and persisted note passed')
 }finally{await browser.close()}
}}finally{await server.close()}
