import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {geoEqualEarth} from 'd3-geo'
import {sunAt} from '../src/sun.js'
import {sensitivity} from '../src/navigation.js'
import {sites,adjacent,figureId} from '../src/sites.js'
import {resources} from '../src/mesh.js'
import {fitModel} from '../src/framing.js'
import {PerspectiveCamera,Vector3} from 'three'

await MeshoptDecoder.ready
const readJSON=path=>JSON.parse(readFileSync(path,'utf8'))
test('Catalogue, references and geography',()=>{
 const p=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
 assert.equal(new Set(sites.map(s=>s.id)).size,22)
 assert.equal(sites.filter(s=>s.status==='Unfinished').length,6)
 for(const s of sites){
   const [x,y]=p(s.coords)
   assert.ok(x>0&&x<1440&&y>0&&y<701)
   assert.equal(adjacent(adjacent(s,1),-1),s)
   assert.ok(s.sources.length>=2)
   for(const [label,url] of s.sources)assert.ok(label&&new URL(url).protocol==='https:')
   assert.ok(s.history&&s.description&&s.model&&s.architect)
 }
})
for(const {id,height} of [...sites,...sites.map(s=>({id:figureId(s),height:1.70}))]){
 test('models '+id+' web mesh decodes in bounds and agrees with the orthographic drawing',()=>{
   const packed=gunzipSync(readFileSync('public/models/'+id+'.bin'))
   const end=packed.indexOf(10),header=JSON.parse(packed.subarray(0,end))
   const dimensions=readJSON('public/plates/'+id+'.json')
   const H=header.min[1]+header.size[1]
   assert.equal(header.name,id)
   assert.ok(Math.abs(dimensions.front.height-H)<.001)
   assert.ok(Math.abs(height-H)<(height>2?.02:.00001))
   assert.ok(Math.abs(dimensions.front.width-header.size[0])<.001)
   const stride=header.stride??16
   assert.ok(stride===16||stride===12)
   let o=end+1,triangles=0
   for(const part of header.parts){
     const [a,b]=part.bytes
     const vertices=new Uint8Array(part.count*stride)
     const indices=new Uint32Array(part.triangles*3)
     MeshoptDecoder.decodeVertexBuffer(vertices,part.count,stride,packed.subarray(o,o+a))
     MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,packed.subarray(o+a,o+a+b))
     assert.ok(indices.every(n=>n<part.count))
     assert.ok(part.step>0)
     triangles+=part.triangles;o+=a+b
     assert.ok(['plain','ashlar','cypress','shell','concrete','wood','stone','metal','gold','roof','twill','brick','marble','plaster','foliage','glass','visitor-older','visitor-young','copper','bronze','iron','tile','limestone','granite','earth','redsteel','monel','gilt','water','jet','curtain'].includes(part.kind))
   }
   assert.equal(o,packed.length)
   assert.ok(triangles>1000&&triangles<1700000)
   if(!id.startsWith('person-')){
     assert.ok(Math.abs(dimensions.plan.height-header.size[2])<.001)
     for(const mode of ['small','plan','front'])assert.ok(existsSync('public/plates/'+id+'-'+mode+'.webp'))
   }
 })
}


test('The home framing contains every decoded vertex at landscape and portrait aspect ratios',async t=>{
 t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public/'+path)))
 globalThis.createImageBitmap=async()=>({close(){}});t.after(()=>{delete globalThis.createImageBitmap})
 const res=resources()
 try{
   for(const s of sites){
     const object=await res.model(s.id)
     for(const aspect of [.65,2.2]){
       const camera=new PerspectiveCamera(34,aspect,.01,50000)
       const {eye,target}=fitModel(object,s.angle,s.elevation,camera.fov,aspect)
       camera.position.copy(eye)
       camera.lookAt(target)
       camera.updateMatrixWorld()
       const v=new Vector3()
       let coverage=0
       for(const mesh of object.children){
         const a=mesh.geometry.attributes.position
         for(let i=0;i<a.count;i++){
            v.fromBufferAttribute(a,i).project(camera)
            coverage=Math.max(coverage,Math.abs(v.x),Math.abs(v.y))
         }
       }
       assert.ok(coverage>=.844&&coverage<.846,s.id+' '+coverage)
     }
   }
 }finally{res.dispose()}
})

