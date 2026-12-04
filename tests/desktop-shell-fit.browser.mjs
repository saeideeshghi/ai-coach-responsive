import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({build:{outDir:process.env.RAYA_TEST_DIST||'dist'},preview:{host:'127.0.0.1',port:0}}),origin=`http://127.0.0.1:${server.httpServer.address().port}`
try {for(const engine of [chromium,firefox]) {
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try {for(const [width,height] of [[1902,859],[1907,859],[1672,941],[1280,595]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  for(const step of [5,6]) {
   await page.goto(origin+'/profile/'+step)
   if(step===5){await page.getByRole('checkbox').nth(4).check();await page.getByRole('checkbox').nth(6).check()}
   else await page.getByRole('textbox').fill('هدف من بهبود فروش و مدیریت تیم است.'.repeat(8).slice(0,290))
   await page.evaluate(()=>document.fonts.ready)
   assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-raya-scroll]')].every(e=>e.scrollHeight<=e.clientHeight+2)),`${width}x${height} step ${step} fits after editing`)
   await page.getByRole('button',{name:'ادامه',exact:true}).click();await page.waitForURL('**/profile/'+(step+1))
  }
  const rails=[]
  for(const route of ['/home','/courses','/program/package','/followup','/history','/account']) {
   await page.goto(origin+route);const rail=page.locator('[data-workspace]>aside');await rail.waitFor()
   rails.push(await rail.evaluate(e=>{const b=e.getBoundingClientRect(),n=e.querySelector('nav').getBoundingClientRect();return [b.x,b.width,n.y,...[...e.querySelectorAll('nav button')].map(e=>e.getBoundingClientRect().height)]}))
  }
  for(const rail of rails.slice(1))rail.forEach((v,i)=>assert.ok(Math.abs(v-rails[0][i])<.6,'Menu geometry stays stable across destinations'))
  await page.goto(origin+'/history')
  const calendar=page.getByRole('button',{name:'تقویم جلسات',exact:true}),header=page.locator('[data-workspace]>header')
  const cb=await calendar.boundingBox(),hb=await header.boundingBox();assert.ok(cb.y>=hb.y+hb.height,'Calendar is below the account header')
  await calendar.click();await page.waitForURL('**/sessions/calendar')
  await page.close()
 }
 console.log(engine.name(),'selected reasons, typed goal, stable rail geometry and accessible history calendar passed')
 }finally{await browser.close()}
}}finally{await server.close()}
