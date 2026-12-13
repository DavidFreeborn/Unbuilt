// Keep the local illustrated reviews linked to the portable file.
// The hosted copies link back to the identical cameras in the web atlas.
import {cpSync, readFileSync, writeFileSync, existsSync} from 'node:fs'
import {resolve, dirname} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
cpSync('verification','dist/verification',{recursive:true})
for(const file of ['index.html','changes.html','README.md']){
 const path='dist/verification/'+file
 // Keep old cached close-ups out of the illustrated galleries. A
 // repeated URL for a thumbnail and its full view shares one download.
 const doc=readFileSync(path,'utf8').replaceAll('../Unbuilt.html','../')
   .replaceAll('../public/fonts/','../fonts/')
   .replace(/((?:src|href)=")((?:views|details)\/[\w-]+\.webp)"/g,
     (_,prefix,ref)=>{
       const bytes=readFileSync(resolve(dirname(path),ref))
       const revision=createHash('sha256').update(bytes).digest('hex').slice(0,12)
       return prefix+ref+'?v='+revision+'"'
     })
 if(file==='changes.html')assert.equal(doc.match(/href="\.\.\/\?detail=/g)?.length,Object.values(JSON.parse(readFileSync('tools/detail-views.json'))).flat().length)
 for(const [,ref] of doc.matchAll(/(?:src|href)="([^"?#]+)[^"]*"/g)){
   if(!ref.includes(':'))assert.ok(existsSync(resolve(dirname(path),decodeURIComponent(ref))),ref)
 }
 writeFileSync(path,doc)
}
