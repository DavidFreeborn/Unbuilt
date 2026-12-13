import {sites} from '../src/sites.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync,statSync} from 'node:fs'
import {resolve,join} from 'node:path'
const counts={}
for(const [version,dir] of [['fifth',process.env.FIFTH_EDITION??resolve('../Fifth edition')],['sixth',process.cwd()]]){
 const get=id=>{
   const data=gunzipSync(readFileSync(join(dir,'public/models/'+id+'.bin')))
   return JSON.parse(data.subarray(0,data.indexOf(10)))
 }
 let faces=0,vertices=0,vertexBytes=0,indexBytes=0,visitors=0
 for(const s of sites){
   const h=get(s.id)
   visitors+=get('person-'+s.id).parts.reduce((a,p)=>a+p.triangles,0)
   for(const p of h.parts){
     faces+=p.triangles
     vertices+=p.count
     vertexBytes+=p.count*(21+(h.stride===12?0:8))
     indexBytes+=3*p.triangles*(p.count<65535?2:4)
   }
 }
 counts[version]={faces,vertices,vertexBytes,indexBytes,visitors,standaloneBytes:statSync(join(dir,'Unbuilt.html')).size}
}
writeFileSync('verification/totals.json',JSON.stringify(counts,null,2))
console.log(counts)