import {smooth} from './faceCast.js'
import {lapel} from './embroideredCoat.js'
import * as T from 'three'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
const {sin,cos,sqrt,abs,max,min,exp,atan2,PI}=Math
const clamp=t=>min(1,max(0,t))
const gauss=t=>exp(-t*t)
const blend=(a,b,r)=>min(a,b)-r*.25*max(1-abs(a-b)/r,0)**2

// Sculpt the robe as one implicit surface. A moving section over the
// chest joins two bent sleeves. Smooth unions at the armholes avoid the
// cut ends and detached shoulder seams of separately swept tubes.
function arm(A,B,r1,r2,lower,sign){
 const [x0,y0,z0]=A,dx=B[0]-x0,dy=B[1]-y0,dz=B[2]-z0
 const length=sqrt(dx*dx+dy*dy+dz*dz),s=1/(length*length)
 return (x,y,z)=>{
   const X=x-x0,Y=y-y0,Z=z-z0
   const q=(X*dx+Y*dy+Z*dz)*s,t=clamp(q)
   const u=X-t*dx,v=Y-t*dy,w=Z-t*dz
   const d=sqrt(u*u+v*v+w*w)
   if(d>.141)return d-.083
   const a=atan2(w,(u*dy-v*dx)/length)
   // Local compression and shear, strongest on the inside of the
   // elbow. The arm narrows before the fabric gathers into the cuff.
   const da=.31*sin(2*a+t*3.6)+.14*sin(6*a-2.18*t)+.51*sign*sin(2*t+a)
   const longitudinal=.0042*cos(6*a+2.8*t+da)+.0025*sin(9*a-3.3*t)+.0018*cos(3*a+13*t)
   const crease=lower?.237:.787
   const power=gauss((t-crease)/.237)
   const crimp=(.0034*sin(31*t+5.1*cos(a-.54)+da)+.00187*cos(43*t+4*sin(a+da)))*power
   const fold=lower?.0029*gauss((t-.46)/.24)+.002*gauss((t-.18)/.103):.001*gauss((t-.21)/.301)
   const r=r1+(r2-r1)*t+fold+(longitudinal+crimp)*sin(PI*t)**.57-.0035*gauss((t-(lower?.076:.964))/.125)
   return lower?max(d-r,(q-1)*length):d-r
 }
}
const right=[.18,1.392,.022],left=[-.173,1.376,.013]
const highElbow=[.412,1.224,.102],lowElbow=[-.306,1.079,.041]
const high=[.451,1.464,.151],low=[-.224,1.074,.139]
const a=arm(right,highElbow,.068,.052,false,1)
const b=arm(highElbow,high,.053,.039,true,1)
const c=arm(left,lowElbow,.069,.052,false,-1)
const d=arm(lowElbow,low,.055,.039,true,-1)
function field(x,y,z){
 let dist=.4
 if(abs(x)<.287&&y>.931&&y<1.566){
   const f=clamp((y-1.086)/.326)
   const W=.126+.066*f+.005*sin(PI*f),D=.096+.021*sin(f*2.59)
   const X=(x+.018*f)/W,Z=(z-.012*f)/D
   const t=atan2(X,Z)
   const folds=(.0048+.0078*(1-f))*sin(9*t-4*y+1.06*sin(3*t))+.0031*cos(16*t+14*y)
   const body=(sqrt(X*X+Z*Z)-1)*.132-folds
   const slope=.017*(x+.1)+.395*abs(x+.017)+2.05*(z-.012)**2
   dist=max(1.012-y,-blend(-body,-(y-1.503+slope),.054))
   if(y>1.344){
     const u=x+.017,v=z-.009,R=sqrt(u*u+v*v)
     const open=.055+.031*clamp((1.526-y)/.072)**1.42
     const neck=max(R-open,y-1.515+.002*v/.084)
     dist=blend(dist,neck,.028)
   }
 }
 if(x>.042||x<-.051){
   const sleeve=x>0?blend(a(x,y,z),b(x,y,z),.032):blend(c(x,y,z),d(x,y,z),.033)
   dist=blend(dist,sleeve,.047)
 }
 return dist
}

