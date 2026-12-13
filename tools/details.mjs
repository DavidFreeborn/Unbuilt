// Repeatable detail photographs of the full viewer using metre coordinates.
import {sites} from '../src/sites.js'
import {chromium} from 'playwright-core'
import {readFileSync,mkdirSync} from 'node:fs'
import {local,localPage} from './local.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const views=JSON.parse(readFileSync('tools/detail-views.json'))
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(views)
const previous=process.env.FIFTH_EDITION
const folder=previous?(await import('node:path')).resolve(previous,'dist'):'dist'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[],tiles=[],dir=previous?'qa/before':'qa/details'
mkdirSync(dir,{recursive:true})
try{
 const p=await localPage(browser,1240,952,{reducedMotion:'reduce'},folder)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-1400));errors.push(m.text().slice(0,450))}})
 await p.goto(local+'?review')
 await p.addStyleTag({content:'.stage>:not(canvas){visibility:hidden!important}.stage{height:642px!important}'})
 for(const id of ids){
   await p.evaluate(id=>{location.hash=id},id)
   await p.waitForFunction(t=>document.querySelector('#visit h2')?.textContent===t,sites.find(s=>s.id===id).title)
   await p.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('.stage canvas[data-triangles]')?.style.visibility==='',id)
   const canvas=p.locator('.stage canvas')
   for(const [name,eye,target,hour=9] of views[id]){
     const file=id+'-'+name
     if(process.env.ONLY_VIEWS&&!process.env.ONLY_VIEWS.split(',').includes(name))continue
     await canvas.evaluate(async(c,detail)=>{
       const ctl=document.querySelector('#light')
       ctl.value=detail.hour
       ctl.dispatchEvent(new Event('input'))
       c.dispatchEvent(new CustomEvent('pose',{detail}))
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
     },{eye,target,hour})
     const buf=await canvas.screenshot()
     await sharp(buf).webp({quality:94}).toFile(dir+'/'+file+'.webp')
     const input=await sharp(buf).resize(444,248,{fit:'cover'}).png().toBuffer()
     tiles.push({input,left:tiles.length%3*446,top:Math.floor(tiles.length/3)*250})
     console.log(file)
   }
 }
 await sharp({create:{width:1336,height:Math.ceil(tiles.length/3)*250-2,channels:3,background:'#fff'}}).composite(tiles).png().toFile(dir+'.png')
 assert.deepEqual(errors,[])
}finally{await browser.close()}