// Subpixel tracking shots. Count fast reversals in a single channel at
// a fixed pixel, excluding monotone transitions across an ordinary edge.
import {chromium} from 'playwright-core'
import {local,localPage} from './local.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const old=process.env.FIFTH_EDITION
const shots=JSON.parse(readFileSync('tools/detail-views.json'))
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const data={},errors=[]
try{
 for(const [edition,path] of Object.entries({fifth:old&&join(old,'dist'),sixth:'dist'})){
   if(!path)continue
   const p=await localPage(browser,1240,952,{reducedMotion:'reduce'},path)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-380))})
   await p.goto(local+'?review')
   await p.addStyleTag({content:'.stage>:not(canvas){visibility:hidden!important}.stage{height:642px!important}'})
   const rows=data[edition]={}
   for(const [id,keys] of Object.entries({soviets:['Terraces','Sleeve'],hassan:['Inlay','Chutes','Band','Spouts'],attraction:['Casements','Jambs'],tatlin:['Evening']})){
     await p.evaluate(id=>{document.querySelector('.stage canvas')?.removeAttribute('data-triangles');location.hash=id},id)
     const c=p.locator('.stage canvas[data-triangles]')
     await c.waitFor()
     for(const key of keys){
       const shot=shots[id].find(t=>t[0]===key)
       if(!shot)continue
       const row=await c.evaluate(async(c,[name,eye,target,hour=9])=>{
         const gl=c.getContext('webgl2'),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
         const ctl=document.querySelector('#light')
         ctl.value=hour;ctl.dispatchEvent(new Event('input'))
         const len=Math.hypot(...eye.map((x,i)=>x-target[i]))
         const rgb=Array.from({length:3},()=>new Uint8Array(w*h*4))
         let events=0,severe=0,changes=0,nonempty=0
         const frames=21
         for(let n=0;n<frames;n++){
           const shift=(n-10)*.000071*len
           const move=([x,y,z])=>[x+shift,y-.38*shift,z+.13*shift]
           c.dispatchEvent(new CustomEvent('pose',{detail:{eye:move(eye),target:move(target)}}))
           await new Promise(requestAnimationFrame)
           const a=rgb[(n+1)%3],b=rgb[(n+2)%3],d=rgb[n%3]
           gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d)
           if(d[(w*h>>1)*4+3])nonempty++
           if(n<2)continue
           for(let i=0;i<d.length;i+=4){
             let v=0
             for(let k=i;k<i+3;k++){
               const r=a[k]-b[k],s=d[k]-b[k]
               if(r*s>0)v=Math.max(v,Math.min(Math.abs(r),Math.abs(s)))
             }
             if(v>=12)events++
             if(v>=45)severe++
             if(d[i]!==b[i])changes++
           }
         }
         const samples=w*h*(frames-2)
         return {frames,w,h,nonempty,changes,events,severe,perMillion:+(1e6*events/samples).toFixed(2)}
       },shot)
       assert.equal(row.nonempty,row.frames)
       assert.ok(row.changes>0)
       rows[id+'-'+key]=row
       console.log(edition,id,key,row.perMillion,row.severe)
     }
   }
   await p.context().close()
 }
 assert.deepEqual(errors,[])
 writeFileSync('qa/stability.json',JSON.stringify(data,null,2))
}finally{await browser.close()}