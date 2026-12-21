import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
const project=resolve(import.meta.dirname,'..'),backup=resolve(project,'../Backup/RAYA-App - Copy')
assert.equal(existsSync(resolve(backup,'src/dev/auth-lab')),false,'backup must not receive the auth lab')
assert.equal(existsSync(resolve(backup,'src/features/account/AuthNotice.tsx')),false,'backup must not receive new auth notices')
const browser=await chromium.launch({channel:'msedge'})
try{for(const root of [project,backup]){
 const server=await createServer({root,server:{host:'127.0.0.1',port:0}});await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`
 try{
  const page=await browser.newPage({viewport:{width:1672,height:941},reducedMotion:'reduce'})
  await page.goto(origin+'/account');await page.evaluate(()=>document.fonts.ready)
  const panels=page.locator('section[data-view=account] section')
  const expected=[[81.648,214.328,1316.58,103.081],[753.211,331.699,645.024,226.575],[81.648,331.699,649.106,226.575],[753.211,572.562,645.024,229.637],[81.648,572.562,649.106,229.637]]
  for(let i=0;i<expected.length;i++){const r=await panels.nth(i).boundingBox();for(const [j,key]of ['x','y','width','height'].entries())assert.ok(Math.abs(r[key]-expected[i][j])<2,'account panel '+i+' '+key+' follows SVG')}
  await page.getByRole('button',{name:'ویرایش ایمیل',exact:true}).click();await page.waitForURL('**/account/edit')
  await page.goto(origin+'/coach/session/demo')
  const room=page.getByRole('region',{name:'اتاق کوچ',exact:true});await room.waitFor()
  const scene=room.locator('picture img'),video=room.locator('video');const before=await scene.boundingBox(),source=await scene.evaluate(img=>img.currentSrc)
  assert.ok(source.includes('coach-room-active'))
  await page.getByRole('button',{name:'شروع مکالمه',exact:true}).click()
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&v.currentTime>0})
  assert.deepEqual(await scene.boundingBox(),before)
  assert.equal(await scene.evaluate(img=>img.currentSrc),source)
  await page.getByRole('button',{name:'صفحه چت',exact:true}).click()
  assert.deepEqual(await scene.boundingBox(),before,'chat must not move or crop the desktop scene')
  assert.equal(await video.evaluate(v=>getComputedStyle(v).visibility),'hidden')
  await page.setViewportSize({width:390,height:844})
  assert.equal(await video.evaluate(v=>getComputedStyle(v).visibility),'visible','mobile retains its video')
  await page.close();console.log(root.split(/[/\\]/).at(-1),'account reference and stable coach scene passed')
 }finally{await server.close()}
}}finally{await browser.close()}
