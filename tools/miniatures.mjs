// Reuse each model’s metre coordinates and vertex colours for the scale chart.
// Preserve position extrema, normals and colour seams. Only the comparison
// uses this coarser tessellation. The viewer loads the full surfaces.
import {MeshoptEncoder as encoder} from 'meshoptimizer/encoder'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'
import {MeshoptSimplifier as reducer} from 'meshoptimizer/simplifier'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {sites,figureId} from '../src/sites.js'
await Promise.all([encoder.ready,decoder.ready,reducer.ready])
mkdirSync('public/scale',{recursive:true})
for(const name of process.argv.length>2?process.argv.slice(2):new Set(sites.flatMap(s=>[s.id,figureId(s)]))){
 const raw=gunzipSync(readFileSync('public/models/'+name+'.bin'))
 let start=raw.indexOf(10)+1
 const header=JSON.parse(raw.subarray(0,start)),chunks=[]
 const stride=header.stride??16
 delete header.trace
 const total=header.parts.reduce((a,b)=>a+b.triangles,0)
 const goal=name.startsWith('person-')?3500:44000
 for(const b of header.parts){
   const {count,triangles,bytes:[nv,ni]}=b
   const vertices=new Uint8Array(count*stride),indices=new Uint32Array(triangles*3)
   decoder.decodeVertexBuffer(vertices,count,stride,raw.subarray(start,start+nv))
   decoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,raw.subarray(start+nv,start+nv+ni))
   start+=nv+ni
   if(b.kind==='cypress')continue
   const coordinates=new Float32Array(count*3),features=new Float32Array(count*6)
   const locked=new Uint8Array(count)
   const u16=new Uint16Array(vertices.buffer),i8=new Int8Array(vertices.buffer)
   for(let i=0;i<count;i++)for(let j=0;j<3;j++){
     const v=u16[i*stride/2+j]
     coordinates[i*3+j]=v*header.size[j]/65535
     if(v===0||v===65535)locked[i]=1
     features[i*6+j]=i8[i*stride+j+stride-6]/127
     features[i*6+j+3]=vertices[i*stride+j+stride-3]/255
   }
   // The central marble ribs run from 125 to 276 m above the 3.5 m
   // plinth. Pin cross-sections about every 14 m and both ends. Otherwise
   // the thin tubes collapse to long chords through the curved tower.
   let reserved=0
   if(name==='attraction'&&b.kind==='marble'){
     for(let i=0;i<count;i++){
       const h=coordinates[i*3+1]+header.min[1]-128.5
       const x=coordinates[i*3]+header.min[0],z=coordinates[i*3+2]+header.min[2]
       // Window edges share the marble finish. Only pin the 18 radial ribs.
       const step=Math.PI/9,a=step*Math.round(Math.atan2(x,z)/step)
       if(Math.abs(x*Math.cos(a)-z*Math.sin(a))>.32)continue
       if(h>=-1&&(h<=1||h>=150||Math.abs(h-14*Math.round(h/14))<2.25))locked[i]=1
     }
     for(const i of indices)reserved+=locked[i]
     reserved=Math.ceil(reserved/3)
   }
   const desired=Math.min(triangles,reserved+Math.max(250,Math.floor(triangles*goal/total)))
   const simplify=flags=>reducer.simplifyWithAttributes(indices,coordinates,3,features,6,[.001,.001,.001,.002,.002,.002],locked,desired*3,.0025,flags)[0]
   let index=desired===triangles?indices:simplify(['Permissive','Prune'])
   // Meshoptimizer can prune an entire disconnected ornament, even if
   // some of its vertices were locked. Retain real faces at the highest
   // and lowest points, including the eagle and the summit of a spire.
   const extremes=ids=>{
     let mask=0
     for(const i of ids){
       const y=u16[i*stride/2+1]
       if(y===0)mask|=1
       if(y===65535)mask|=2
     }
     return mask
   }
   const target=extremes(indices)
   if(extremes(index)!==target)index=simplify(['Permissive'])
   if(extremes(index)!==target)index=indices
   const [remap,n]=encoder.reorderMesh(index,true,true)
   const small=new Uint8Array(n*stride)
   // Simplification can drop every reference to the last source vertices.
   // The remap ends at its largest surviving input index. Reading beyond
   // it would pass NaN to set(), overwriting vertex zero and making spikes.
   for(let i=0;i<remap.length;i++){
     const k=remap[i]
     if(k===0xffffffff)continue
     if(k>=n)throw Error('Invalid miniature vertex index in '+name+' '+b.kind)
     small.set(vertices.subarray(i*stride,i*stride+stride),k*stride)
   }
   const a=encoder.encodeVertexBuffer(small,n,stride),c=encoder.encodeIndexBuffer(new Uint8Array(index.buffer),index.length,4)
   b.count=n;b.triangles=index.length/3;b.bytes=[a.length,c.length]
   chunks.push(a,c)
 }
 header.parts=header.parts.filter(b=>b.kind!=='cypress')
 const data=gzipSync(Buffer.concat([Buffer.from(JSON.stringify(header)+'\n'),...chunks]),{level:8})
 writeFileSync('public/scale/'+name+'.bin',data)
 console.log(name,total,'→',header.parts.reduce((a,b)=>a+b.triangles,0),data.length)
}
