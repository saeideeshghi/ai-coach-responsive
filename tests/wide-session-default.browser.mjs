import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'msedge'})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 await page.goto(origin+'/home')
 await page.getByRole('button',{name:'جمع‌بندی و پیشنهاد کوچ',exact:true}).click({timeout:3000})
 await page.waitForURL('**/coach/session/demo/summary')
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('raya-demo-coach-completed')),null)
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('raya-demo-package-order')),null)
 await page.getByRole('button',{name:'مشاهدهٔ بسته و تعرفه‌ها',exact:true}).click()
 await page.waitForURL('**/program/package')
 await page.close()
 const mobile=await browser.newPage({viewport:{width:390,height:844}})
 await mobile.goto(origin+'/home')
 await mobile.getByRole('button',{name:'شروع جلسهٔ رایگان با کوچ',exact:true}).waitFor()
 await mobile.close();console.log('Wide demo bypasses only the free session; mobile and payment remain unchanged')
}finally{await browser.close();await server.close()}
