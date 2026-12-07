import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
import {readFile} from 'node:fs/promises'
const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'))
const base='/ai-coach-responsive/'
const server=process.env.RAYA_PAGES_ORIGIN?undefined:await preview({base,build:{outDir:process.env.RAYA_RELEASE_DIR??'dist'},preview:{host:'127.0.0.1',port:0}})
const origin=process.env.RAYA_PAGES_ORIGIN??`http://127.0.0.1:${server.httpServer.address().port}`
const routes=['welcome','signup','home','courses','courses/business-management/lessons/performance-standards','history','program/systems/leadership','account','followup/systems','orders/release/receipt','coach/session/demo']
try{
 if(process.env.RAYA_EXPECTED_SHA){
  const release=await(await fetch(origin+base+'release.json?verify='+Date.now())).json()
  assert.equal(release.sourceCommit,process.env.RAYA_EXPECTED_SHA)
  assert.equal(release.version,version)
 }
 for(const engine of [chromium,firefox]){
  const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
  try{for(const width of [390,1672]){
   const page=await browser.newPage({viewport:{width,height:941},reducedMotion:'reduce'}),errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   page.on('response',response=>{if(response.status()>=400&&response.request().resourceType()!=='document')errors.push(`${response.status()} ${response.url()}`)})
   await page.addInitScript(()=>sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'release',status:'paid',outcome:'paid',readyAt:0})))
   for(const route of routes){
    await page.goto(origin+base+route,{waitUntil:'domcontentloaded',timeout:45000})
    await page.locator('[data-variant] > *').first().waitFor()
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))})
    assert.ok((await page.locator('#root').innerText()).length>20,route)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route)
    assert.deepEqual(errors,[],route)
    assert.ok(await page.locator('meta[http-equiv="Content-Security-Policy"]').count(),route+' production CSP')
   }
   await page.close()
   console.log(engine.name(),width,'11 Pages deep links, assets and CSP passed',origin)
  }}finally{await browser.close()}
 }
}finally{await server?.close()}
