// Same deliberate pause in both editions, exact time from link activation
// to the first animation callback observing the submitted scene.
import {chromium} from 'playwright-core'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const ids=['soviets','hassan','bhoj','benard','crescent','attraction','melnikov','capitol']
const fifth=process.env.FIFTH_EDITION??resolve('../Fifth edition')
const errors=[],trials=[],pause=550
for(let i=0;i<3;i++)for(const version of i===1?['sixth','fifth']:['fifth','sixth']){
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({offline:true,viewport:{width:1366,height:820},deviceScaleFactor:1})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await p.goto(pathToFileURL(join(version==='fifth'?fifth:process.cwd(),'Unbuilt.html')).href)
   await p.evaluate(()=>document.fonts.ready.then(()=>{}))
   await p.waitForTimeout(1100)
   const result={}
   for(const id of ids){
     const link=p.locator('#index a[href="#'+id+'"]')
     await link.focus()
     await p.waitForTimeout(pause)
     result[id]=await link.evaluate(async a=>{
       if(a!==document.activeElement)throw Error('Focus lost')
       const start=performance.now()
       a.click()
       do{
         await new Promise(requestAnimationFrame)
         if(performance.now()-start>15000)throw Error('Scene timed out')
       }while(!document.querySelector('.stage canvas[data-triangles]'))
       return Math.round(performance.now()-start)
     })
     await p.locator('#mapLink').click()
     await p.waitForSelector('#index a')
   }
   console.log(version,i,result)
   trials.push({version,run:i+1,result})
 }finally{await browser.close()}
}
assert.deepEqual(errors,[])
const medians={}
for(const version of ['fifth','sixth']){
 const all=trials.filter(t=>t.version===version).flatMap(t=>Object.values(t.result)).sort((a,b)=>a-b)
 medians[version]=(all[11]+all[12])/2
}
console.log(medians)
writeFileSync('verification/catalogue.json',JSON.stringify({units:'ms',pause,ids,medians,trials,errors},null,2))
