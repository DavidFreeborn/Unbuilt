import * as T from 'three'
import {workshop} from './workshop.js'

export const {cos,sin,sqrt,PI}=Math
export const tau=2*PI
export const radial=(a,y,r)=>[r*sin(a),y,r*cos(a)]
export const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// Local coordinates in metres. Keep thin projecting details as solid pieces
// and retain hard edges at construction joints in the cast surfaces.
export function studio(mat,seed){
 const w=workshop(mat,seed)
 const paint=(c,k='concrete')=>mat(k,c,1)
 const white=paint(0xe4e1d7),pale=paint(0xd1cfc3),concrete=paint(0xb6b4a9)
 const dark=paint(0x273938,'metal'),bronze=paint(0x846847,'bronze'),steel=paint(0x495556,'metal')
 const glass=paint(0x55717a,'glass'),light=paint(0x829497,'glass'),deep=paint(0x374a50,'glass')
 const v=p=>new T.Vector3(...p)
 function strut(g,p,q,r,m,n=8,r2=r){
   const a=v(p),b=v(q),mid=a.clone().lerp(b,.5)
   const obj=w.cylinder(g,...mid.toArray(),r,a.distanceTo(b),m,n,r2)
   obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
   return obj
 }
 function strand(g,pts,r,m,n=6){
   const curve=new T.CatmullRomCurve3(pts.map(v))
   return w.mesh(g,new T.TubeGeometry(curve,pts.length*2,r,n,false),m,0,0,0)
 }
 // Collected in one buffer per surface group, with flat shading on each facet.
 function shell(g){
   const parts=new Map()
   function face(m,a,b,c,d){
     const k=m.userData.kind
     if(!parts.has(k))parts.set(k,{pos:[],rgb:[],index:[]})
     const {pos,rgb,index}=parts.get(k),i=pos.length/3
     index.push(i,i+1,i+2)
     if(d)index.push(i+2,i+3,i)
     for(const p of (d?[a,b,c,d]:[a,b,c])){
       pos.push(...p)
       rgb.push(m.color.r,m.color.g,m.color.b)
     }
   }
   function close(){
     for(const [k,{pos,rgb,index}] of parts){
       const b=new T.BufferGeometry()
       b.setAttribute('position',new T.Float32BufferAttribute(pos,3))
       b.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
       b.setIndex(index)
       b.computeVertexNormals()
       w.mesh(g,b,paint(0xffffff,k),0,0,0)
     }
   }
   return {face,close}
 }
 // A recessed assembly with independent panes, mullions, sill and jambs.
 function glazing(g,x,y,z,width,h,cols,rows,metal=steel,tint=null,b=.075,d=.16){
   const dx=(width-b)/cols,dy=(h-b)/rows
   const left=x-width/2+b/2,lo=y-h/2+b/2
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const m=tint||[deep,glass,glass,glass,light][Math.floor(w.rand()*5)]
     w.box(g,left+(i+.5)*dx,lo+(j+.5)*dy,z-.014,dx-b*.68,dy-b*.68,.05,m)
   }
   for(let i=0;i<=cols;i++)w.box(g,left+i*dx,y,z,b,h,d,metal)
   for(let i=0;i<=rows;i++)w.box(g,x,lo+i*dy,z,width-2*b,b,d*.84,metal)
   w.box(g,x,lo-.03,z+.04,width-.02,.054,d+.12,metal)
 }
 function rail(g,x,y,z,W,H=1.07,m=steel,space=1.6){
   const n=Math.ceil(W/space)
   for(let i=0;i<=n;i++)w.box(g,x+W*(i/n-.5),y+H*.5,z,.057,H,.055,m)
   w.box(g,x,y+H,z,W+.08,.065,.075,m)
   for(const t of [.18,.46,.73])w.box(g,x,y+H*t,z,W,.025,.03,m)
 }
 function balcony(g,x,y,z,W,D,m=pale){
   w.box(g,x,y-.105,z+D/2,W,.21,D,m)
   rail(g,x,y,z+D-.07,W-.13)
   for(const s of [-1,1])rail(w.group(g,PI/2,z+D/2,x+s*(W/2-.07)),0,y,0,D-.08)
 }
 return {...w,glazing,rail,balcony,paint,white,pale,concrete,dark,bronze,steel,glass,light,deep,strut,strand,shell}
}
