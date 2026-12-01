import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
try {for(const engine of [chromium,firefox]) {
 const browser=await engine.launch(engine===chromium?{channel:'msedge'}:{})
 try {const page=await browser.newPage({viewport:{width:1672,height:941},reducedMotion:'reduce'})
 for(const route of ['/account-created','/password/sent','/password/changed']) {
  await page.goto(origin+route)
  const dialog=page.getByRole('dialog');await dialog.waitFor()
  const bounds=await dialog.boundingBox()
  const referenceWidth=route==='/password/sent'?618.488:698.095
  assert.ok(Math.abs(bounds.width-referenceWidth)<2,route+' latest reference confirmation width')
  assert.ok(bounds.y>=0 && bounds.y+bounds.height<=941,route+' visible confirmation')
 }
 await page.close();console.log(engine.name(),'desktop access confirmations match reference width and stay visible')
 }finally{await browser.close()}
}}finally{await server.close()}
