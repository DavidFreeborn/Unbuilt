import {chromium} from 'playwright-core'
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {local} from '../tools/local.mjs'
mkdirSync('qa',{recursive:true})
const dir=mkdtempSync(resolve('qa/temp-zoom-'))
mkdirSync(dir+'/Default')
const level=Math.log(2)/Math.log(1.2)
writeFileSync(dir+'/Default/Preferences', JSON.stringify({partition:{default_zoom_level:{"x":level,"default":level},per_host_zoom_levels:{"x":{"localhost":{zoom_level:level}}}},profile:{default_zoom_level:level}}))
const c=await chromium.launchPersistentContext(dir,{channel:'chrome',viewport:null,args:['--window-size=1440,900']})
try{
 const page=c.pages()[0]
 await page.route('**/*',async r=>{const path=new URL(r.request().url()).pathname.slice('/Unbuilt/'.length)||'index.html';if(!r.request().url().startsWith(local))return r.abort();return r.fulfill({path:resolve('dist',path)})})
 await page.goto(local)
 const zoom=()=>page.evaluate(()=>[window.outerWidth,innerWidth,devicePixelRatio,visualViewport.scale])
 console.log(await zoom())
 if((await zoom())[2]!==2)throw Error('Native zoom unavailable')
 const cdp=await c.newCDPSession(page)
 const snap=async n=>{
   await page.waitForTimeout(100)
   const {data}=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false})
   writeFileSync('qa/zoom-native-'+n+'.png',Buffer.from(data,'base64'))
   console.log(n,await page.evaluate(()=>[innerWidth,document.body.scrollWidth,document.documentElement.scrollWidth]))
 }
 await snap('map')
 await page.click('.pin[href="#tatlin"] .seal');await page.waitForSelector('canvas[data-triangles]')
 await page.locator('canvas').evaluate(el=>el.scrollIntoView())
 await snap('tatlin')
 await page.click('#compareLink')
 await page.waitForSelector('canvas[data-models]')
 await page.locator('#plot').evaluate(el=>el.scrollIntoView())
 await snap('compare')
}finally{await c.close()}
