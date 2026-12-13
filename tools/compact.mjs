// The mineral, alloy and glass shaders sample in metres. Omit unused
// artist UVs on those meshes and weld only byte-identical rendered vertices.
// Preserve every face, all hard normals, colours, visibility and true UV seams.
import {MeshoptEncoder as encoder} from 'meshoptimizer/encoder'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {sites} from '../src/sites.js'
import assert from 'node:assert/strict'
await Promise.all([encoder.ready,decoder.ready])
for(const id of process.argv.length>2?process.argv.slice(2):sites.map(s=>s.id)){
 const file='public/models/'+id+'.bin',raw=gunzipSync(readFileSync(file))
 let offset=raw.indexOf(10)+1
 const head=JSON.parse(raw.subarray(0,offset)),chunks=[]
 delete head.trace
 const input=head.stride??16
 let removed=0,total=0
 const mapped=k=>['tile','cypress','twill'].includes(k)||k.startsWith('visitor-')
 const stride=head.parts.some(p=>mapped(p.kind))?16:12
 assert.ok(input>=stride)
 head.stride=stride
 for(const part of head.parts){
   const {count,triangles,bytes:[a,b]}=part
   const bytes=new Uint8Array(count*input),indices=new Uint32Array(triangles*3)
   decoder.decodeVertexBuffer(bytes,count,input,raw.subarray(offset,offset+a))
   decoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,raw.subarray(offset+a,offset+a+b))
   offset+=a+b
   const mask=2**Math.ceil(Math.log2(Math.max(4,count*1.65)))-1
   const table=new Uint32Array(mask+1),remap=new Uint32Array(count)
   const out=new Uint8Array(count*stride),words=new Uint32Array(out.buffer)
   const keep=mapped(part.kind),n=stride/4
   let size=0
   for(let i=0;i<count;i++){
     const v=size*n,p=size*stride,q=i*input
     if(keep)out.set(bytes.subarray(q,q+input),p)
     else for(let j=0;j<6;j++){
       out[p+j]=bytes[q+j];out[p+stride-6+j]=bytes[q+input-6+j]
     }
     let h=2166136261
     for(let j=0;j<n;j++)h=Math.imul(h^words[v+j],16777619)
     h=(h^(h>>>16))&mask
     while(table[h]){
       const t=(table[h]-1)*n
       if(words[t]===words[v]&&words[t+1]===words[v+1]&&words[t+2]===words[v+2]&&(n===3||words[t+3]===words[v+3]))break
       h=(h+1)&mask
     }
     if(!table[h])table[h]=++size
     remap[i]=table[h]-1
   }
   for(let j=0;j<indices.length;j++)indices[j]=remap[indices[j]]
   const A=encoder.encodeVertexBuffer(out.subarray(0,size*stride),size,stride)
   const B=encoder.encodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4)
   part.bytes=[A.length,B.length];part.count=size;chunks.push(A,B)
   removed+=count-size;total+=count
 }
 assert.equal(offset,raw.length)
 console.log(id,total,removed,'duplicates',stride,'byte stride')
 writeFileSync(file,gzipSync(Buffer.concat([Buffer.from(JSON.stringify(head)+'\n'),...chunks]),{level:7}))
}