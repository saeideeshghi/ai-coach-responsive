import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
const cases={
 '09':['h','ورود به حساب'],'10':['h','بازیابی رمز عبور'],'11':['d','لینک بازیابی ارسال شد.'],'12':['h','ایجاد رمز عبور جدید'],'13':['d','رمز عبور شما با موفقیت تغییر کرد.'],
 A01:['f','firstName'],A02:['f','lastName'],A03a:['f','email'],A03b:['f','email'],A03c:['f','email'],A04:['f','password'],A05:['f','confirmation'],A06:['f','terms'],A07:['f','email'],A09:['f','password'],A10:['d','ایمیل یا رمز عبور درست نیست'],A12:['t','درخواست ارسال مجدد ثبت شد'],A14:['f','password'],A15:['f','confirmation'],
 A18a:['p','در حال ساخت حساب…'],A18b:['p','در حال ورود…'],A18c:['p','در حال ارسال…'],A18d:['p','در حال تغییر رمز…'],
 A19a:['d','ساخت حساب انجام نشد'],A19b:['d','ورود انجام نشد'],A19c:['d','درخواست بازیابی انجام نشد'],A19d:['d','تغییر رمز انجام نشد'],
 A20:['t','تعداد درخواست‌ها بیش از حد مجاز است'],A21:['t','ورود لغو شد'],A22:['d','ورود با حساب دیگر انجام نشد'],A23a:['d','ایمیل‌تان را تأیید کنید'],A23b:['d','لینک تأیید معتبر نیست'],A23c:['d','ایمیل تأیید شد'],G06:['h','این صفحه پیدا نشد'],
}
const engines=process.env.RAYA_ENGINE==='chromium'?[chromium]:[chromium,firefox]
const ids=process.env.RAYA_AUTH_CASES?process.env.RAYA_AUTH_CASES.split(','):Object.keys(cases)
const screenshots=process.env.RAYA_AUTH_CAPTURE
const viewports=process.env.RAYA_AUTH_COMPACT?[[320,693],[1280,720]]:[[390,844],[1672,941]]
if(screenshots)await mkdir(screenshots,{recursive:true})
try{for(const engine of engines){const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try{for(const [width,height]of viewports){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const id of ids){
   await page.goto(origin+'/signin?auth-case='+id)
   await page.waitForFunction(id=>document.documentElement.dataset.authLabReady===id,id)
   const [kind,value]=cases[id]
   if(kind==='f')await page.locator(`input[name="${value}"][aria-invalid="true"]`).waitFor({timeout:5000})
   if(kind==='h')await page.getByRole('heading',{name:value,exact:false}).first().waitFor({timeout:5000})
   if(kind==='d')await page.getByRole('dialog',{name:value,exact:true}).waitFor({timeout:5000})
   if(kind==='t')await page.getByText(value,{exact:true}).waitFor({timeout:5000})
   if(kind==='p'){const button=page.getByRole('button',{name:value,exact:true});await button.waitFor({timeout:5000});assert.ok(await button.isDisabled())}
   await page.evaluate(()=>document.fonts.ready)
   assert.deepEqual(errors,[],id)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' no horizontal overflow')
   if(screenshots&&engine===chromium)await page.screenshot({path:screenshots+`/${id}-${width}.png`,animations:'disabled'})
   if(['d','t','p'].includes(kind)){
    const calls=await page.evaluate(()=>window.__RAYA_AUTH_LAB__.calls)
    assert.ok(calls.length>0,id+' uses real service boundary')
   }
   console.log(engine.name(),width,id,'passed')
  }
  await page.close()
 }}finally{await browser.close()}
}}finally{await server.close()}
