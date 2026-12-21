import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const browser=await chromium.launch({channel:'msedge'})
try{
 const page=await browser.newPage({viewport:{width:1600,height:1000}})
 await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__auth-lab`)
 await page.getByRole('heading',{name:'آزمایش حالت‌های برنامه',exact:true}).waitFor()
 assert.equal(await page.locator('iframe').count(),2)
 assert.equal(await page.locator('.auth-lab-preview').count(),4,'both devices retain code and reference cards, including explicit missing-reference placeholders')
 for(const device of ['Mobile','Desk']){
  const frame=page.frameLocator(`iframe[title="09 ${device}"]`)
  await frame.getByLabel('ایمیل',{exact:true}).fill('')
  await page.getByRole('button',{name:'بازنشانی و اجرای دوباره',exact:true}).click()
  await frame.getByLabel('ایمیل',{exact:true}).waitFor()
  await page.waitForFunction(({device})=>{const frame=document.querySelector(`iframe[title="09 ${device}"]`);return frame?.contentDocument?.querySelector('[name=email]')?.value==='demo@example.com'},{device})
  assert.equal(await frame.getByLabel('رمز عبور',{exact:true}).inputValue(),'RayaDemo1!')
 }
 await page.getByRole('button',{name:'دسکتاپ',exact:true}).click()
 assert.equal(await page.locator('iframe').count(),1)
 await page.getByRole('button',{name:'فقط مرجع PNG',exact:true}).click()
 assert.equal(await page.locator('iframe').count(),0)
 assert.equal(await page.locator('.auth-lab-preview').count(),1)
 await page.getByRole('button',{name:'کد و مرجع کنار هم',exact:true}).click()
 await page.getByPlaceholder('نام حالت یا شماره، مثلاً A19').fill('A19a')
 await page.getByRole('navigation',{name:'حالت‌های تست'}).getByRole('button').click()
 await page.frameLocator('iframe').getByRole('dialog',{name:'ساخت حساب انجام نشد',exact:true}).waitFor()
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.screenshot({path:'C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/auth-lab-improved.png'})
 console.log('Prepared login, reset, searchable cases and device/reference comparison passed')
}finally{await browser.close();await server.close()}
