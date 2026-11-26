import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try { for(const engine of [chromium,firefox]) {
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try {for(const width of [768,1672]) {
  const page=await browser.newPage({viewport:{width,height:941},reducedMotion:'reduce'})
  for(const route of ['/home','/program/package','/program/package/contents','/courses','/history','/notes','/account','/coach/session/demo/summary']) {
   await page.goto(origin+route);await page.locator('h1').first().waitFor()
   assert.equal(await page.evaluate(()=>document.scrollingElement.scrollHeight),941)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   if(width===1672 && route==='/program/package') {
    const action=await page.getByRole('button',{name:'ادامه و پرداخت',exact:true}).boundingBox()
    assert.ok(action.y+action.height<941,'package payment action visible at reference height')
   }
   if(width===1672 && route==='/home') {
    assert.ok((await page.locator('h1').boundingBox()).height<85,'reference home title stays on one line')
   }

  }
  await page.goto(origin+'/home');await page.getByRole('navigation',{name:'منوی فضای کاری'}).getByRole('button',{name:'آموزش',exact:true}).click();await page.waitForURL('**/courses')
  await page.goto(origin+'/coach/session/demo');await page.getByRole('heading',{name:'اتاق کوچ در نسخهٔ دسکتاپ در حال آماده‌سازی است'}).waitFor();assert.equal(await page.locator('video').count(),0)
  await page.setViewportSize({width,height:350});await page.goto(origin+'/home')
  await page.evaluate(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'wide-short',status:'incomplete',outcome:'incomplete'})))
  await page.goto(origin+'/orders/wide-short');const dialog=page.getByRole('dialog',{name:'پرداخت کامل نشد'});await dialog.waitFor();const r=await dialog.boundingBox()
  assert.ok(r.y>=0 && r.y+r.height<=351,'workspace dialog stays within remaining height under header')
  await page.close();console.log(engine.name(),width,'workspace verified')
 }
 const rotation=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await rotation.goto(origin+'/coach/session/demo')
 await rotation.getByRole('button',{name:'صفحه چت',exact:true}).click()
 const draft=rotation.getByRole('textbox',{name:'متن پیام'})
 await draft.fill('پیش‌نویس جلسه حفظ شود')
 await rotation.setViewportSize({width:844,height:390})
 await rotation.getByRole('heading',{name:'اتاق کوچ در نسخهٔ دسکتاپ در حال آماده‌سازی است'}).waitFor()
 await rotation.setViewportSize({width:390,height:844})
 assert.equal(await draft.inputValue(),'پیش‌نویس جلسه حفظ شود')
 await rotation.setViewportSize({width:1440,height:900})
 await rotation.goto(origin+'/coach/session/demo/summary')
 await rotation.getByRole('button',{name:'بازگشت به خانه',exact:true}).click()
 await rotation.waitForURL('**/home')
 await rotation.close()
 }finally{await browser.close()}
}}finally{await server.close()}
