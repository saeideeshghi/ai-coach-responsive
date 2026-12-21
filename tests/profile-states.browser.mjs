import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`
const cases={'14.1':'normal','14.1a':'picker','14.1b':'search','14.2':'normal','14.3':'normal','14.4':'normal','14.5':'normal','14.6':'normal','14.7':'normal',P01:'برای ادامه، یک گزینه انتخاب کنید.',P02:'حداکثر دو مورد را انتخاب کنید.',P03:'برای ادامه، هدف خود را بنویسید.',P04:'limit',P05:'missing',P06:'برای تأیید، یک حوزه را انتخاب کنید.',P07:'یک پاسخ هنوز تکمیل نشده است',P09a:'pending',P09b:'اطلاعات ثبت نشد',P09c:'normal',P10:'پیش‌نویس ذخیره نشد',G09:'پیش‌نویس قبلی در دسترس نیست'}
const capture=process.env.RAYA_PROFILE_CAPTURE;if(capture)await mkdir(capture,{recursive:true})
try{for(const engine of process.env.RAYA_ENGINE==='chromium'?[chromium]:[chromium,firefox]){
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{for(const width of [390,1672]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:941},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  for(const [id,expected]of Object.entries(cases)){
   if(width===390 && engine===chromium) for(const format of ['png','svg']){
    const ref=await page.request.get(origin+'/__auth-reference?device=Mobile&id='+id+'&format='+format)
    assert.equal(ref.status(),200,id+' '+format)
    await ref.dispose()
   }
   await page.goto(origin+'/profile/1?auth-case='+id);await page.waitForFunction(id=>document.documentElement.dataset.authLabReady===id,id)
   if(expected==='pending'){const button=page.getByRole('button',{name:'در حال ثبت اطلاعات…',exact:true});await button.waitFor();assert.ok(await button.isDisabled())}
   else if(expected==='limit'){assert.equal((await page.getByRole('textbox',{name:'هدف کسب‌وکار'}).inputValue()).length,300)}
   else if(expected==='picker')await page.getByRole(width===390?'dialog':'region',{name:'انتخاب نوع کسب‌وکار',exact:true}).waitFor()
   else if(expected==='search'){
    assert.equal(await page.getByRole('searchbox').inputValue(),'صنعت')
    assert.ok(await page.locator('[aria-labelledby=industry-title]').getByRole('radio',{name:'صنعت و تولید',exact:true}).isChecked())
   }
   else if(expected==='missing'){
    await page.getByRole('dialog',{name:'حوزه‌ای پیدا نشد'}).waitFor({timeout:3000})
    await page.getByRole('dialog',{name:'حوزه‌ای پیدا نشد'}).getByRole('button',{name:'پاک کردن جستجو'}).click()
    await page.waitForFunction(()=>document.querySelector('input[type=search]')?.value==='')
   }
   else if(expected!=='normal')await page.getByText(expected,{exact:true}).last().waitFor({timeout:5000})
   await page.evaluate(()=>document.fonts.ready);assert.deepEqual(errors,[],id);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' no horizontal overflow')
   if(capture&&engine===chromium)await page.screenshot({path:capture+'/'+id+'-'+width+'.png',animations:'disabled'})
   console.log(engine.name(),width,id,'passed')
  }
  await page.close()
 }}finally{await browser.close()}
}}finally{await server.close()}
