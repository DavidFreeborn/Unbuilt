// Render each model with its intended camera, and inspect the resulting sheets.
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {local,localPage} from './local.mjs'
import {sites} from '../src/sites.js'
import sharp from 'sharp'
import assert from 'node:assert/strict'
mkdirSync('qa',{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const page=await localPage(browser,1152,780,{reducedMotion:'reduce'})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(!r.ok())errors.push(r.url())})
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,220))})
 await page.goto(local)
 const cards=[],eye=[],evening=[]
 for(const s of sites){
   await page.evaluate(id=>{location.hash=id},s.id)
   await page.waitForFunction(t=>document.querySelector('#visit h2')?.textContent===t&&document.querySelector('.stage canvas[data-triangles]'),s.title,{timeout:25000})
   const canvas=page.locator('.stage canvas')
   const picture=async(name,list)=>{
     const snap=await canvas.screenshot({path:'qa/'+name+'.png'})
     const input=await sharp(snap).resize(400,198,{fit:'contain',background:'#e4e9e8'}).png().toBuffer()
     list.push({input,left:list.length%4*402,top:Math.floor(list.length/4)*200})
   }
   await picture(s.id,cards)
   await page.locator('[data-pose=street]').click()
   await page.waitForTimeout(70)
   await picture(s.id+'-eye',eye)
   await page.locator('#reset').click()
   await page.locator('#light').fill('17.25')
   await page.waitForTimeout(100)
   await picture(s.id+'-evening',evening)
   await page.locator('#light').fill('9')
   console.log(s.id,await canvas.getAttribute('data-triangles'))
 }
 for(const [name,list] of [['designs',cards],['eye',eye],['evening',evening]]){
   await sharp({create:{width:1606,height:Math.ceil(list.length/4)*200-2,channels:3,background:'#fff'}}).composite(list).png().toFile('qa/'+name+'.png')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
