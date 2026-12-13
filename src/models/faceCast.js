import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {casting} from './ornament.js'

const {sin,cos,sqrt,exp,abs,PI}=Math, tau=PI*2
const bell=(x,r)=>exp(-(x*x)/(r*r))

// Subdivide the anatomical base before modelling the expression. The
// boundary rule also keeps the parting line where the two lips meet.
export function smooth(p,f){
 const adjacent=p.map(()=>new Set()),opposite=new Map(),index=[]
 const q=p.slice()
 function edge(i,j,k){
   const key=Math.min(i,j)*p.length+Math.max(i,j)
   adjacent[i].add(j)
   adjacent[j].add(i)
   let e=opposite.get(key)
   if(!e){
     e={i,j,k,n:q.length}
     opposite.set(key,e)
     q.push(p[i].clone().lerp(p[j],.5))
   }else{
     q[e.n].multiplyScalar(.75).addScaledVector(p[k],.125).addScaledVector(p[e.k],.125)
     e.joined=true
   }
   return e.n
 }
 for(let t=0;t<f.length;t+=3){
   const a=f[t],b=f[t+1],c=f[t+2],u=edge(a,b,c),v=edge(b,c,a),w=edge(c,a,b)
   index.push(a,u,w,b,v,u,c,w,v,u,v,w)
 }
 const boundary=p.map(()=>[])
 for(const e of opposite.values())if(!e.joined){
   boundary[e.i].push(e.j)
   boundary[e.j].push(e.i)
 }
 for(let i=0;i<p.length;i++){
   if(!adjacent[i].size)continue
   const limit=boundary[i].length===2
   const neighbours=limit?boundary[i]:[...adjacent[i]]
   const n=neighbours.length,r=limit?.125:n===3?.1875:.375/n
   q[i]=p[i].clone().multiplyScalar(1-n*r)
   for(const j of neighbours)q[i].addScaledVector(p[j],r)
 }
 return [q,index]
}