test('The clock follows local solar time on the equinox',()=>{
 for(const {coords:[,lat]} of sites){
   const noon=sunAt(12,lat),morning=sunAt(6,lat),sunset=sunAt(18,lat)
   assert.ok(Math.abs(noon.y-Math.cos(lat*Math.PI/180))<1e-6)
   assert.ok(morning.x<-.9999&&sunset.x>.9999)
   assert.ok(sunAt(5,lat).y<0&&sunAt(19,lat).y<0)
   assert.ok(Math.abs(noon.length()-1)<1e-6)
 }
})
test('A 100 px drag at a facade rotates through less than 11 degrees',()=>{
 for(const h of [156,300,450,740,1300]){
   const slow=sensitivity(1,140,h),normal=sensitivity(250,140,h)
   assert.ok(slow*360*100/h<11)
   assert.ok(normal>slow*3.5)
 }
})
function unpack(id,folder){
 const b=gunzipSync(readFileSync('public/'+folder+'/'+id+'.bin'))
 let o=b.indexOf(10)+1
 const meta=JSON.parse(b.subarray(0,o)),stride=meta.stride??16
 for(const part of meta.parts){
    const [a,c]=part.bytes
    const v=new Uint8Array(part.count*stride),i=new Uint32Array(part.triangles*3)
    MeshoptDecoder.decodeVertexBuffer(v,part.count,stride,b.subarray(o,o+a))
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(i.buffer),i.length,4,b.subarray(o+a,o+a+c))
    assert.ok(i.every(j=>j<part.count))
    part.v=v;part.i=i
    o+=a+c
 }
 assert.equal(o,b.length)
 return meta
}
test('Every comparison vertex comes from its own full model and localised spikes are absent',()=>{
 for(const id of sites.flatMap(s=>[s.id,figureId(s)])){
   const model=unpack(id,'models'),small=unpack(id,'scale')
   const stride=model.stride??16
   assert.equal(small.stride??16,stride)
   assert.deepEqual(small.size,model.size)
   assert.deepEqual(small.min,model.min)
   const full=model.parts.filter(p=>p.kind!=='cypress')
   assert.equal(small.parts.length,full.length)
   let lo=65535,hi=0
   for(const [i,part] of small.parts.entries()){
     const src=full[i]
     assert.equal(src.kind,part.kind)
     const source=new Set(),v=Buffer.from(src.v.buffer),sub=Buffer.from(part.v.buffer)
     for(let j=0;j<v.length;j+=stride)source.add(v.toString('latin1',j,j+stride))
     for(let j=0;j<sub.length;j+=stride){
       assert.ok(source.has(sub.toString('latin1',j,j+stride)),id+' '+i+' '+j)
       const y=sub.readUInt16LE(j+2)
       lo=Math.min(lo,y);hi=Math.max(hi,y)
     }
     // A remap bug can replace a vertex with a *different* source vertex.
     // Independently check for long, thin triangles incident on vertex zero.
     const longest=(batch,firstOnly)=>{
       const v=new Uint16Array(batch.v.buffer),idx=batch.i,sc=model.size
       let high=0
       for(let k=0;k<idx.length;k+=3){
         if(firstOnly&&idx[k]&&idx[k+1]&&idx[k+2])continue
         for(let j=0;j<3;j++){
           const a=idx[k+j]*stride/2,b=idx[k+(j+1)%3]*stride/2
           const x=(v[a]-v[b])*sc[0],y=(v[a+1]-v[b+1])*sc[1],z=(v[a+2]-v[b+2])*sc[2]
           high=Math.max(high,x*x+y*y+z*z)
         }
       }
       return Math.sqrt(high)/65535
     }
     assert.ok(longest(part,true)<longest(src,false)*3+Math.max(...model.size)*.024,id+' '+i)
   }
   assert.equal(lo,0,id+' base')
   assert.equal(hi,65535,id+' top')
 }
})
