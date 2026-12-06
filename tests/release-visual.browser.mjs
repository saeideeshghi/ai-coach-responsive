import {chromium} from 'playwright'
import {preview} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const root=process.env.RAYA_VISUAL_DIR??join(tmpdir(),'raya-release-quality')
const mode=process.env.RAYA_VISUAL_MODE??'baseline'
await mkdir(root+'/'+mode,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'msedge'})
const metrics=[]
try{for(const width of [390,1355,1672]){for(const [name,route] of [['home','/home'],['courses','/courses'],['tracking','/followup'],['account','/account'],['report','/reports/final'],['approval','/actions/compare-roles/review']]){
 const page=await browser.newPage({viewport:{width,height:width===1355?600:941},reducedMotion:'reduce'})
 await page.addInitScript(()=>{
  sessionStorage.setItem('raya-demo-package-order',JSON.stringify({id:'quality',status:'paid',outcome:'paid',readyAt:0}))
  if(location.pathname.endsWith('/review')) sessionStorage.setItem('raya-demo-action:compare-roles:review',JSON.stringify({status:'approved',revised:true}))
 })
 await page.goto(`http://127.0.0.1:${server.httpServer.address().port}`+route)
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})))})
 await page.waitForTimeout(300)
 const file=`${name}-${width}.png`
 await page.screenshot({path:root+'/'+mode+'/'+file,animations:'disabled'})
 metrics.push({name,width,...await page.evaluate(()=>({domReady:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),resources:performance.getEntriesByType('resource').length,resourceBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.decodedBodySize,0)}))})
 await page.close()
}}
await writeFile(root+'/'+mode+'/metrics.json',JSON.stringify(metrics,null,2))
console.log(mode,'18 reference screenshots captured at',root+'/'+mode)
}finally{await browser.close();await server.close()}