// Surface nets over a four-millimetre grid in the sculptor's coordinates.
// Every edge of a cut cell contributes to its vertex. A few tangential
// relaxation passes remove the grid stair without losing the pleats.
function drape(){
 const step=.0039,nx=260,ny=171,nz=132,off=[-.468,.944,-.209],stride=[1,nx,nx*ny]
 const cells=new Int32Array(nx*ny*nz).fill(-1),v=new Float32Array(cells.length)
 let k=0
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   v[k++]=field(off[0]+step*x,off[1]+step*y,off[2]+step*z)
 }
 const p=[],idx=[],mask=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1]
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
   const i=x+nx*(y+ny*z)
   let state=0
   for(let h=0;h<8;h++)if(v[i+mask[h]]<0)state|=1<<h
   if(state===0||state===255)continue
   const sum=[0,0,0]
   let n=0
   for(let h=0;h<8;h++)for(let axis=0;axis<3;axis++){
     const m=1<<axis
     if(h&m)continue
     const q=i+mask[h],r=q+stride[axis]
     if((v[q]<0)===(v[r]<0))continue
     n++
     for(let j=0;j<3;j++)sum[j]+=j===axis?v[q]/(v[q]-v[r]):(h>>j)&1
   }
   const A=p.length/3
   cells[i]=A
   p.push(off[0]+step*(x+sum[0]/n),off[1]+step*(y+sum[1]/n),off[2]+step*(z+sum[2]/n))
   for(let j=0;j<3;j++){
     if((v[i]<0)===(v[i+stride[j]]<0))continue
     const f=stride[(j+1)%3],s=stride[(j+2)%3]
     const B=cells[i-f],C=cells[i-f-s],D=cells[i-s]
     if(min(B,C,D)<0)continue
     if(v[i]<0)idx.push(A,B,C,A,C,D)
     else idx.push(A,D,C,A,C,B)
   }
 }
 const N=new Float32Array(p.length),weights=new Int32Array(p.length/3)
 for(let pass=0;pass<3;pass++){
   N.fill(0);weights.fill(0)
   for(let t=0;t<idx.length;t+=3)for(let q=0;q<3;q++){
     const i=idx[t+q],j=idx[t+(q+1)%3]
     for(let a=0;a<3;a++)N[i*3+a]+=p[j*3+a]
     weights[i]++
   }
   for(let i=0;i<p.length;i++)p[i]=p[i]*.42+.58*N[i]/max(1,weights[Math.floor(i/3)])
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geom.setIndex(idx)
 geom.computeVertexNormals()
 return geom
}

