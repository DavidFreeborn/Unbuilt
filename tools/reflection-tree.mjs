// Store a spatial ordering of original face IDs. The worker expands it
// using the same quantised positions and vertex colours as the visible mesh.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {unpack} from '../src/decode.js'
import {sites} from '../src/sites.js'
const blank=()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
function add(box,t){
 for(let j=0;j<3;j++){
   if(t[j]<box[j])box[j]=t[j]
   if(t[j+3]>box[j+3])box[j+3]=t[j+3]
 }
}
function area(b){
 const x=b[3]-b[0],y=b[4]-b[1],z=b[5]-b[2]
 return x*(y+z)+y*z
}
// A hard-edged window reveal is often two unequal triangles. Cutting by
// triangle area alone leaves triangular holes in the reflected return.
// Keep isolated faces (including bevels and mitred quads) together.
function islands(index,n){
 const parent=new Uint32Array(n)
 for(let i=0;i<n;i++)parent[i]=i
 function root(i){
   while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
   return i
 }
 for(let i=0;i<index.length;i+=3){
   const a=root(index[i])
   parent[root(index[i+1])]=a
   parent[root(index[i+2])]=a
 }
 for(let i=0;i<n;i++)parent[i]=root(i)
 return parent
}
function tree(parts,limit){
 const items=[]
 let surface=0
 for(const [part,{kind,index,pos:p}] of parts.entries()){
   if(['glass','curtain','water','jet','foliage'].includes(kind))continue
   const groups=islands(index,p.length/3)
   const begin=items.length,areas=new Float64Array(groups.length),counts=new Uint32Array(groups.length)
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2]
     const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2]
     const weight=Math.sqrt((v*z-w*y)**2+(w*x-u*z)**2+(u*y-v*x)**2)
     if(weight<.0001)continue
     const t=blank()
     for(let j=0;j<3;j++){
       t[j]=Math.min(p[a+j],p[b+j],p[c+j])
       t[j+3]=Math.max(p[a+j],p[b+j],p[c+j])
       t[j+6]=(t[j]+t[j+3])*.5
     }
     surface+=weight
     t[9]=(part<<21)+i/3;t[10]=weight
     const island=groups[index[i]]
     t[11]=island
     areas[island]+=weight
     counts[island]++
     items.push(t)
   }
   for(let i=begin;i<items.length;i++){
     const t=items[i],key=t[11]
     const small=counts[key]<=8
     t[11]=small?areas[key]/counts[key]:t[10]
     t[12]=small?key+part*16777216:-1-t[9]
   }
 }
 items.sort((a,b)=>b[11]-a[11]||a[12]-b[12])
 let end=Math.min(items.length,limit)
 while(end<items.length&&items[end][12]===items[end-1][12])end++
 items.length=end
 const order=[]
 let nodes=0,prev=0
 function visit(faces,depth){
   nodes++
   if(faces.length<=5){
     order.push(faces.length)
     for(const t of faces){
       const delta=t[9]-prev
       prev=t[9]
       let u=((delta<<1)^(delta>>31))>>>0
       while(u>=128){order.push((u&127)|128);u>>>=7}
       order.push(u)
     }
     return
   }
   order.push(0)
   // Binned surface area heuristic. Penalise paths through overlapping
   // branches, especially common on trusses and enclosing return walls.
   let best=Infinity,axis,split
   const bins=10
   for(let j=6;j<9;j++){
     let lo=Infinity,hi=-Infinity
     for(const t of faces){lo=Math.min(lo,t[j]);hi=Math.max(hi,t[j])}
     if(hi-lo<.001)continue
     const step=(hi-lo)/bins
     const groups=Array.from({length:bins},blank),counts=new Uint32Array(bins)
     for(const t of faces){
       const b=Math.min(bins-1,Math.floor((t[j]-lo)/step))
       add(groups[b],t);counts[b]++
     }
     const left=blank(),right=blank(),cost=[]
     let n=0
     for(let k=0;k<bins-1;k++){n+=counts[k];add(left,groups[k]);cost[k]=n*area(left)}
     n=0
     for(let k=bins-1;k>0;k--){
       n+=counts[k];add(right,groups[k])
       const v=n*area(right)+cost[k-1]
       if(v<best){best=v;axis=j;split=lo+step*k}
     }
   }
   let a=[],b=[]
   if(depth<38&&axis)for(const t of faces)(t[axis]<split?a:b).push(t)
   if(!a.length||!b.length){a=faces.slice(0,faces.length>>1);b=faces.slice(a.length)}
   visit(a,depth+1);visit(b,depth+1)
 }
 visit(items,0)
 const coverage=items.reduce((s,t)=>s+t[10],0)/surface
 return {n:items.length,nodes,coverage,order:Buffer.from(order).toString('base64')}
}
for(const id of process.argv.length>2?process.argv.slice(2):sites.map(s=>s.id)){
 const file='public/models/'+id+'.bin',bytes=readFileSync(file)
 const raw=gunzipSync(bytes),start=raw.indexOf(10)+1,meta=JSON.parse(raw.subarray(0,start))
 if(!meta.parts.some(t=>['glass','curtain'].includes(t.kind)))continue
 meta.trace=tree(await unpack(bytes,true),id==='tatlin'?90500:65000)
 console.log(id,meta.trace.n,(100*meta.trace.coverage).toFixed(1)+'% of opaque area')
 writeFileSync(file,gzipSync(Buffer.concat([Buffer.from(JSON.stringify(meta)+'\n'),raw.subarray(start)]),{level:7}))
}