export function face(w,head,{skin,hem,ochre,braid,hair,rim,bronze}){
 const {egg,sweep,wrap,beading}=casting(w)
 const {mesh,group,paint,strand}=w
 // Local millimetres, measured from the centre of the head at eye level.
 const g=group(head)
 g.scale.setScalar(.001)
 const deep=paint(0x4f3524,'bronze')
 const {v,f}=JSON.parse(gunzipSync(readFileSync(new URL('statue-head.json.gz',import.meta.url))))
 let [p,index]=smooth(Array.from({length:v.length/3},(_,i)=>new T.Vector3(...v.slice(i*3,i*3+3)).multiplyScalar(.0102)),f)
 ;[p,index]=smooth(p,index)
 // Lift the cheeks and corners of the mouth. Press the lip seam closed
 // around the warmer cast in the recess.
 for(const pos of p){
   const {x,y,z}=pos,X=abs(x)
   // Taper the neck below the mandible into the coat. Adjust this patch
   // in the coordinate system of the shoulders so the clavicles are
   // independent of the turn of the head.
   if(y< -70){
     const ease=Math.min(1,Math.max(0,(-y-74-39*bell(z-84,33))/64))
     const k=ease*ease*(3-2*ease)
     const q=pos.clone().applyEuler(head.rotation)
     const u=q.x-2,v=q.z+10,r=Math.max(.001,Math.hypot(u,v))
     const h=Math.max(0,(-y-146)/43)
     const radius=53+4*h
     q.x=q.x+(u*radius/r-4-q.x)*k
     q.z=q.z+(v*radius/r-12-q.z)*k
     q.y+=(y-q.y)*k
     pos.copy(q.applyQuaternion(head.quaternion.clone().invert()))
   }
   if(z<53)continue
   const mouth=bell(y+68,13)*bell(x,31)
   pos.y+=3.2*bell(X-24,13)*bell(y+69,19)-.56*mouth*Math.tanh((y+70.7)*1.3)
   pos.z+=1.5*mouth+3.5*bell(x,19)*bell(y+74.6,4.2)-1.6*bell(X-24,6)*bell(y+69,7)+2*bell(X-36,17)*bell(y+26,12)
   pos.z-=1.27*bell(X-18+(y+49)*.36,3)*bell(y+51,14)
 }
 const geom=new T.BufferGeometry().setFromPoints(p)
 geom.setIndex(index)
 geom.computeVertexNormals()
 mesh(g,geom,skin,0,0,0)
 egg(g,bronze,0,-69,84,23,5,8,28)
 for(const s of [-1,1]){
   const side=group(g)
   side.scale.x=s
   // Tearducts, curved palpebral rims and a recessed iris cut into the
   // eyeball. The high upper edge overlaps the iris as the eyes turn.
   const iris=31.42+2.67*s
   const aperture=(x,y)=>{
     const u=(x-31.5)/15.7
     const d=Math.max(.0,1-u*u)
     return Math.min(2.36-3.6*u*u-.11*u,Math.max(-1.5-4.35*d**.66,y))
   }
   function inset(m,n,r,depth){
     const h=64,h2=16,pts=[],indices=[]
     for(let j=0;j<=h2;j++)for(let i=0;i<=h;i++){
       const a=PI*(i/h-.5),u=sin(a),x=(n?iris:31.5)+r*u
       const y=aperture(x,-1.63+(n?r:6.6)*cos(a)*(2*j/h2-1))
       const z=76.3+14.8*sqrt(Math.max(.03,1-((x-31.5)/15.8)**2-((y+1.46)/14.6)**2))
       pts.push(x,y,z+depth)
       if(!j||!i)continue
       const d=j*(h+1)+i,c=d-1,b=d-h-1,a0=b-1
       indices.push(a0,b,d,a0,d,c)
     }
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
     geo.setIndex(indices)
     geo.computeVertexNormals()
     mesh(side,geo,m,0,0,0)
   }
   inset(skin,false,15.5,0)
   inset(rim,true,5.61,.18)
   inset(rim,true,4.87,.37)
   inset(deep,true,2.53,.57)
   egg(side,hem,iris-1.36*s,-.18,91.37,.53,.56,.31,10)
   sweep(side,skin,[[15,-1.3,86.7,.2],[21,1.8,88.8,1.44],[30,3.2,90.35,1.67],[37,2.2,89.74,1.55],[43,.55,85.4,1.7],[48,-1.7,77,.64]],14,7)
   sweep(side,rim,[[16,-1.3,87.1,.1],[21,.82,89.32,.64],[30,1.95,90.42,.82],[37,1.12,89.82,.82],[43,-.38,85.4,.66],[48,-2,77,.06]],10,6)
   sweep(side,skin,[[16,-1.4,86.6,.37],[23,-5.14,87.8,1.47],[31,-6.3,89.32,1.67],[37,-5.17,88.68,1.96],[44,-2.38,85.38,1.91],[48,-1.4,77,.29]],14,6)
   sweep(side,ochre,[[17,-4.2,85.7,.13],[25,-8.25,86.89,.64],[34,-8.65,86.4,.64],[41,-6.14,84.4,.16]],7,6)
   const brow=[[10,12,96.5,.43],[15,13.1,97.3,2.65],[24,15.5,96.93,3.42],[35,16.64,94.21,3.46],[44,15.02,88.58,2.77],[52,11.51,80.45,2.31],[57,8,71.38,.32]]
   sweep(side,rim,brow,18,6,(a,t)=>(.69+.137*sin(7*a-12*t)))
   // Undercut locks traced from the temple to the nape and around the ears.
   // Twisted tapered curls leave the ear clear. The grooves of each
   // lock follow the turn of its centre line, not a radial array.
   for(let k=0;k<18;k++){
     const a=.967+k*.126+.016*cos(1.88*k+s)
     const W=sin(a),D=cos(a)
     const R=(t,x=0)=>[W*(76+t)+D*x,D*(91+t)-W*x]
     const end=-21+14*sin(1.97*k+.29*s)-19*(k>7?1:0)+23*bell(k-4.9,1.87)
     const length=54-end
     const sign=(k+s)%3===0?-1:1
     const phase=2.47*k+.823*s
     const ribbon=(t,streak)=>{
       const lock=9.5+1.65*cos(phase)
       const q=t**.67
       const r=Math.max(.84,lock*(1.18-.246*t-.893*t**6))
       const turn=6.04*t+phase
       const curl=sign*1.8*PI*t**3.2
       const d=2.94*sin(turn)+3.4*cos(4*t)+6.49*q+4.28*cos(curl)-7*t**6
       const x=9.77*sin(turn*.796)+3.26*cos(phase+curl)+4.14*sin(curl)
       const [u,v]=R(d+r*.91*streak,x+.17*r*streak)
       const h=54-length*t+11*t**4*cos(curl)
       return [u,h,v,r]
     }
     const shade=k%4===2?bronze:hair
     sweep(side,shade,Array.from({length:11},(_,j)=>ribbon(j/10,0)),18,3,(u,t)=>1+.065*sin(5*u+4.8*t)+.069*cos(3*u+6*t))
   }
 }
 // Overlapping folds, drawn tight under the central clasp. Most gathers
 // turn outwards at the temples and return behind the crown.
 wrap(g,ochre,112,30,(a,t)=>{
   const b=(t-.5)*PI
   const r=cos(b)*(1+.015*sin(a*12+t*2))
   return [111*r*sin(a),86+94*sin(b),118*r*cos(a)-5]
 })
 for(let j=0;j<7;j++){
   const cloth=(a,t)=>{
     const h=52+15*j+(19+4*cos(3*j))*sin(a+j*.71)+17*(2*t-1)
     const q=(h-88)/83
     const r=110+11*sin(PI*t)**.48-30*q*q-15*bell((t-.5)**2-.25,.046)-4*cos(2*PI*t+.7)+1.52*cos(3*a+16*t+j)+1.3*sin(7*a-4*t)
     return [r*sin(a),h,1.065*r*cos(a)-6]
   }
   wrap(g,j%3===1?hem:ochre,112,17,cloth)
   for(const t of [.215,.284])strand(g,Array.from({length:81},(_,i)=>cloth(tau*i/80,t)),t<.25?1.19:.83,braid,5)
 }
 const clasp=group(g,-.115,116,-13)
 clasp.position.y=80
 // Recurved plume with a raised quill and individually drawn barbs.
 const feather=(t,d=0)=>[-42*t+23*sin(t*PI)+d,13+96*t+9*sin(t*PI),7-53*t*t]
 const quill=Array.from({length:10},(_,i)=>[...feather(i/9),3-.27*i])
 sweep(clasp,braid,quill,12,4)
 for(let j=0;j<22;j++)for(const s of [-1,1]){
   const t=.044*j,r=15*sin(t*PI)**.48+2.5
   const point=(u,h)=>{
     const [x,y,z]=feather(t+u*.12*(1-t**5),s*r*u)
     return [x,y,z-3*sin(u*PI),h]
   }
   sweep(clasp,j%4===1?hem:ochre,[point(0,1.53),point(.45,2.11),point(.79,1.93),point(1,.085)],7,3)
 }
 egg(clasp,bronze,0,0,6,19.6,26.4,8.4,27)
 egg(clasp,hem,0,0,11,14.6,20.8,8.34,27)
 egg(clasp,ochre,0,0,15,11.45,16.68,6.7,16)
 for(let j=0;j<18;j++){
   const a=j*tau/18
   egg(clasp,braid,16.5*sin(a),23*cos(a),10,3.09,3.53,3.1,9)
 }
}
