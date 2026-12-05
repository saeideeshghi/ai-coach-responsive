import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {preview} from 'vite'
const s=await preview({preview:{host:'127.0.0.1',port:0}}),origin=`http://127.0.0.1:${s.httpServer.address().port}`
try{for(const engine of [chromium,firefox]){const b=await engine.launch(engine===chromium?{channel:'msedge'}:{})
try{for(const [width,height] of [[1672,941],[1348,600]]){const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
for(const step of [1,2,3,4,5,7]){await p.goto(origin+'/profile/'+step);const label=p.locator('label:has(input[type=radio]),label:has(input[type=checkbox])').first();const before=await label.evaluate(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,b:getComputedStyle(e).borderTopWidth}));await label.locator('input').check();const after=await label.evaluate(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,b:getComputedStyle(e).borderTopWidth}));assert.deepEqual(after,before,'Selection changes color without changing border thickness or layout')}
await p.goto(origin+'/profile/1?industry=picker');const panel=p.getByRole('region',{name:'انتخاب نوع کسب‌وکار',exact:true});await panel.waitFor();const search=p.getByRole('searchbox');await search.fill('صنعت');await p.getByRole('radio',{name:'صنعت و تولید',exact:true}).check();await p.waitForURL('**/profile/1');assert.ok(await p.getByRole('radio',{name:'صنعت و تولید',exact:true}).isChecked());await p.close()}
console.log(engine.name(),'all selectable profiling steps retain geometry; catalogue search and selection passed')
}finally{await b.close()}}}finally{await s.close()}
