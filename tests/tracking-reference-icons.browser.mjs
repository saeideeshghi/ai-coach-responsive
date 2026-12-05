import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try {
 for(const engine of [chromium,firefox]) {
  const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
  try {
   for(const [width,height] of [[1672,941],[1355,600]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
    await page.addInitScript(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'tracking-icons',status:'paid',outcome:'paid',readyAt:0})))
    await page.goto(origin+'/followup')
    const title=page.getByRole('heading',{name:'اقدام‌های این زیرسیستم',exact:true})
    await title.waitFor()
    const marker=await title.evaluate(el=>{const s=getComputedStyle(el,'::before');return {width:parseFloat(s.width),color:s.backgroundColor}})
    assert.ok(marker.width>0)
    const alignment=await title.evaluate(el=>{
      const heading=el.getBoundingClientRect()
      const column=parseFloat(getComputedStyle(el).gridTemplateColumns.split(' ')[0])
      const number=document.querySelector('[class*=actionList] [class*=rowIndex]').getBoundingClientRect()
      return {dot:heading.right-column/2,index:number.x+number.width/2}
    })
    assert.ok(Math.abs(alignment.dot-alignment.index)<.2,'Header dot and row numbers share one column')
    assert.equal(marker.color,'rgb(255, 121, 9)')
    const chat=page.locator('[data-tracking] [class*=cardActions]').getByRole('button',{name:'گفت‌وگو با کوچ',exact:true})
    assert.equal(await chat.locator('svg use').count(),0,'The CTA uses a chevron instead of a chat symbol')
    assert.equal(await chat.locator('svg path').getAttribute('d'),'M8 3.75 3.75 8 8 12.25')
    const box=await chat.boundingBox(),arrow=await chat.locator('svg').boundingBox()
    assert.ok(arrow.x<box.x+20,'Chevron stays near the left edge')
    assert.equal(await page.locator('[class*=actionList] ol use').count(),6,'Row chat symbols are preserved')
    await chat.click()
    await page.waitForURL('**/chat')
    await page.close()
   }
   console.log(engine.name(),'tracking header marker, left CTA chevron, row chat icons and chat navigation passed')
  } finally {await browser.close()}
 }
} finally {await server.close()}
