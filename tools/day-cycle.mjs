// Read real pixels from the final WebGL frame on each model, including the
// entire range of the time-of-day control. No network or external services.
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {local,localPage} from './local.mjs'
import {sites} from '../src/sites.js'
import {gunzipSync} from 'node:zlib'
import sharp from 'sharp'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[],stats={},samples=[]
mkdirSync('verification',{recursive:true})
try{
 const p=await localPage(browser,991,764,{reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-650))})
 await p.goto(local+'?review')
 await p.addStyleTag({content:'.stage>:not(canvas){visibility:hidden!important}.stage{height:414px!important}'})
 const names=process.argv.length>2?process.argv.slice(2):sites.map(s=>s.id)
 for(const id of names){
   const raw=gunzipSync(readFileSync('dist/models/'+id+'.bin'))
   const meta=JSON.parse(raw.subarray(0,raw.indexOf(10)))
   const hasGlass=meta.parts.some(t=>['glass','curtain'].includes(t.kind))
   assert.equal(!!meta.trace,hasGlass)
   const summary=await p.evaluate(async id=>{
     const stage=document.querySelector('.stage'),frame=()=>new Promise(requestAnimationFrame)
     location.hash=id
     const start=performance.now()
     while(stage===document.querySelector('.stage')||!document.querySelector('.stage canvas[data-triangles]')||document.querySelector('#light').disabled){
       if(performance.now()-start>25000)throw Error('timeout on '+id)
       await frame()
     }
     const c=document.querySelector('.stage canvas'),light=document.querySelector('#light')
     const gl=c.getContext('webgl2')
     await frame()
     const repeat=(id==='tatlin'||id==='skymile')
     const pixels=async(h,delta=0)=>{
       light.value=h
       light.dispatchEvent(new Event('input'))
       if(repeat){
         const detail=id==='tatlin'?{eye:[46+delta*22,169-delta*5,74-delta*12],target:[45,164.5,37.12]}:
              {eye:[2.9+delta*12,168+delta*5,98-delta*8],target:[0,168,77]}
         c.dispatchEvent(new CustomEvent('pose',{detail}))
       }
       await frame()
       const image=new Uint8Array(c.width*c.height*4)
       gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,image)
       if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error '+id)
       return image
     }
     const delta=(a,b)=>{
       let dif=0
       for(let j=0;j<a.length;j+=28)dif+=Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])
       return +(dif/(3*Math.ceil(a.length/28))).toFixed(5)
     }
     const night=await pixels(19),noon=await pixels(12)
     const levels=[],movement=[]
     let prev
     for(let k=0;k<=56;k++){
       const image=await pixels(5+k/4)
       let sum=0
       for(let j=0;j<image.length;j+=28)sum+=image[j]+image[j+1]+image[j+2]
       const avg=sum/(3*Math.ceil(image.length/28))
       if(avg<1||avg>254)throw Error('Empty frame '+id+' '+k)
       levels.push(+avg.toFixed(2))
     }
     if(repeat)for(let k=0;k<=30;k++){
        const active=await pixels(19,k/30)
        if(prev)movement.push(delta(prev,active))
        prev=active
     }
     return {levels,nightVsMidday:delta(night,noon),nightAfterReturn:delta(night,await pixels(19)),movement}
   },id)
   console.log(id,summary.nightVsMidday,summary.nightAfterReturn,Math.max(0,...summary.movement))
   assert.ok(summary.nightVsMidday>1,id+' should respond to light')
   assert.ok(summary.nightAfterReturn<.12,id+' should restore the night view')
   stats[id]={faces:meta.trace?.n||0,surfaceFraction:meta.trace?.coverage||null,...summary}
   if(id==='tatlin')for(const hour of [5,9,12,17,17.75,19])for(const t of [0,.5,1]){
     await p.locator('.stage canvas').evaluate(async(c,{t,hour})=>{
       const l=document.querySelector('#light')
       l.value=hour;l.dispatchEvent(new Event('input'))
       c.dispatchEvent(new CustomEvent('pose',{detail:{eye:[46+t*22,169-t*5,74-t*12],target:[45,164.5,37.12]}}))
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     },{t,hour})
     const input=await sharp(await p.locator('.stage canvas').screenshot()).resize(482,238,{fit:'cover'}).png().toBuffer()
     samples.push({input,top:Math.floor(samples.length/3)*241,left:(samples.length%3)*485})
   }
 }
 assert.deepEqual(errors,[])
 if(samples.length)await sharp({create:{width:1452,height:1443,channels:3,background:'#fff'}}).composite(samples).webp({quality:94}).toFile('verification/tatlin.webp')
 writeFileSync('verification/day-cycle.json',JSON.stringify({browser:browser.version(),metric:'Mean RGB code value sampled every seventh pixel. Return errors and motion use the absolute difference. All 57 quarter hours from 05:00 through 19:00. The two sweeps use 31 camera positions at 19:00.',stats,errors},null,2))
}finally{await browser.close()}
