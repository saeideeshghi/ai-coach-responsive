import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
for (const engine of [chromium, firefox]) {
const browser=await engine.launch(engine === chromium ? {channel:'msedge'} : {})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try {
 for(const width of [390,768,1024,1672]) {
  const page=await browser.newPage({viewport:{width,height:941},reducedMotion:'reduce'})
  for(const path of ['/signup','/signin','/welcome','/onboarding','/profile/1']) {
   await page.goto(origin+path);await page.locator('h1').waitFor()
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  await page.goto(origin+'/signup');const name=page.getByRole('textbox',{name:'نام',exact:true})
  await name.fill('سامان');await page.setViewportSize({width:width===390?1024:390,height:941});assert.equal(await name.inputValue(),'سامان')
  await page.setViewportSize({width,height:941});await page.goto(origin+'/profile/1?industry=picker&q=')
  const search=page.getByRole('searchbox');await search.waitFor()
  assert.equal(await page.getByRole('dialog').count(),width<600?1:0)
  await search.fill('صنعت');await page.getByRole('radio',{name:'صنعت و تولید',exact:true}).check()
  if(width<600) await page.getByRole('button',{name:'تأیید انتخاب',exact:true}).click()
  await search.waitFor({state:'hidden'})
  assert.ok(await page.getByRole('radio',{name:'صنعت و تولید',exact:true}).isChecked())
  await page.getByRole('button',{name:'ادامه',exact:true}).click();await page.waitForURL('**/profile/2')
  console.log('wide/shared profile and account verified',width);await page.close()
 }
} finally {await browser.close();}
}
await server.close()
