import * as T from 'three'
import {tau,cos,sin} from './modernism.js'

// Continuous sections for metalwork, turned profiles and drapery. Adjacent
// rings share vertices across the wrap. Sections can be rolled, tilted or
// scalloped locally. All coordinates are relative to the supplied parent.
export function casting({mesh,group,strand}){
 function wrap(g,m,n,h,P,flip=false,caps=false){
   const pos=[],idx=[]
   for(let j=0;j<=h;j++){
     for(let i=0;i<n;i++){
       pos.push(...P(i*tau/n,j/h,j,i))
       if(j===h)continue
       const a=j*n+i,b=j*n+(i+1)%n
       if(flip)idx.push(a,b+n,b,a,a+n,b+n)
       else idx.push(a,b,b+n,a,b+n,a+n)
     }
   }
   if(caps)for(const row of [0,h]){
     const start=pos.length/3
     for(let i=0;i<n;i++){
       const a=3*(n*row+i)
       pos.push(pos[a],pos[a+1],pos[a+2])
     }
     for(let i=1;i<n-1;i++){
       if((row===h)!==flip)idx.push(start,start+i,start+i+1)
       else idx.push(start,start+i+1,start+i)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setIndex(idx)
   geo.computeVertexNormals()
   return mesh(g,geo,m,0,0,0)
 }
 function lathe(g,m,rows,n=48,x=0,z=0){
   const geo=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),n)
   return mesh(g,geo,m,x,0,z)
 }
 function egg(g,m,x,y,z,w,h,d,n=18){
   const geo=new T.SphereGeometry(1,n,Math.floor(n*.73))
   const ob=mesh(g,geo,m,x,y,z)
   ob.scale.set(w,h,d)
   return ob
 }
 // Height, centre x and z, radii in x and z. Cubic interpolation follows
 // the changing cloth circumference, bend and weight of a figure.
 const section=(rows,t)=>{
   const k=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(k)),u=k-i
   const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(i+2,rows.length-1)]
   return b.map((x,j)=>x+u*.5*(c[j]-a[j]+u*(2*a[j]-5*x+4*c[j]-d[j]+u*(3*(x-c[j])+d[j]-a[j]))))
 }
 function loft(g,m,rows,n=32,steps=3,F){
   return wrap(g,m,n,(rows.length-1)*steps,(a,t)=>{
     const [y,x,z,w,d]=section(rows,t)
     const [r,dy=0]=F?F(a,t,y):[1]
     return [x+w*r*sin(a),y+dy,z+d*r*cos(a)]
   },false,true)
 }
 function sweep(g,m,profile,n=12,steps=2,F){
   const curve=new T.CatmullRomCurve3(profile.map(p=>new T.Vector3(...p)))
   const length=(profile.length-1)*steps
   const frames=curve.computeFrenetFrames(length,false)
   return wrap(g,m,n,length,(a,t,j)=>{
     const k=curve.getUtoTmapping(t),p=curve.getPoint(k)
     const [,,,r,d=r]=section(profile,k)
     const f=F?F(a,t):1
     return p.addScaledVector(frames.normals[j],r*f*sin(a)).addScaledVector(frames.binormals[j],d*f*cos(a)).toArray()
   },true,true)
 }
 const beading=(g,m,x,y,z,r,t,n=32,sides=8)=>mesh(g,new T.TorusGeometry(r,t,sides,n),m,x,y,z)
 return {wrap,lathe,egg,loft,sweep,beading,section}
}
