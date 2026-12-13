import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const read=f=>JSON.parse(readFileSync('qa/'+f+'.json'))
const transitions=read('transitions')
const samples=key=>['','2','3'].map(k=>read('speed-'+key+k))
const runs={fifth:samples('fifth'),sixth:samples('current')}
const median=a=>{
 const v=a.slice().sort((x,y)=>x-y)
 return +((v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2).toFixed(3)
}
const groups={}
for(const [key,records] of Object.entries(runs)){
 for(const a of records){
   assert.equal(a.renderer,runs.fifth[0].renderer)
   assert.equal(a.version,runs.fifth[0].version)
   assert.deepEqual(a.errors,[])
   assert.equal(a.rows.length,7)
   assert.deepEqual(a.rows.map(r=>r.id),['newton','tatlin','soviets','liverpool','soviets','tatlin','newton'])
   for(const r of a.rows.slice(0,4))for(const k of ['full','close'])assert.ok(r[k].turns>=42)
 }
 const series=(i,j)=>records.flatMap(a=>a.rows.slice(i,j))
 const drag=(k,t)=>median(series(0,4).map(r=>r[k][t]))
 groups[key]={
   first:median(series(0,1).map(r=>r.ms)),
   next:median(series(1,4).map(r=>r.ms)),
   revisit:median(series(4,7).map(r=>r.ms)),
   distantFrame95:drag('full','p95'),nearFrame95:drag('close','p95'),nearInput95:drag('close','handler95')
 }
}
assert.equal(transitions.plates+transitions.partial,0)
assert.equal(Object.keys(transitions.times).length,22)
const allModels=median(Object.values(transitions.times))
const report={units:'ms',aggregate:'Median by stage. Drag metrics are medians of the p95 for each 44-event gesture.',groups,runs,transitions,allModels}
writeFileSync('verification/performance.json',JSON.stringify(report,null,2))
console.log(groups,allModels,transitions.frames)
