// Boullée's perspective and section disagree on access to the terraces.
// Use a circular approach and interrupt the inner ring with two curved ramps.
import {grove} from '../grove.js'
import * as T from 'three'
import {studio,tau} from './monumental.js'
export function build({mat}){
 const {root,mesh,paint,box,disk,round,grid,stair,rand,beam,gate,group}=studio(mat,1784)
 const shell=paint(0xd3c7b2,'shell'),stone=paint(0xccc0a9,'limestone'),edge=paint(0xe4d9c4,'marble')
 const trim=paint(0x938673),dark=paint(0x242422,'plain'),bronze=paint(0x584433,'bronze'),bark=paint(0x443121,'wood')
 const {sin,cos,sqrt,abs,PI}=Math
 const polar=(a,y,r)=>[r*sin(a),y,r*cos(a)]
 const base=9
 disk(0,.75,126,stone,240)
 disk(.75,base,124,stone,240)
 for(const [y,w,r,m] of [[1,.3,124.7,edge],[7.8,.45,124.35,trim],[8.5,.5,125,edge],[9,.42,125.5,stone]]){
   disk(y-w,y,r,m,240)
 }
 // Carry the straight flight to a chord on the curved cornice. A small
 // overrun at the corners beds the full width of the landing into the drum.
 const lip=125.55,foot=143.5,run=foot-lip
 box(root,0,4.51,(lip+123.85)/2,36.8,9.02,lip-123.85,stone)
 stair(root,0,lip,0,base,34,run,54,edge)
 for(const s of [-1,1]){
   const x=s*17.7
   for(let j=0;j<18;j++){
     const h=9*(1-j/18)
     box(root,x,h/2,lip+run*(j+.5)/18,1.4,h,run/18,stone)
   }
   beam(root,[x,9.8,lip],[x,.8,foot],1.34,edge,1.6)
   box(root,x,.68,foot,1.95,1.36,1.9,stone)
 }
 // In the 1784 exterior view the dark semicircle springs from the walk.
 // Give the passage a level floor at the terrace datum on both approaches.
 const R=110,phi=Math.asin(9/R),radius=7.6
 const outer=(u,v)=>polar(phi+(PI-2*phi)*u,9+17*v,R)
 for(const a of [0,PI]){
   const face=group(root,a)
   grid(face,stone,240,6,outer)
   grid(face,edge,120,4,(u,v)=>polar(phi+(PI-2*phi)*u,26,R-110*v))
   grid(face,stone,12,3,(u,v)=>polar(phi*(2*u-1),26,R-110*v))
   const arch=(angle,r,offset=0)=>{
     const x=r*cos(angle)
     return [x,base+r*sin(angle),sqrt(R*R-x*x)+offset]
   }
   // Return the spandrels to the exact upper corners of the cutout.
   const cut=Math.atan2(17,9),angles=[0,cut,PI-cut,PI]
   for(let j=0;j<3;j++)grid(face,stone,32,5,(u,v)=>{
     const t=angles[j]+(angles[j+1]-angles[j])*u
     const outside=1/Math.max(abs(cos(t))/9,sin(t)/17)
     return arch(t,radius+(outside-radius)*v)
   },true)
   grid(face,trim,96,10,(u,v)=>arch(PI*u,radius,-16*v))
   mesh(face,new T.CircleGeometry(radius+.02,96,0,PI),dark,0,base,94.1)
   // Form mouldings against the curved wall instead of hanging flat
   // rings in front of it. The tunnel ribs terminate at the paving.
   for(const [r,d] of [[radius+.09,.135],[radius+.69,.115]]){
     grid(face,edge,96,8,(u,v)=>arch(PI*u,r+d*cos(v*PI),d*sin(v*PI)))
   }
   for(let i=0;i<48;i++){
     grid(face,i%3===0?trim:stone,2,1,(u,v)=>{
       const t=(i+.014+.972*u)*PI/48
       return arch(t,radius+.18+.47*v,.063)
     },true)
   }
   for(let i=0;i<9;i++){
     mesh(face,new T.TorusGeometry(radius-.016,.044,6,96,PI),stone,0,base,109.5-i*1.75)
   }
 }
 // Courses and cornice, with recessed intervals underneath the ledge.
 for(const [y,h,r,m] of [[24.2,.4,110.16,edge],[25.45,.38,110.5,trim],[25.86,.3,110.9,edge]]){
   disk(y-h,y,r,m,240)
 }
 for(let i=0;i<260;i++){
   const a=i*tau/260
   box(root,...polar(a,24.78,110.12),1.05,.82,.65,stone).rotation.y=a
 }
 const ramp=a=>{
   const x=Math.min(1,abs(a-PI)/.84)
   return 26.05+22*(1-Math.sqrt(1-x*x))
 }
 const point=(u,y,r)=>polar(u*tau+PI,y,r)
 grid(root,stone,320,7,(u,v)=>point(u,26+(ramp(u*tau)-26)*v,92))
 grid(root,edge,320,5,(u,v)=>point(u,ramp(u*tau),92-12*v))
 grid(root,trim,320,7,(u,v)=>point(u,26+(ramp(u*tau)-26)*v,80),true)
 for(const [a,b,r,m] of [[-.45,0,92.4,trim],[0,.55,92.6,stone],[.55,.81,92.7,edge],[0,.81,80,stone]]){
   grid(root,m,320,1,(u,v)=>point(u,ramp(u*tau)+a+(b-a)*v,r),r===80)
   grid(root,edge,320,1,(u,v)=>point(u,ramp(u*tau)+b,r+(r===80?1.1:-1.1)*v),r===80)
 }
 // Each aperture is a genuine depression in the sphere, with a bevel,
 // a dark throat and a cap. Keep normals radial on the curved outer face.
 const verts=[],normals=[],indices=[]
 const unit=(u,v)=>polar(u*tau,sin(v*PI/2),cos(v*PI/2))
 function vertex(n){
   const index=verts.length/3
   verts.push(75*n[0],75*(1+n[1]),75*n[2]);normals.push(...n)
   return index
 }
 const N=288,M=104
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++)vertex(unit(i/N,(j-35)/69))
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
   const a=j*(N+1)+i,b=a+1,c=b+N+1,d=c-1
   if(j<36||j>96||rand()>.051*cos((j-35)*PI/138)){
     indices.push(a,b,d,b,c,d);continue
   }
   const U=(i+.31+.38*rand())/N,V=(j-35+.31+.38*rand())/69,r=.055+.094*rand()
   const dir=new T.Vector3(...unit(U,V)),east=new T.Vector3(cos(U*tau),0,-sin(U*tau))
   const up=dir.clone().cross(east)
   const p=(t,w,R)=>dir.clone().multiplyScalar(R).addScaledVector(east,w*cos(t)).addScaledVector(up,w*sin(t))
   const id=[]
   for(let k=0;k<12;k++)id.push(vertex(p((k/12-.375)*tau,r,75).normalize().toArray()))
   const corners=[a,b,c,d]
   for(let k=0;k<4;k++){
     const start=3*k
     for(let h=0;h<3;h++)indices.push(corners[k],id[(start+h+1)%12],id[start+h])
     indices.push(corners[k],corners[(k+1)%4],id[(start+3)%12])
   }
   grid(root,trim,12,1,(u,v)=>{
     const xyz=p((u-.375)*tau,r*(1-v*.63),75-v*.42)
     return [xyz.x,xyz.y+75,xyz.z]
   })
   const cap=mesh(root,new T.CircleGeometry(r*.63,10),dark,0,75,0)
   cap.position.addScaledVector(dir,74.71)
   cap.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir)
 }
 const skin=new T.BufferGeometry()
 skin.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 skin.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 skin.setIndex(indices);mesh(root,skin,shell,0,0,0)

 // Double rows on the two ornamental terraces. Uneven whorls and
 // individual terminal sprays avoid the old repeated conical silhouettes.
 const foliage=[0x435348,0x59674a,0x3d5141,0x33463b,0x474f38].map(c=>paint(c,'foliage'))
 // Only the still plates and miniatures consume these silhouettes. The
 // interactive viewer instances five different crowns of folded cypress sprays.
 for(const {x,y,z,h,r,angle,shape} of grove()){
   round(root,x,z,y,y+h*.81,.15,bark,10,.042)
   const radii=[.26,.87,1,.87,.68,.42,.02]
   grid(root,foliage[shape],8,6,(u,v,i,j)=>{
     const a=angle+u*tau
     const q=r*radii[j]*(.82+.2*cos(5*a+v*31))
     return [x+q*sin(a),y+h*(.096+.92*v),z+q*cos(a)]
   })
 }
 // Landing and the small high doorway in the drawings.
 gate(root,0,26.03,59.65,2.65,3.43,bronze,edge,dark,5)
 for(const s of [-1,1])box(root,s*1.57,27.85,58.5,.43,3.6,3.56,edge)
 box(root,0,29.72,59.7,3.92,.45,1.58,edge)
 for(let i=0;i<3;i++)box(root,0,26.02,60.8+.4*i,3.8+.58*i,.24-.05*i,.7,stone)
 return root
}
