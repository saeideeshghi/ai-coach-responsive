import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {resolve} from 'node:path'
const project=resolve(import.meta.dirname,'..')
const roots=[project,resolve(project,'../Backup/RAYA-App - Copy')]
const browser=await chromium.launch({channel:'msedge'})
try{for(const root of roots){
 const server=await createServer({root,server:{host:'127.0.0.1',port:0}});await server.listen()
 const origin=`http://127.0.0.1:${server.httpServer.address().port}`
 try{for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:720},reducedMotion:'reduce'})
  await page.goto(origin+'/profile/1')
  const retail=page.getByRole('radio',{name:'فروشگاه و خرده‌فروشی',exact:true})
  assert.equal(await retail.locator('..').locator('svg').getAttribute('fill'),'none')
  await page.getByRole('button',{name:'مشاهده همه حوزه‌ها',exact:true}).click()
  await page.getByRole('searchbox').fill('تالار پذیرایی اختصاصی')
  const custom=page.getByRole('radio',{name:'تالار پذیرایی اختصاصی',exact:true})
  await custom.check()
  if(width===390)await page.getByRole('button',{name:'تأیید انتخاب',exact:true}).click()
  await page.getByRole('radio',{name:'تالار پذیرایی اختصاصی',exact:true}).waitFor()
  assert.equal(await page.getByRole('radio',{name:'تالار پذیرایی اختصاصی',exact:true}).isChecked(),true)
  await page.reload()
  assert.equal(await page.getByRole('radio',{name:'تالار پذیرایی اختصاصی',exact:true}).isChecked(),true,'custom industry survives reload')
  assert.equal(await page.getByText('حوزه‌ای پیدا نشد.',{exact:true}).count(),0)
  await page.getByRole('button',{name:'ادامه',exact:true}).click();await page.waitForURL('**/profile/2')
  if(width===1280){
   await page.goto(origin+'/account')
   const logout=page.getByRole('button',{name:'خروج از حساب',exact:true});await logout.waitFor()
   const bounds=await logout.boundingBox();assert.ok(720-bounds.y-bounds.height>=22,'logout bottom clearance')
   const profile=page.getByRole('button',{name:'پروفایل',exact:true});const navBounds=await profile.boundingBox();assert.ok(720-navBounds.y-navBounds.height>=20,'profile bottom clearance')
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow')
  await page.close();console.log(root.split('/').at(-1),width,'custom industry, outline icons and bottom clearance passed')
 }}finally{await server.close()}
}}finally{await browser.close()}
