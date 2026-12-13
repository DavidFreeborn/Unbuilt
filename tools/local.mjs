// Read only the built atlas, at a nested URL without a network connection.
import {resolve,sep} from 'node:path'
import {stat} from 'node:fs/promises'
export const local='http://localhost/Unbuilt/'
export async function localPage(browser,width=1366,height=820,options={},folder='dist'){
 const context=await browser.newContext({viewport:{width,height},...options})
 const page=await context.newPage()
 const out=resolve(folder)
 await page.route('**/*',async route=>{
   const req=route.request()
   if(!req.url().startsWith(local))return route.abort()
   const path=decodeURIComponent(new URL(req.url()).pathname.slice('/Unbuilt/'.length))||'index.html'
   const file=resolve(out,path)
   if(!file.startsWith(out+sep))return route.abort()

   if(!await stat(file).catch(()=>false))return route.fulfill({status:404,body:'Not found'})
   return route.fulfill({path:file})
 })
 return page
}
