import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack} from '../src/decode.js'

// Measure the geometry shipped to the browser. Intersect the front row
// with a horizontal plane and project each cross-section onto the x axis.
function sections(parts,y){
 const hits=[]
 for(const {pos,index} of parts){
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     if(pos[a+2]<181&&pos[b+2]<181&&pos[c+2]<181)continue
     let lo=Infinity,hi=-Infinity
     const edge=(u,v)=>{
       const p=pos[u+1],q=pos[v+1]
       if((p<y)===(q<y))return
       const t=(y-p)/(q-p),x=pos[u]+(pos[v]-pos[u])*t
       if(Math.abs(x)<83.3&&pos[u+2]+(pos[v+2]-pos[u+2])*t>181){
         lo=Math.min(lo,x)
         hi=Math.max(hi,x)
       }
     }
     edge(a,b)
     edge(b,c)
     edge(c,a)
     if(lo<hi)hits.push([lo,hi])
   }
 }
 const shafts=[]
 for(const [x,end] of hits.sort((a,b)=>a[0]-b[0])){
   const last=shafts.at(-1)
   if(!last||x>last[1]+.01)shafts.push([x,end])
   else last[1]=Math.max(end,last[1])
 }
 return shafts
}

// Find the paved floor and lintel at the centre of each open bay.
function opening(parts,x,z){
 let floor=-Infinity,ceiling=Infinity
 for(const {pos,index} of parts){
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     if(z>Math.max(pos[a+2],pos[b+2],pos[c+2])||z<Math.min(pos[a+2],pos[b+2],pos[c+2]))continue
     const u=pos[b]-pos[a],v=pos[b+2]-pos[a+2],s=pos[c]-pos[a],t=pos[c+2]-pos[a+2]
     const det=u*t-v*s
     if(!det)continue
     const dx=x-pos[a],dz=z-pos[a+2]
     const p=(dx*t-dz*s)/det,q=(u*dz-v*dx)/det
     if(p<0||q<0||p+q>1)continue
     const y=(1-p-q)*pos[a+1]+p*pos[b+1]+q*pos[c+1]
     if(y<24)floor=Math.max(floor,y)
     else ceiling=Math.min(ceiling,y)
   }
 }
 return {floor,ceiling}
}

for(const folder of ['models','scale']){
 test(folder+' Volkshalle has seventeen pairs of three-metre columns',async()=>{
   const parts=await unpack(readFileSync('public/'+folder+'/volkshalle.bin'),true)
   for(const y of [14,30]){
     const shafts=sections(parts,y)
     assert.equal(shafts.length,34,'shaft count at y='+y)
     shafts.forEach(([left,right],i)=>{
       const axis=9.9*(Math.floor(i/2)-8)+(i%2?2.03:-2.03)
       assert.ok(Math.abs((left+right)*.5-axis)<.12,'pair alignment at '+axis)
       assert.ok(Math.abs(right-left-3)<.32,'diameter at '+axis)
     })
   }
   if(folder==='models')for(let j=-8;j<8;j++){
     const {floor,ceiling}=opening(parts,9.9*(j+.5),185.13)
     assert.ok(Math.abs(floor-9)<.01,'top step at bay '+j)
     assert.ok(Math.abs(ceiling-floor-30)<.012,'clear height at bay '+j)
   }
 })
}
