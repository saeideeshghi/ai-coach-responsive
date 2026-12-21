import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen()
const origin=`http://127.0.0.1:${server.httpServer.address().port}`
const browser=await chromium.launch({channel:'msedge'})
try{
 for(const width of [390,1672]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:941}})
  for(const id of ['A18a','A18b','A18c','A18d']){
   await page.goto(origin+'/signin?auth-case='+id)
   const pending=page.locator('button[type=submit]:disabled');await pending.waitFor()
   const dots=pending.locator('i');assert.equal(await dots.count(),3)
   assert.equal(await dots.evaluateAll(nodes=>nodes.filter(node=>getComputedStyle(node).animationName!=='none').length),3)
   const first=await pending.boundingBox();await page.waitForTimeout(150);assert.deepEqual(await pending.boundingBox(),first,'dots must not move or resize the button')
   await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await dots.evaluateAll(nodes=>nodes.every(node=>getComputedStyle(node).animationName==='none')),true);await page.emulateMedia({reducedMotion:'no-preference'})
  }
  if(width===1672)for(const [id,x,y,w,h] of [['A12',42,814,585,92],['A20',877.6,510.945,658.1,105],['A21',879,774.348,656,92]]){
   await page.goto(origin+'/signin?auth-case='+id)
   const toast=page.locator('aside[data-auth-toast]');await toast.waitFor();const bounds=await toast.boundingBox()
   for(const [key,value]of Object.entries({x,y,width:w,height:h}))assert.ok(Math.abs(bounds[key]-value)<2,id+' '+key+' matches desktop SVG')
   if(id==='A20')assert.equal(await page.locator('button[type=submit]').isVisible(),false)
  }
  await page.close();console.log('Pending dots, reduced motion and reference notice geometry passed',width)
 }
}finally{await browser.close();await server.close()}
