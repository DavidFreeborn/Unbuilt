// Exercise each Person control on the built site at a nested local path.
// Keep full canvas captures alongside the labelled central crops for review.
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {local,localPage} from './local.mjs'
import {sites} from '../src/sites.js'
import sharp from 'sharp'
import assert from 'node:assert/strict'

mkdirSync('qa/visitors',{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[],captures=[],columns=6,width=218,height=318
let active='index'
function fail(msg){
  const detail=active+' '+msg
  errors.push(detail)
  console.error(detail)
}
try{
  const page=await localPage(browser,1080,790,{reducedMotion:'reduce'})
  page.on('pageerror',e=>fail(e.message))
  page.on('response',r=>{if(!r.ok())fail(r.status()+' '+r.url())})
  page.on('console',e=>{
    if(e.type()==='error'||/Shader Error|VALIDATE_STATUS|GL_INVALID|Failed to compile/i.test(e.text()))fail(e.text().slice(0,1500))
  })
  await page.goto(local)
  for(const s of sites){
    active=s.id
    const file='models/person-'+s.id+'.bin'
    try{
      const person=page.waitForResponse(r=>r.url().endsWith(file)&&r.ok(),{timeout:30000})
      await page.evaluate(id=>{location.hash=id},s.id)
      await Promise.all([
        page.waitForFunction(t=>document.querySelector('#visit h2')?.textContent===t&&
          document.querySelector('.stage canvas[data-triangles]')&&!document.querySelector('#person')?.disabled,
          s.title,{timeout:45000})
      ])
      const canvas=page.locator('.stage canvas'),toggle=page.locator('#person'),find=page.locator('[data-pose=visitor]')
      assert.equal(await toggle.isChecked(),false)
      assert.equal(await find.isVisible(),false)
      await toggle.check()
      await person
      await page.waitForSelector('canvas[data-figure=ready]')
      await find.click()
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const photo=await canvas.screenshot({path:'qa/visitors/'+s.id+'.png',timeout:45000})
      const input=await sharp(photo).resize(width,height,{fit:'cover',position:'centre'}).png().toBuffer()
      const left=((s.number-1)%columns)*(width+2)
      const top=Math.floor((s.number-1)/columns)*(height+24)
      const caption=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="22"><text x="6" y="16" font-family="Arial" font-size="13" fill="#183142">'+s.place+'</text></svg>')
      captures.push({input,left,top},{input:caption,left,top:top+height})
      console.log('Captured',s.id,await canvas.getAttribute('data-triangles'),'triangles')
    }catch(error){fail(error.message)}
  }
  await sharp({create:{width:columns*(width+2),height:Math.ceil(sites.length/columns)*(height+24),channels:3,background:'#fff'}})
    .composite(captures).png().toFile('qa/visitors.png')
  assert.deepEqual(errors,[])
  assert.equal(captures.length,sites.length*2)
}finally{await browser.close()}
