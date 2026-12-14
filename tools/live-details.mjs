// Verify that the matched gallery can open its studies in the actual
// portable viewer. Use only embedded files and local relative paths.
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const gallery=pathToFileURL(resolve('verification/changes.html')).href
const views=JSON.parse(readFileSync('tools/detail-views.json'))
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const p=await browser.newPage({offline:true,viewport:{width:1240,height:952}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-450))})
 await p.goto(gallery)
 const links=await p.locator('a.open').evaluateAll(list=>list.map(x=>x.href))
 const all=Object.entries(views).flatMap(([id,views])=>views.map(([name])=>new URL('../Unbuilt.html?detail='+id+'-'+name+'#'+id,gallery).href))
 assert.deepEqual(links.sort(),all.sort())
 for(const [id,study] of [["air","Bridge"],["ouaga","Summit"],["governor","Threshold"],["governor","Roof"],["newton","Approach"],["globe","Steps"],["capitol","Landing"],["benard","Threshold"],["soviets","Cap"],["peak","Landing"],["peak","Bridge"],["peak","Drive"],["melnikov","Stairs"],["melnikov","Spiral"],['tatlin','Evening'],['newton','Tips'],['hassan','Chutes'],['soviets','Statue'],['soviets','Sleeve'],['soviets','Eyes'],['crescent','Chasing'],['soviets','Terraces'],['benard','Nopal'],['hassan','Band'],['bhoj','Shaft'],['attraction','Casements'],['melnikov','Ramp'],['capitol','Coping'],['hassan','Side'],['globe','Lookout'],['attraction','Balcony'],['attraction','Entrance'],['crescent','Socket'],['volkshalle','Portico']]){
   await p.goto(gallery+'#'+id+'-'+study)
   await p.locator('#'+id+'-'+study+' a.open').click()
   const c=p.locator('.stage canvas[data-triangles][data-detail="'+study+'"]')
   await c.waitFor({state:'visible'})
   const [,eye,target,hour=9]=views[id].find(v=>v[0]===study)
   assert.equal(Number(await p.locator('#light').inputValue()),hour)
   const distance=Math.hypot(...eye.map((a,i)=>a-target[i]))
   const pivot=Number(await c.getAttribute('data-pivot'))
   assert.ok(Math.abs(pivot-distance)<.01,study+' target '+pivot+' expected '+distance)
   await p.locator('#reset').click()
   await p.waitForFunction(d=>Number(document.querySelector('.stage canvas').dataset.pivot)>d*2,distance)
   console.log(id,study,pivot,hour)
 }
 assert.deepEqual(errors,[])
 console.log(all.length,'links and 34 interactive resets verified')
}finally{await browser.close()}
