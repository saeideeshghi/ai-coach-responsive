import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const s=await preview({preview:{host:'127.0.0.1',port:0}}),origin=`http://127.0.0.1:${s.httpServer.address().port}`
try{for(const engine of [chromium,firefox]){const b=await engine.launch(engine===chromium?{channel:'msedge'}:{})
try{for(const [width,height] of [[1672,941],[1905,858],[1280,595]]){const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'}),sizes=[]
for(const route of ['/home','/courses','/program/package','/followup','/history','/account']){await p.goto(origin+route);const header=p.locator('[data-workspace]>header');await header.waitFor();await p.evaluate(()=>document.fonts.ready);sizes.push(await header.locator('button').first().evaluate(e=>{const i=e.querySelector('img').getBoundingClientRect(),s=getComputedStyle(e);return[i.width,i.height,parseFloat(s.fontSize),s.fontWeight]}))}
for(const value of sizes.slice(1)){for(let i=0;i<3;i++)assert.ok(Math.abs(value[i]-sizes[0][i])<.05,'Shared profile dimensions agree within subpixel rounding');assert.equal(value[3],sizes[0][3])}
for(const card of await p.locator('[data-view=account] [class*=content] section:has(h2)').all()){const h=await card.locator('h2').boundingBox(),next=await card.locator('h2 + *').boundingBox();assert.ok(next.y-h.y-h.height>=7*(width/1672)-.5,'Account headings have breathing room before rows')}
const edit=p.getByRole('button',{name:'ویرایش اطلاعات حساب',exact:true});await edit.click();await p.waitForURL('**/account/edit');await p.getByRole('button',{name:'بازگشت',exact:true}).click();await p.waitForURL('**/account');
await p.close()}
console.log(engine.name(),'shared profile proportions, account heading gaps and edit/back navigation passed')
}finally{await b.close()}}}finally{await s.close()}
