// Common construction tools for the large memorials. Heights in metres, +z out.
import * as T from 'three'
import {workshop,tau} from './workshop.js'

export {tau}
export function studio(mat,seed){
 const work=workshop(mat,seed)
 const {mesh,group,box,root}=work
 const paint=(hex,kind='stone',opts={})=>mat(kind,hex,1,opts)
 const round=(g,x,z,lo,hi,r,m,n=80,top=r)=>work.cylinder(g,x,(lo+hi)*.5,z,r,hi-lo,m,n,top)
 const disk=(lo,hi,r,m,n=128,top=r)=>round(root,0,0,lo,hi,r,m,n,top)
 function ring(g,n,r,f,offset=0){
   for(let i=0;i<n;i++){
     const a=offset+i*tau/n
     f(group(g,a,r*Math.cos(a),r*Math.sin(a)),i,a)
   }
 }
 function lathe(g,x,y,z,pts,m,n=64){
   return mesh(g,new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),n),m,x,y,z)
 }
 function ellipsoid(g,x,y,z,rx,ry,rz,m,n=16,k=10){
   const part=mesh(g,new T.SphereGeometry(1,n,k),m,x,y,z)
   part.scale.set(rx,ry,rz)
   return part
 }
 function beam(g,a,b,w,m,d=w){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a))
   const p=box(g,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,v.length(),d,m)
   p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   return p
 }
 function grid(g,m,N,M,point,flip=false){
   const v=[],t=[]
   for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
     v.push(...point(i/N,j/M,i,j))
     if(i&&j){
       const c=j*(N+1)+i,d=c-1,b=c-N-1,a=b-1
       if(flip)t.push(a,c,b,a,d,c)
       else t.push(a,b,c,a,c,d)
     }
   }
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(v,3))
   shape.setIndex(t)
   shape.computeVertexNormals()
   return mesh(g,shape,m,0,0,0)
 }
 // Continuous flights with stepped profiles, thin projecting nosings and
 // no hidden full-height faces between risers.
 function stair(g,x,z,lo,hi,width,run,count,m){
   const rise=(hi-lo)/count,going=run/count
   // A bevel joins each tread and riser. An overhanging lip with a
   // parallel surface beneath it aliases badly in a ground-level view.
   const profile=[]
   for(let j=0;j<count;j++){
     const h=hi-j*rise,p=z+j*going,q=p+going,n=Math.min(.029,rise*.18)
     if(!j)profile.push([p,h])
     profile.push([q-n,h],[q,h-n],[q,h-rise])
   }
   for(let j=1;j<profile.length;j++){
     const [za,ya]=profile[j-1],[zb,yb]=profile[j]
     grid(g,m,1,1,(u,v)=>[x+(u-.5)*width,ya+(yb-ya)*v,za+(zb-za)*v],true)
   }
   for(const sign of [-1,1]){
     grid(g,m,count,2,(u,v,i)=>[x+sign*width*.5,lo+v*rise*(count-i),z+u*run],sign===1)
     for(let j=0;j<count;j++){
       const y=hi-j*rise
       const edge=Math.min(.029,rise*.18)
       const part=(a,b)=>grid(g,m,1,1,(t,v)=>{
         const u=a+(b-a)*t
         return [x+sign*width*.5,y-u*rise*(1-v)-v*Math.max(0,(u-1)*going+edge),z+going*(j+u)]
       },sign===1)
       part(0,1-edge/going)
       part(1-edge/going,1)
     }
   }
 }
 function tube(g,from,to,r,m,n=8,r2=r){
   const v=new T.Vector3(...to).sub(new T.Vector3(...from))
   const p=mesh(g,new T.CylinderGeometry(r2,r,v.length(),n),m,...from)
   p.position.addScaledVector(v,.5)
   p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   return p
 }
 function gate(g,x,y,z,w,h,leaf,trim,frame,panels=4){
   // Deep jambs, paired door leaves, moulded panels and pulls.
   const t=Math.min(.22,w*.048),b=t*.47
   box(g,x,y+h*.5,z,w,h,.25,frame)
   for(const s of [-1,1]){
     const X=x+s*w*.241
     box(g,X,y+h*.495,z+.15,w*.47,h*.974,.21,leaf)
     box(g,x+s*(w+t)/2,y+h*.5,z+.15,t,h,.7,trim)
     for(let j=0;j<panels;j++){
       const ph=(h-.27)/panels,pw=w*.47-2*t,py=y+.135+ph*(j+.5)
       box(g,X,py,z+.26,pw,ph-.16,.14,frame)
       box(g,X,py,z+.35,pw-b*2,ph-.16-b*2,.09,leaf)
     }
     const xp=x+s*.15
     for(let k=0;k<2;k++)box(g,xp,y+.92+k*.6,z+.4,.06,.063,.32,trim)
     tube(g,[xp,y+.83,z+.57],[xp,y+1.61,z+.57],.044,trim)
   }
   box(g,x,y+h+t*.5,z+.15,w+2*t,t,.73,trim)
 }
 return {tube,gate,...work,paint,round,disk,ring,lathe,ellipsoid,beam,grid,stair}
}
