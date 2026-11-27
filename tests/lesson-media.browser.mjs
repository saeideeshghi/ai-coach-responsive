import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
const engines = process.argv.includes('--webkit') ? [chromium, firefox, webkit] : [chromium, firefox]
try {for(const engine of engines) {
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try {const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await page.goto(origin+'/courses')
 await page.evaluate(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'clean-lesson',status:'paid',outcome:'paid',readyAt:Date.now()-1})))
 await page.reload();await page.getByRole('button',{name:'شروع دوره',exact:true}).click()
 const video=page.locator('video');await video.evaluate(v=>v.play());await page.waitForFunction(()=>document.querySelector('video').currentTime>0.1)
 const { width, height, duration, src } = await video.evaluate(v => ({ width: v.videoWidth, height: v.videoHeight, duration: v.duration, src: v.currentSrc }))
 assert.match(src, /\/lesson-demo-[^/]+\.mp4$/)
 assert.equal(duration, 5)
 // Playwright WebKit can report rendered video dimensions, so verify its aspect ratio.
 if (engine === webkit) assert.ok(Math.abs(width / height - 16 / 9) < 0.02)
 else assert.deepEqual([width, height], [1280, 720])
 await page.waitForFunction(() => document.querySelector('video track')?.readyState === 2, null, { polling: 50 })
 for (const text of ['اول مهارت هر فرد را بشناس.', 'بعد، نقش مناسب را به او بسپار.']) {
  await page.waitForFunction(text=>Array.from(document.querySelector('video').textTracks[0]?.activeCues??[]).some(c=>c.text===text),text,{ polling: 50, timeout: 10000 })
 }
 await video.evaluate(v => v.pause())
 assert.equal(await video.evaluate(v=>v.textTracks[0].mode),'showing')
 await page.getByRole('button',{name:'تمام‌صفحه',exact:true}).click()
 await page.waitForFunction(()=>document.fullscreenElement?.getBoundingClientRect().width>0)
 const fullscreenVideo=await video.boundingBox()
 assert.ok(Math.abs(fullscreenVideo.width/fullscreenVideo.height-16/9)<0.05,'portrait fullscreen captions stay attached to the native-ratio media surface')
 assert.equal(await video.evaluate(v=>v.textTracks[0].mode),'showing')
 await page.evaluate(()=>document.exitFullscreen())
 console.log(engine.name(),'clean lesson source, timed Persian captions and fullscreen passed')
 } finally {await browser.close()}
}} finally {await server.close()}
