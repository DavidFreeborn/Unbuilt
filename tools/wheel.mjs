// Drive successive wheel bursts through the live WebGL viewer. Track
// render-target changes and document requests independently of the UI.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {local,localPage} from './local.mjs'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const rows=[],errors=[]
try{
 const page=await localPage(browser,1366,820,{reducedMotion:'no-preference'})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 let count=0
 page.on('request',()=>count++)
 await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype
   window.alloc=[]
   for(const key of ['renderbufferStorageMultisample','renderbufferStorage']){
     const original=proto[key]
     proto[key]=function(...args){
       window.alloc.push(args.slice(-2))
       return original.apply(this,args)
     }
   }
 })
 await page.goto(local)
 for(const id of ['newton','tatlin','soviets','fuji','skymile','peak']){
   await page.evaluate(id=>{location.hash=id},id)
   const canvas=page.locator('.stage canvas[data-triangles]')
   await canvas.waitFor()
   await page.locator('[data-pose=street]').click()
   await page.waitForTimeout(350)
   const baseline=count
   const r=await canvas.evaluate(async c=>{
     const b=c.getBoundingClientRect(),x=b.x+b.width*.5,y=b.y+b.height*.5
     const next=()=>new Promise(requestAnimationFrame)
     const fire=d=>c.dispatchEvent(new WheelEvent('wheel',{deltaY:d,bubbles:true,cancelable:true,clientX:x,clientY:y}))
     const distance=()=>Number(c.dataset.pivot)
     const dims=new Set(),d=[],times=[]
     window.alloc=[]
     let changes=0
     const watch=new MutationObserver(events=>{changes+=events.length})
     watch.observe(c,{attributes:true,attributeFilter:['width','height']})
     for(let i=0;i<48;i++){
       if(i<14)fire(-135)
       times.push(await next());d.push(distance())
       dims.add(c.width+'x'+c.height)
     }
     watch.disconnect()
     const allocations=window.alloc
     const stop=d.at(-1)
     for(let i=0;i<6;i++){fire(104);await next()}
     const away=distance()
     fire(-124);await next()
     const reversed=distance()
     document.querySelector('#reset').click()
     await next()
     const reset=distance()
     await new Promise(r=>setTimeout(r,335))
     const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
     return {start:d[0],stop,away,reversed,reset,later:distance(),sizes:[...dims],changes,allocations,
       distinct:new Set(d).size,largestStep:Math.max(...d.slice(1).map((v,i)=>Math.abs(Math.log(v/d[i])))),
       reversals:d.slice(1).filter((v,i)=>v>d[i]+.001).length,frame95:gaps[44],connected:c.isConnected}
   })
   r.requests=count-baseline
   console.log(id,JSON.stringify(r))
   rows.push({id,...r})
   assert.equal(r.sizes.length,1)
   assert.equal(r.changes+r.reversals+r.requests,0)
   assert.ok(r.connected&&r.distinct>12&&r.largestStep<.124&&r.stop<r.start*.47)
   assert.ok(r.away>r.stop&&r.reversed<r.away)
   assert.equal(r.reset,r.later)
 }
 assert.deepEqual(errors,[])
 writeFileSync('qa/wheel.json',JSON.stringify({rows,errors},null,2))
}finally{await browser.close()}