// Bring the four rays of the resting hand together at the knuckles.
// The metacarpals turn around the side of the sash, then each finger
// curls by a different amount. All dimensions below are millimetres.
function restOnSash(p,x,t,z){
 x*=1000
 t*=1000
 z*=1000
 const ease=u=>clamp(u)**2*(3-2*clamp(u))
 const thumb=ease((z-35)/18)*ease((t-43)/34)
 const palm=ease((t-8)/85)
 const base=ease((t-80)/41)*(1-thumb)
 // Centre of each finger and its end station in the source mesh.
 const finger=z< -43-.14*(t-120)?0:z< -15-.14*(t-120)?1:z<12?2:3
 const length=[145,181,193,184][finger]
 const k=clamp((t-110)/(length-110))
 const u=ease(k)
 const centre=[-51-11*k,-26-16*k,1-9*k,29+6*k][finger]
 const h=[-39,-18,2,22][finger]
 const taper=[9,5,3,4][finger]
 const D=1.14*x+16*palm
 // The ends of the phalanges return to the cloth. Give the outer two
 // fingers more flexion, in keeping with a loose resting grip.
 const X=-184+.951*t-base*(4+taper)*u+12*thumb
 const line=.97*z+3*palm
 const fingerY=h+1.112*(z-centre)-taper*u+4*sin(PI*k)+13*k
 const Y=1073+line*(1-base)+fingerY*base-21*thumb
 const palmZ=153+D-18*gauss((t-66)/43)
 const fingerZ=134+8.3*sin(PI*k)+.35*(t-100)+1.11*(x+14)+[5,-1,-1,13][finger]*u
 const Z=palmZ*(1-base)+fingerZ*base+10*thumb
 p.push(X*.001,Y*.001,Z*.001)
}
function hands(g,w,skin){
 // CC0 MakeHuman arm patch, folded around the foot of the vessel or
 // gathered sash. Bind only the hand and the wrist inside the cuff.
 const {arm:{positions,quads}}=JSON.parse(gunzipSync(readFileSync(new URL('people-parts.json.gz',import.meta.url))))
 for(const sign of [-1,1]){
   const p=[],idx=[],map=new Map()
   const vertex=i=>{
     if(map.has(i))return map.get(i)
     const N=p.length/3
     map.set(i,N)
     const x=positions[i*3]/1e5,y=positions[i*3+1]/1e5,z=positions[i*3+2]/1e5
     const t=-y,u=clamp((t+.019)/.098),bend=clamp((t-.094)/.099)
     if(sign===1){
       // Arc-length parameter on an easing curve through the wrist.
       const turn=1.23,rot=turn*(1-u)
       const lead=min(t+.019,0),tail=max(0,t-.079)
       const X=.464+lead*cos(turn)+(.098/turn)*(sin(turn)-sin(rot))+tail
       const Y=1.517+lead*sin(turn)+(.098/turn)*(cos(rot)-cos(turn))
       const arc=.017*bend*bend+.005*gauss((t-.173)/.022)
       const f=1+.117*gauss((t+.019)/.048)
       p.push(X+f*x*sin(rot)-.007*bend*bend,Y-f*x*cos(rot)+arc,.16-z*(.99-.121*u)+.004*u)
     }else{
       restOnSash(p,x,t,z)
     }
     return N
   }
   for(let j=0;j<quads.length;j+=4){
     const seq=quads.slice(j,j+4)
     if(seq.some(i=>positions[i*3+1]>5200))continue
     const [a,b,c,d]=seq.map(vertex)
     if(sign>0)idx.push(a,b,c,a,c,d)
     else idx.push(a,c,b,a,d,c)
   }
   const pts=Array.from({length:p.length/3},(_,i)=>new T.Vector3(...p.slice(3*i,3*i+3)))
   let [surface,index]=smooth(pts,idx)
   ;[surface,index]=smooth(surface,index)
   const geo=new T.BufferGeometry().setFromPoints(surface)
   geo.setIndex(index)
   geo.computeVertexNormals()
   w.mesh(g,geo,skin,0,0,0)
 }
}
export function drapedArms(g,w,{satin,hem,skin,braid,rim,ochre,bronze},cast){
 const {sweep,lathe}=cast
 w.mesh(g,drape(),satin,0,0,0)
 hands(g,w,skin)
 for(const s of [-1,1]){
   const f=w.group(g)
   const start=s===1?[.444,1.443,.144]:[-.246,1.078,.128]
   const end=s===1?[.464,1.517,.16]:[-.184,1.069,.154]
   const axis=new T.Vector3(...end).sub(new T.Vector3(...start))
   f.position.set(...start)
   f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize())
   const L=axis.length()
   // Rolled cuffs turn over a dark lining that follows the wrist.
   lathe(f,hem,[[0,.024],[-.003,.042],[0,.051],[.003,.054],[.006,.056],[.012,.057],[.017,.052],
     [L-.016,.043],[L-.011,.047],[L-.005,.0466],[L-.001,.044],[L+.002,.041],[L+.0025,.039],
     [L+.0013,.037],[L-.002,.036],[L-.007,.035],[L-.014,.034]],56)
   lathe(f,rim,[[L-.021,.038],[L-.016,.036],[L-.014,.033],[L-.015,.029],[L-.023,.018],[L-.031,.012]],52)
   lapel(w,g,f,L,s,field,{satin,hem,rim,braid,bronze,ochre})
 }
}
