import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`
const browser=await chromium.launch({channel:'msedge'})
try{
 for(const width of [390,1672]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:941},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(origin+'/profile/1?auth-case=P09b')
  await page.getByRole('dialog',{name:'اطلاعات ثبت نشد',exact:true}).waitFor()
  await page.getByRole('button',{name:width===390?'تلاش دوباره':'تلاش مجدد',exact:true}).click()
  await page.waitForURL('**/home/start-session')
  assert.equal(await page.evaluate(()=>window.__RAYA_AUTH_LAB__.calls.filter(c=>c==='submit').length),2)
  const saved=await page.evaluate(()=>window.__RAYA_AUTH_LAB__.draft)
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('raya-profile-v2')),null)
  assert.equal(saved.answers[7],'time-2');assert.equal(saved.answers[1],'tech');assert.equal(saved.reasons.length,2)
  await page.goto(origin+'/profile/1?auth-case=P07');if(width===390){
   assert.equal(await page.getByRole('alert').innerText(),'یک پاسخ هنوز تکمیل نشده است')
   assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'1')
   await page.getByRole('radio',{name:'آموزش',exact:true}).check()
   await page.getByRole('button',{name:'ادامه',exact:true}).click()
  } else await page.getByRole('button',{name:'تکمیل پاسخ‌ها',exact:true}).click();await page.waitForURL('**/profile/2')
  await page.goto(origin+'/profile/1?auth-case=P02');await page.getByRole('alert').waitFor();assert.equal(await page.locator('input[type=checkbox]:checked').count(),2)
  await page.locator('input[type=checkbox]:checked').first().uncheck();assert.equal(await page.getByRole('alert').count(),0)
  await page.goto(origin+'/profile/1?auth-case=P06');await page.getByRole('alert').waitFor();await page.getByRole('radio',{name:'صنعت و تولید',exact:true}).check()
  if(width===390)await page.getByRole('button',{name:'تأیید انتخاب',exact:true}).click()
  await page.getByRole('radio',{name:'صنعت و تولید',exact:true}).waitFor();assert.equal(await page.getByRole('radio',{name:'صنعت و تولید',exact:true}).isChecked(),true)
  await page.goto(origin+'/profile/1?auth-case=P09a');await page.getByRole('button',{name:'در حال ثبت اطلاعات…',exact:true}).waitFor()
  await page.evaluate(()=>{const form=document.querySelector('form');form.requestSubmit();form.requestSubmit()})
  assert.equal(await page.evaluate(()=>window.__RAYA_AUTH_LAB__.calls.filter(c=>c==='submit').length),1)
  await page.evaluate(()=>{history.pushState(null,'','/welcome');dispatchEvent(new PopStateEvent('popstate'))});await page.getByRole('button',{name:'ورود به حساب',exact:true}).waitFor();assert.deepEqual(errors,[])
  await page.goto(origin+'/__auth-lab?section=profile');await page.getByRole('heading',{name:'آزمایش حالت‌های برنامه',exact:true}).waitFor();assert.equal(await page.locator('iframe').count(),2)
  await page.getByPlaceholder('نام حالت یا شماره، مثلاً A19').fill('P09c');await page.getByRole('navigation',{name:'حالت‌های تست'}).getByRole('button').click()
  await page.getByText('مرجع این حالت برای این دستگاه ارائه نشده است.',{exact:true}).waitFor()
  await page.close();console.log('Profile retry, preserved answers, incomplete navigation, limits, picker and cancellation passed',width)
 }
 const corrupt=await browser.newPage();await corrupt.addInitScript(()=>sessionStorage.setItem('raya-profile-v2','{'))
 await corrupt.goto(origin+'/profile/1');await corrupt.getByRole('dialog',{name:'پیش‌نویس قبلی در دسترس نیست',exact:true}).waitFor();await corrupt.close()
 const denied=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await denied.addInitScript(()=>{const write=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='raya-profile-v2')throw new DOMException('Quota','QuotaExceededError');return write.call(this,key,value)}})
 await denied.goto(origin+'/profile/1');await denied.getByRole('radio',{name:'فروشگاه و خرده‌فروشی',exact:true}).check();await denied.getByRole('dialog',{name:'پیش‌نویس ذخیره نشد',exact:true}).waitFor();await denied.getByRole('button',{name:'تکمیل پاسخ',exact:true}).click();assert.equal(await denied.getByRole('radio',{name:'فروشگاه و خرده‌فروشی',exact:true}).isChecked(),true);await denied.close()
 console.log('Real malformed draft and storage failure notices passed')
}finally{await browser.close();await server.close()}
