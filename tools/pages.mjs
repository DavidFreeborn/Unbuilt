// Keep the local illustrated reviews linked to the portable file.
// The hosted copies link back to the identical cameras in the web atlas.
import {cpSync, readFileSync, writeFileSync, existsSync} from 'node:fs'
import {resolve, dirname} from 'node:path'
import assert from 'node:assert/strict'
cpSync('verification','dist/verification',{recursive:true})
for(const file of ['index.html','changes.html','README.md']){
 const path='dist/verification/'+file
 const doc=readFileSync(path,'utf8').replaceAll('../Unbuilt.html','../')
 if(file==='changes.html')assert.equal(doc.match(/href="\.\.\/\?detail=/g)?.length,124)
 for(const [,ref] of doc.matchAll(/(?:src|href)="([^"?#]+)[^"]*"/g)){
   if(!ref.includes(':'))assert.ok(existsSync(resolve(dirname(path),decodeURIComponent(ref))),ref)
 }
 writeFileSync(path,doc)
}
