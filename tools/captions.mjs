import {localPage,local} from './local.mjs'
import {chromium} from 'playwright-core'
import {sites} from '../src/sites.js'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const live=process.argv.includes('--live')
const errors=[]
const out='qa/captions'
mkdirSync(out,{recursive:true})
try{
 for(const still of [false,true]){
  const options={hasTouch:true,isMobile:true,reducedMotion:'reduce'}
  const page=live?await browser.newPage({...options,viewport:{width:844,height:390}}):await localPage(browser,844,390,options)
  page.on('pageerror',e=>errors.push(e.message))
  if(still)await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:original.call(this,name,...args)}})
  await page.goto((live?'https://davidfreeborn.github.io/Unbuilt/':local)+'#compare')
  await page.waitForSelector('#plot[aria-busy=false] [data-label]')
  const channel=still?'still':'3d'
  const target=still?'.drawings img:not(.little)':'canvas[data-models="22"]'
  await page.waitForSelector('#plot '+target)
  if(still){
   const illustrations=page.locator('#plot '+target)
   assert.equal(await illustrations.count(),sites.length)
   await illustrations.evaluateAll(images=>Promise.all(images.map(image=>image.decode())))
  }
  for(const [width,height] of [[844,390],[667,375],[812,375],[896,414],[932,430],[568,320],[390,844],[375,667],[320,640],[768,1024],[1024,720],[1280,720],[1366,820],[1440,900]]){
   await page.setViewportSize({width,height})
   await page.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)})
   const result=await page.locator('#plot').evaluate(plot=>{
     const b=plot.getBoundingClientRect(),nodes=[...plot.querySelectorAll('a[data-label]')]
     const problems=[]
     let boxes=[]
     for(const node of nodes){
       const name=node.firstElementChild,rect=node.getBoundingClientRect()
       const size=node.querySelector('small')
       if(!rect.width||!rect.height||rect.left<b.left-1||rect.top<b.top-1||rect.right>b.right+1||rect.bottom>b.bottom+1)problems.push('outside '+node.dataset.label)
       if(!size.innerText.includes(' m')||name.scrollWidth>name.clientWidth+1||size.scrollWidth>size.clientWidth+1)problems.push('cut '+node.dataset.label)
       if(boxes.some(r=>r.bottom>rect.top+.5&&r.top<rect.bottom-.5&&r.right>rect.left+.5&&r.left<rect.right-.5))problems.push('collision '+node.dataset.label)
       boxes.push(rect)
     }
     if(document.documentElement.scrollWidth>innerWidth+1)problems.push('overflow')
     return {problems,ids:nodes.map(n=>n.dataset.label),h:b.height,folded:plot.parentElement.dataset.folded}
   })
   const wanted=sites.map(s=>s.id)
   if(wanted.length!==result.ids.length||wanted.some(id=>!result.ids.includes(id)))result.problems.push('missing '+wanted.filter(id=>!result.ids.includes(id)))
   console.log(channel,width,result.h,result.ids.length,result.problems.join(' '))
   if(result.problems.length)errors.push([channel,width,result.problems])
   if(!still||width===844)await page.screenshot({path:out+'/'+channel+'-'+width+'.png'})
   if(width===844&&!still){
     await page.locator('[data-label=skymile]').press('ArrowRight')
     await page.waitForFunction(()=>JSON.parse(document.querySelector('#plot canvas').dataset.angles).skymile>0)
     await page.locator('[data-option=all]').click()
   }
  }
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
