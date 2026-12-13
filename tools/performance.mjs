// Same offline build, viewport and input sequence for each edition.
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const [source='Unbuilt.html',label='current']=process.argv.slice(2)
mkdirSync('qa',{recursive:true})
try {
 const page=await browser.newPage({offline:true,viewport:{width:1366,height:820},deviceScaleFactor:1})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 await page.goto(pathToFileURL(resolve(source)).href)
 await page.evaluate(()=>document.fonts.ready.then(()=>{}))
 const rows=[]
 for(const id of ['newton','tatlin','soviets','liverpool','soviets','tatlin','newton']){
  const result=await page.evaluate(async id=>{
    const frame=()=>new Promise(requestAnimationFrame),start=performance.now()
    const old=document.querySelector('.stage')
    performance.clearMarks()
    location.hash=id
    let c
    do {
      await frame()
      c=document.querySelector('.stage canvas[data-triangles]')
      if(performance.now()-start>50000)throw Error('Timeout '+id+' '+document.querySelector('.loading')?.textContent)
    } while(!c||c.parentNode===old)
    const ms=Math.round(performance.now()-start)
    const gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
    const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
    await frame()
    const b=c.getBoundingClientRect()
    return {ms,renderer,marks:Object.fromEntries(performance.getEntriesByType('mark').map(m=>[m.name,Math.round(m.startTime-start)])),x:b.x+b.width*.5,y:b.y+b.height*.5}
  },id)
  const {x,y,ms,renderer}=result
  if(!rows.length)console.log(renderer)
  const row={id,ms,marks:result.marks}
  if(rows.length<4){
   for(const view of ['full','close']){
    if(view==='close'){
     await page.locator('[data-pose=street]').click()
     await page.mouse.move(x,y)
     for(let k=0;k<7;k++)await page.mouse.wheel(0,-135)
     await page.waitForTimeout(850)
    }
    await page.mouse.move(x,y)
    await page.mouse.down()
    row[view]=await page.evaluate(async({x,y})=>{
      const c=document.querySelector('.stage canvas')
      const frame=()=>new Promise(requestAnimationFrame)
      const times=[],work=[]
      let last=await frame(),turns=0,angle=c.dataset.azimuth
      for(let k=1;k<=44;k++){
        const t=performance.now()
        c.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',pointerId:1,buttons:1,clientX:x+5*k,clientY:y+10*Math.sin(k*.12)}))
        work.push(performance.now()-t)
        const now=await frame()
        if(c.dataset.azimuth!==angle)turns++
        angle=c.dataset.azimuth
        times.push(now-last)
        last=now
      }
      const p=(a,q)=>+a.sort((a,b)=>a-b)[Math.floor(q*a.length)].toFixed(2)
      return {turns,median:p(times,.5),p95:p(times,.95),mean:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(2),handler95:p(work,.95)}
    },{x,y})
    await page.mouse.up()
    if(row[view].turns<10)throw Error('Insufficient motion '+JSON.stringify(row))
   }
  }
  rows.push(row)
  console.log(JSON.stringify(row))
  writeFileSync('qa/speed-'+label+'.json',JSON.stringify({version:browser.version(),renderer,rows,errors},null,2))
 }
 if(errors.length)throw Error(JSON.stringify(errors))
}finally{await browser.close()}