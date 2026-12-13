import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {local,localPage} from './local.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
mkdirSync('qa',{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const report=[],errors=[]
try{
 const page=await localPage(browser,1366,820,{reducedMotion:'reduce'})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,220))})
 const frame=async()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 for(const id of ['newton','governor','skymile']){
   await page.goto(local+'#'+id)
   const c=page.locator('.stage canvas[data-triangles]')
   await c.waitFor()
   const b=await c.boundingBox()
   const state=()=>c.evaluate(el=>[+el.dataset.azimuth,+el.dataset.pivot,+el.dataset.rotation])
   const x=b.x+b.width/2,y=b.y+b.height/2
   async function drag(){
     const start=await state()
     await page.mouse.move(x,y)
     await page.mouse.down()
     await page.mouse.move(x+100,y,{steps:4})
     await page.mouse.up()
     await frame()
     const end=await state()
     return {pivot:end[1],speed:end[2],turnDegrees:+(Math.abs(start[0]-end[0])*180/Math.PI).toFixed(3)}
   }
   const distant=await drag()
   await page.locator('[data-pose=street]').click()
   await frame()
   await page.mouse.move(x,y)
   for(let i=0;i<18;i++)await page.mouse.wheel(0,-138)
   await frame()
   const close=await drag()
   console.log(id,distant,close)
   assert.ok(close.pivot<distant.pivot*.05)
   assert.ok(close.turnDegrees>0&&close.turnDegrees<11&&close.turnDegrees<distant.turnDegrees/3)
   await c.screenshot({path:'qa/close-'+id+'.png'})
   await page.locator('#reset').click()
   await frame()
   assert.ok(Math.abs((await state())[1]-distant.pivot)<.05)
   report.push({id,distant,close})
 }
 await page.goto(local+'#tatlin')
 const canvas=page.locator('.stage canvas[data-triangles]')
 await canvas.waitFor()
 const light=[]
 for(const hour of [5,7,9,12,15,17.5,18.25,19]){
    await page.locator('#light').fill(String(hour))
    await frame()
    const image=await canvas.screenshot({path:'qa/light-'+hour+'.png'})
    const rgb=await sharp(image).resize(1,1).removeAlpha().raw().toBuffer()
    light.push({hour,rgb:[...rgb]})
 }
 assert.ok(light[3].rgb[1]>light[0].rgb[1]*1.3)
 await sharp({create:{width:1320,height:320,channels:3,background:'#fff'}}).composite(await Promise.all(light.map(async({hour},i)=>({input:await sharp('qa/light-'+hour+'.png').resize(328,158).png().toBuffer(),left:i%4*330,top:Math.floor(i/4)*160})))).png().toFile('qa/time.png')
 assert.deepEqual(errors,[])
 writeFileSync('qa/interaction.json',JSON.stringify({report,light,errors},null,2))
}finally{await browser.close()}