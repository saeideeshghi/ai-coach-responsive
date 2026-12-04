import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
const near=(actual,expected,label)=>assert.ok(Math.abs(actual-expected)<1.2,`${label}: ${actual} versus source ${expected}`)
try{
 for(const engine of [chromium,firefox]){
  const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
  try{
   for(const state of ['before','after','active','next','complete']){
    const page=await browser.newPage({viewport:{width:1672,height:941},reducedMotion:'reduce'})
    await page.addInitScript(state=>{
     if(state==='after')sessionStorage.setItem('raya-demo-coach-completed','1')
     if(['active','next','complete'].includes(state))sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'home-reference',status:'paid',outcome:'paid',readyAt:0}))
     if(state==='next')sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'approved',revised:false}))
     if(state==='complete')sessionStorage.setItem('raya-program-scenario','complete')
    },state)
    await page.goto(origin+'/home');await page.evaluate(()=>document.fonts.ready)
    const roadmap=page.getByRole('region',{name:'راهنمای مسیر شما'})
    await roadmap.waitFor()
    const b=await roadmap.boundingBox()
    const active=['active','next'].includes(state)
    const expected=state==='complete'?[41.0234,381.227,1379.83,105.063]:active?[23.0156,381.227,1401.84,91.0545]:[45,379,1359,106]
    for(const [i,key] of ['x','y','width','height'].entries())near(b[key],expected[i],state+' roadmap '+key)
    const anchors=state==='complete'?[1011.47,746.532,485.54,217.653]:active?[1003.6,734.439,469.281,197.117]:[1003.775,743.525,483.275,223.025]
    const markerY=state==='complete'?415.748:active?409.244:415
    const markers=roadmap.locator('li > span')
    for(let i=0;i<4;i++){
     const marker=await markers.nth(i).boundingBox()
     near(marker.x+marker.width/2,anchors[i],state+' milestone '+i+' x')
     near(marker.y+marker.height/2,markerY,state+' milestone '+i+' y')
    }
    if(state==='next'){
     const activity=page.getByRole('heading',{name:'فعالیت‌های اخیر',exact:true}).locator('../..')
     assert.equal(await activity.locator('li').nth(2).locator('[data-status]').getAttribute('data-status'),'complete')
     assert.equal(await activity.locator('li').nth(3).locator('[data-status]').getAttribute('data-status'),'current')
    }
    if(state==='complete'){
     const title=page.getByRole('heading',{name:'برنامهٔ هفت سیستم تکمیل شد',exact:true})
     near(await title.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),30.018,'Completion title uses source hierarchy')
     const banner=await title.locator('..').boundingBox()
     near(banner.x,41.0234,'Completion banner x');near(banner.y,502.301,'Completion banner y');near(banner.height,128.077,'Completion banner height')
     assert.equal(await title.locator('..').locator('p').evaluate(e=>getComputedStyle(e).borderInlineStartWidth),'0px','Current-system separators do not leak into completion copy')
     await page.getByRole('button',{name:'مشاهدهٔ گزارش نهایی',exact:true}).click();await page.waitForURL('**/reports/final')
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1))
    await page.close()
   }
   const growing=await browser.newPage({viewport:{width:1672,height:941},reducedMotion:'reduce'})
   await growing.goto(origin+'/home');await growing.evaluate(()=>document.fonts.ready)
   await growing.getByRole('heading',{level:1}).evaluate(e=>{e.firstChild.textContent='نام خانوادگی طولانی '.repeat(8)})
   const growingCta=await growing.getByRole('button',{name:'شروع جلسهٔ رایگان با کوچ',exact:true}).boundingBox()
   const growingRoadmap=await growing.getByRole('region',{name:'راهنمای مسیر شما'}).boundingBox()
   assert.ok(growingCta.y+growingCta.height<=growingRoadmap.y+1,'Long real-world greeting content grows the hero instead of covering the CTA with the roadmap')
   await growing.close()
   const compact=await browser.newPage({viewport:{width:1440,height:300},reducedMotion:'reduce'})
   await compact.goto(origin+'/home');await compact.evaluate(()=>document.fonts.ready)
   const start=compact.getByRole('button',{name:'شروع جلسهٔ رایگان با کوچ',exact:true})
   const startBounds=await start.boundingBox(),roadmapBounds=await compact.getByRole('region',{name:'راهنمای مسیر شما'}).boundingBox()
   assert.ok(startBounds.y+startBounds.height<=roadmapBounds.y+1,'Compact home keeps the CTA above the roadmap with readable font floors')
   await start.click();await compact.getByRole('dialog',{name:'شروع جلسهٔ اول با کوچ',exact:true}).waitFor();await compact.close()
   console.log(engine.name(),'five home states match native panels/markers and approved activity state; compact start and completion report navigation remain usable')
  }finally{await browser.close()}
 }
}finally{await server.close()}
