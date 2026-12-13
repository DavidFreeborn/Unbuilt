import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Vector3,Ray,Box3} from 'three'
import {sites} from '../src/sites.js'
import {unpack} from '../src/decode.js'

const header=bytes=>{
 const raw=gunzipSync(bytes)
 return JSON.parse(raw.subarray(0,raw.indexOf(10)))
}
function validate(data,trace){
 assert.equal(data.length%4096,0)
 assert.ok(data.every(Number.isFinite))
 assert.equal(data[3],trace.n*3+trace.nodes*2)
 let faces=0,nodes=0
 const check=offset=>{
   const jump=data[offset+3]*4,count=data[offset+7]
   assert.ok(jump>offset&&jump<=data[3]*4)
   nodes++
   let k=offset+8
   if(!count){
     for(let j=0;j<2;j++){
       for(let a=0;a<3;a++){
         assert.ok(data[k+a]>=data[offset+a]&&data[k+a+4]<=data[offset+a+4])
       }
       k=check(k)
     }
   }else{
     assert.ok(count>0&&count<=5)
     for(let j=0;j<count;j++){
       for(let a=0;a<3;a++){
         const p=data[k+a],q=p+data[k+a+4],r=p+data[k+a+8]
         assert.ok(data[offset+a]<=Math.min(p,q,r)&&data[offset+a+4]>=Math.max(p,q,r))
       }
       k+=12;faces++
     }
   }
   assert.equal(k,jump)
   return k
 }
 check(0)
 assert.equal(nodes,trace.nodes)
 assert.equal(faces,trace.n)
}
// The reference path deliberately ignores every bound and skip pointer.
function hit(data,ray,prune){
 const triangle=[new Vector3(),new Vector3(),new Vector3()]
 const box=new Box3(),out=new Vector3()
 let near=Infinity
 for(let i=0;i<data[3]*4;){
   const n=data[i+7]
   if(prune){
     box.min.fromArray(data,i);box.max.fromArray(data,i+4)
     if(!ray.intersectsBox(box)){i=data[i+3]*4;continue}
   }
   i+=8
   for(let j=0;j<n;j++){
     const [a,b,c]=triangle
     a.fromArray(data,i);b.fromArray(data,i+4).add(a);c.fromArray(data,i+8).add(a)
     i+=12
     if(ray.intersectTriangle(a,b,c,false,out))near=Math.min(near,out.distanceTo(ray.origin))
   }
 }
 return near
}
test('The reflection index covers all and only glazed studies, and contains the same hits with pruning enabled',async()=>{
 let count=0
 for(const s of sites){
   const source=readFileSync('public/models/'+s.id+'.bin'),meta=header(source)
   const glazed=meta.parts.some(x=>['glass','curtain'].includes(x.kind))
   assert.equal(!!meta.trace,glazed,s.id)
   assert.equal(header(readFileSync('public/scale/'+s.id+'.bin')).trace,undefined)
   if(!glazed)continue
   count++
   const [{tracing:data}]=await unpack(source)
   assert.ok(meta.trace.coverage>.9,s.id)
   validate(data,meta.trace)
   const box=new Box3(new Vector3().fromArray(data),new Vector3().fromArray(data,4))
   const mid=box.getCenter(new Vector3()),extent=box.getSize(new Vector3()).length()
   let hits=0
   for(const v of [[0,0,1],[.4,.2,.825],[0,-1,0],[-1,.12,.08],[0,1,0],[.55,.06,-.66],[.05,.05,-1]]){
     const direction=new Vector3(...v).normalize()
     const ray=new Ray(mid.clone().addScaledVector(direction,-extent),direction)
     const direct=hit(data,ray,false)
     if(isFinite(direct))hits++
     assert.equal(hit(data,ray,true),direct,s.id)
   }
   assert.ok(hits>0,s.id)
 }
 assert.equal(count,19)
})
