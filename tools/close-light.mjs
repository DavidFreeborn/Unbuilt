// A second visibility pass around the sculptures. At the scale of a
// 400 m building a crease in a hand or a cast eyelid covers a fraction
// of a texel. Work in a smaller domain and taper the correction to zero
// at the edge. The extra shading is baked once and costs no frame time.
import {bakeLight} from './occlusion.mjs'
const centres={
 soviets:[[0,371,0,78],[0,404,1,14],[0,407,53,11],[-4,357,-21,16]],
 benard:[[0,62.1,0,9.1]],
 crescent:[[0,58.4,26.45,7.9]],
 hassan:[[0,2.75,57,1.76],[41,2.75,-33,1.76],[-41,2.75,-33,1.76]]
}
export function sculptureLight(name,list){
 for(const [x,y,z,r] of centres[name]||[]){
   const parts=[]
   for(const source of list){
     if(['glass','jet','water'].includes(source.kind))continue
     const {pos,normal,index}=source,map=new Uint32Array(pos.length/3),keep=[],fade=[]
     for(let i=0;i<pos.length;i+=3){
       const d=(pos[i]-x)**2+(pos[i+1]-y)**2+(pos[i+2]-z)**2
       if(d>=r*r)continue
       map[i/3]=keep.push(i)
       fade.push(Math.min(1,4*(1-Math.sqrt(d)/r)))
     }
     if(!keep.length)continue
     const faces=[]
     for(let i=0;i<index.length;i+=3){
       const a=map[index[i]],b=map[index[i+1]],c=map[index[i+2]]
       if(a&&b&&c)faces.push(a-1,b-1,c-1)
     }
     if(!faces.length)continue
     const select=data=>Float32Array.from({length:keep.length*3},(_,i)=>data[keep[Math.floor(i/3)]+i%3])
     parts.push({source,keep,fade,pos:select(pos),normal:select(normal),rgb:new Float32Array(keep.length*3).fill(1),index:Uint32Array.from(faces)})
   }
   bakeLight(parts,r*2,{x,y,z},40)
   for(const {source,keep,fade,rgb} of parts){
     for(let i=0;i<keep.length;i++){
       const weight=fade[i]*(r>40?.32:.62)
       const a=1+weight*(rgb[i*3]-.84)
       for(let j=0;j<3;j++)source.rgb[keep[i]+j]*=a
     }
   }
 }
}
const cache=new WeakMap()
export function carvedLight(g){
 if(!g.index||!/^carved |^cut (mask|flower|jamb)|^jamb /.test(g.name))return
 if(!cache.has(g)){
   const {position,normal}=g.attributes
   const b={pos:position.array,normal:normal.array,index:g.index.array,rgb:new Float32Array(position.count*3).fill(1)}
   g.computeBoundingSphere()
   const sphere=g.boundingSphere
   bakeLight([b],sphere.radius*2,sphere.center,40)
   cache.set(g,b.rgb)
 }
 return cache.get(g)
}
