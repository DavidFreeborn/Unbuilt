// Observe complete frames throughout loading, including stale requests.
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {local,localPage} from './local.mjs'
import {sites} from '../src/sites.js'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const p=await localPage(browser,1440,900)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto(local)
 await p.waitForTimeout(1400)
 const stats=await p.evaluate(async ids=>{
   let frames=0,plates=0,partial=0,live=0,stop=false
   const seen=new Set(),frame=()=>new Promise(requestAnimationFrame)
   function observe(){
     frames++
     const drawn=el=>el?.getBoundingClientRect().width&&getComputedStyle(el).visibility!=='hidden'
     const c=document.querySelector('.stage canvas')
     if(drawn(c)){
       seen.add(c)
       if(!c.hasAttribute('data-triangles'))partial++
       else live++
     }
     if(drawn(document.querySelector('.stage .poster'))||drawn(document.querySelector('.drawings img')))plates++
     if(!stop)requestAnimationFrame(observe)
   }
   observe()
   const ready=async id=>{
     const old=document.querySelector('.stage')
     const t=performance.now()
     location.hash=id
     while(performance.now()-t<30000){
       await frame()
       if(id==='compare'?document.querySelector('#plot[aria-busy=false] canvas[data-models="22"]'):
          document.querySelector('.stage')!==old&&document.querySelector('.stage canvas[data-triangles]'))return Math.round(performance.now()-t)
     }
     throw Error('Timeout '+id)
   }
   const times={}
   for(const id of ids)times[id]=await ready(id)
   const compare=await ready('compare')
   for(const id of ids.slice(0,9)){
     location.hash=id
     await frame()
   }
   await ready('globe')
   await frame()
   document.querySelector('#person').click()
   await ready('newton')
   await new Promise(resolve=>setTimeout(resolve,350))
   stop=true
   return {frames,live,plates,partial,contexts:seen.size,times,compare,final:document.querySelector('#visit h2').textContent}
 },sites.map(s=>s.id))
 console.log(stats,errors)
 assert.equal(stats.final,sites[0].title)
 assert.equal(stats.partial+stats.plates,0)
 assert.equal(stats.contexts,1)
 assert.ok(stats.live>=22)
 assert.deepEqual(errors,[])
 mkdirSync('qa',{recursive:true})
 writeFileSync('qa/transitions.json',JSON.stringify(stats,null,2))
}finally{await browser.close()}