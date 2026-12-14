// Freely modelled after S. D. Merkurov's 1939 presentation. One hundred
// metres from shoes to crown. Monel was the sculptor's proposed cladding.
// Anatomical source patches from the CC0 MakeHuman base, see research/people.md.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {tau} from './monumental.js'
import {tailoring} from './tailoredCoat.js'

const {sin,cos,PI,sqrt,min,max,abs,pow,exp}=Math
const V=(...a)=>new T.Vector3(...a)
const clamp=v=>min(1,max(0,v))
const gauss=(d,r)=>exp(-(d*d)/(r*r))
const smooth=v=>clamp(v)**2*(3-2*clamp(v))
const mix=(a,b,t)=>a+(b-a)*t
const data=name=>JSON.parse(gunzipSync(readFileSync(new URL(name+'.json.gz',import.meta.url))))
function interp(rows,t){
 const u=clamp(t)*(rows.length-1),i=min(Math.floor(u),rows.length-2),f=u-i
 const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)]
 return b.map((v,j)=>v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j]))))
}
function axes(y,hint){
 y.normalize()
 const x=hint.clone().addScaledVector(y,-hint.dot(y)).normalize()
 return [x,V().crossVectors(x,y)]
}
function smoothPatch(arr,indices,amount){
 const v=arr.map(p=>V()),n=arr.map(()=>0)
 for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
   const a=indices[i+j],b=indices[i+(j+1)%3]
   v[a].add(arr[b]);n[a]++
 }
 return arr.map((p,i)=>n[i]?p.lerp(v[i].divideScalar(n[i]),amount):p)
}

export function figure({root,group,paint,grid,mesh,ellipsoid}){
 // Front and longitudinal views in the 1939 proceedings, plates 101, 107 and 108.
 const base=group(root,1.072)
 base.position.y=316.5
 const suit=paint(0x96958e,'monel'),shirt=paint(0xbebbb0,'monel'),hair=paint(0x686560,'monel')
 const skin=paint(0xadaba3,'monel'),press=paint(0x85827a,'monel'),dark=paint(0x504d49,'monel')
 function surface(g,m,n,k,fn,flip=false){
   const o=grid(g,m,n,k,fn,flip)
   o.geometry.userData.wrap=n
   const a=o.geometry.attributes.normal
   for(let i=0;i<a.count;i+=n+1){
     const q=V().fromBufferAttribute(a,i).add(V().fromBufferAttribute(a,i+n)).normalize()
     a.setXYZ(i,q.x,q.y,q.z);a.setXYZ(i+n,q.x,q.y,q.z)
   }
   return o
 }
 function stroke(g,m,n,fn,r,segments=6){
   let side
   const frames=[]
   for(let j=0;j<=n;j++){
     const t=j/n
     const tangent=V(...fn(clamp(t+.003))).sub(V(...fn(clamp(t-.003)))).normalize()
     const [x,z]=axes(tangent,side||V(...(abs(tangent.x)<.89?[1,0,0]:[0,0,1])))
     side=x
     frames.push([fn(t),x,z,typeof r==='number'?r:r(t)])
   }
   surface(g,m,segments,n,(u,v,i,j)=>{
     const [p,x,z,radius]=frames[j]
     return V(...p).addScaledVector(x,radius*sin(tau*u)).addScaledVector(z,radius*cos(tau*u)).toArray()
   })
 }
 function anatomy(g,m,verts,faces){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(v=>v.toArray()),3))
   geo.setIndex(faces);geo.computeVertexNormals()
   return mesh(g,geo,m,0,0,0)
 }

 // A rolled rim enclosing a recessed centre, four dark eyes and a
 // pair of crossed stitches. Use the local surface normal on the cuffs.
 function button(point,normal,r){
   const plate=group(base)
   plate.position.fromArray(point)
   plate.quaternion.setFromUnitVectors(V(0,0,1),normal.normalize())
   surface(plate,hair,26,12,(u,v)=>{
     const [w,z]=interp([[.05,-.42],[.87,-.19],[.99,.013],[1,.217],
       [.916,.383],[.797,.412],[.715,.322],[.67,.193],[.02,.167]],v)
     return [r*w*cos(u*tau),r*w*sin(u*tau),r*z]
   })
   for(const s of [-1,1]){
     for(const q of [-1,1])ellipsoid(plate,s*.251*r,q*.251*r,.193*r,.131*r,.131*r,.028*r,dark,10,5)
     stroke(plate,suit,8,t=>[s*(t-.5)*.501*r,(t-.5)*.501*r,(.168+(.115+.046*s)*sin(PI*t))*r],.056*r)
   }
 }
 // A row of narrow saddler's stitches with the ends turned into the
 // folded edge. Sample by length so a curved edge has even spacing.
 function pickstitch(g,f,pitch=.34,width=.024){
   const pts=Array.from({length:61},(_,i)=>V(...f(i/60)))
   const c=new T.CatmullRomCurve3(pts),n=Math.floor(c.getLength()/pitch)
   for(let i=0;i<n;i++){
     const a=c.getPointAt((i+.18)/n),b=c.getPointAt((i+.79)/n)
     stroke(g,press,2,t=>a.clone().lerp(b,t).toArray(),v=>width*(.5+.5*sin(v*PI)),4)
   }
 }

 // The ankle, knee and hip of the near leg advance with the gesture.
 // The other leg carries the weight and stays comparatively straight.
 for(const s of [-1,1]){
   const back=s===1,X=back?10.69:-6.32,Z=back?-8.94:5.74
   const foot=group(base,back?.053:-.474,Z,X)
   const last=[[-5,0,0,2.9],[-4.5,1.92,0,4.53],[-3.4,2.64,0,5.31],
     [-1,2.93,0,5.7],[1.8,2.75,.02,5.31],[4.2,2.89,-.05,3.92],
     [6.9,3.27,-.03,2.65],[8.84,3.22,-.14,2.51],[10.71,2.54,-.55,2.29],[11.87,1.2,-.81,1.85],[12.05,0,-.89,1.59]]
   const upper=(u,v)=>{
     const [z,w,c,y]=interp(last,v),a=u*PI
     const crown=pow(max(0,sin(a)),.7),wrinkle=.10*gauss(z-6.9,1.3)*cos(5*z+u*3)
     return [s*(c+w*cos(a)),.81+(y-.81+wrinkle)*crown,z]
   }
   grid(foot,press,28,42,upper,s<0)
   for(const sign of [-1,1]){
     grid(foot,hair,34,4,(u,v)=>{
       const [z,w,c]=interp(last,u)
       const sole=.30*gauss(z-1.42,2.5)
       return [s*c+sign*(w+.14*clamp(w)*sin(PI*v)),sole+(.85-sole)*v,z]
     },sign===1)
   }
   ellipsoid(foot,0,4.91,-.41,2.73,2.64,3.22,press,26,14)
   grid(foot,hair,34,2,(u,v)=>{
     const [z,w,c]=interp(last,u)
     return [s*c+(2*v-1)*w,.30*gauss(z-1.42,2.5),z]
   },true)
   stroke(foot,hair,36,t=>upper(t,.737),.065)
   // Toe cap, quarters and the lip of the welt.
   pickstitch(foot,t=>upper(t,.749),.257,.026)
   for(const side of [-1,1]){
     stroke(foot,press,42,t=>{
       const [z,w,c]=interp(last,t)
       return [s*c+side*w,.78,z]
     },.109)
     stroke(foot,hair,28,t=>upper(.5+side*(.113+.387*t),.414+.124*t-.091*t*t),.071)
   }
   for(let i=0;i<5;i++){
     const v=.495-i*.022
     for(const q of [-1,1])stroke(foot,hair,9,t=>{
       const p=upper(.5+q*(t-.5)*.32,v-.014*t)
       p[1]+=.08
       return p
     },.072)
   }
   // Pressed creases, a broad break over each shoe and compression folds at the knee.
   const rows=[
     [3.73,X,Z,3.83,4.01],[4.27,X,Z+.25,4.08,4.34],[5.73,X+.16,Z,3.79,3.8],
     [7.2,X-.19,Z-.3,3.72,3.84],[9.76,X,Z-.18,3.69,3.92],
     [16,X*.96,Z*.88,3.81,4.15],[21,X*.93,Z*.85,3.91,4.29],
     [25,X*.91,Z*.8+.91,4.08,4.47],[27.2,X*.89,Z*.8+.66,4.28,4.76],
     [29.2,X*.86,Z*.78+.31,4.08,4.63],[34,X*.79,Z*.55+.21,4.57,5.04],
     [42,X*.72,Z*.24,5.07,5.61],[48,X*.67,0,5.53,5.8],[52.6,X*.66,-.1,5.43,5.7]
   ]
   const trousers=(a,t,r=0)=>{
     const [y,x,z,w,d]=interp(rows,t),c=cos(a),b=sin(a)
     const crease=(gauss(b,.072)*.302+.251*gauss(b,.178))*gauss(y-22,20)
     const breakLine=y-7.12-.91*c-1.02*s*b
     const bunch=.356*gauss(breakLine,1.17)-.19*gauss(breakLine-.91,.462)
     const dart=gauss(y-32,9.3)*(.197*cos(5*a+.2*y)+.129*sin(9*a-.32*y))
     const pressLine=gauss(b-.094*s,.068)*gauss(y-24,12.87)
     const knee=(back?.17:.285)*sin(y*2.17+3*b+1.5*c+s*.76)*gauss(y-26,3.82)
     const ankle=.41*sin(y*2.14+1.64*c+sin(3*a))*gauss(y-6.39,2.43)
     const f=crease+knee+ankle+bunch+dart-.112*pressLine+.128*sin(6*a+s*.087*y)+.128*cos(5*a-.16*y)+r+
       .48+.42*gauss(y-19,8.7)+.24*gauss(y-34,5.8)-.19*gauss(y-3.7,2)
     return [x+(w+f)*b,y+gauss(y-4,3)*(.65*c+.46*sin(3*a)),z+c*(d+f)]
   }
   surface(base,press,76,84,(u,v)=>trousers(tau*u,v))
   surface(base,hair,76,3,(u,v)=>trousers(tau*u,v*.061,.105))
   surface(base,dark,76,1,(u,v)=>trousers(tau*u,0,.105-v*2.71),true)
   surface(base,press,76,5,(u,v)=>trousers(tau*u,v*.14,-.12),true)
   stroke(base,press,74,t=>trousers(PI*s*.45,t,.024),.081)
   stroke(base,press,74,t=>trousers(PI*s*.45+.043,t,.019),.047)
   stroke(base,press,76,t=>trousers(tau*t,.071,.091),.082)
 }
 // The coat twists with the shoulders. The tails swing forwards over the
 // advanced leg. Contours stay shared by the lapels, pockets and seam piping.
 const cut=[[40.1,.19,-.48,13.39,9.95],[41.5,.26,-.36,13.36,9.92],
   [45.56,.43,-.22,13.12,9.82],[51,.42,-.09,12.4,9.56],
   [56,.41,.27,11.47,9.4],[59,.19,.49,11.11,9.18],
   [63,-.17,.56,11.26,9.21],[68,-.43,.77,12.26,9.44],
   [72,-.55,.87,13.41,9.19],[75,-.86,.78,14.57,8.63],
   [77.31,-1.14,.62,14.04,7.97],[79.09,-1.31,.42,11.09,6.88],
   [80.74,-1.48,.22,6.54,5.54],[81.52,-1.54,.14,4.03,4.54]]
 function coat(a,t,d=0,colour=null){
   const [y,x,z,w,r]=interp(cut,t)
   const c=cos(a),b=sin(a),at=abs(Math.atan2(b,c))
   const skirt=gauss(y-38,11)
   const folds=(.45*cos(7*a+.061*y)+.28*sin(12*a+.1*y))*skirt
   const drag=.18*sin(y*1.14+6.2*abs(b)+3.94*c+1.7*sin(2*a))*gauss(y-58,6.62)+
     .18*cos(y*1.72+4.31*sin(3*a)-3.22*c)*gauss(y-61.2,5.41)*gauss(abs(b)-.6,.34)
   const pulls=.262*sin(18*b-2.2*c+y*.68)*gauss(y-72,6.4)*abs(b)+
     .178*cos(26*b+4.61*c+.88*y+sin(7*a))*gauss(y-68,7.3)*gauss(abs(b)-.76,.25)
   const flap=-.238*gauss(at,.025+.12*skirt)*(1-smooth((y-57)/3.3))+.338*gauss(at-.12*skirt-.035,.076)*skirt
   const dart=gauss(at-.558-.091*gauss(y-61,5),.041)*gauss(y-57.5,10.88)
   const pinch=gauss(at-.632,.077)*gauss(y-57,7.2)
   const tension=gauss(y-64.53-abs(b)*3.32+.38*c,4.24)*gauss(abs(b)-.84,.215)*
     (.173*sin(y*1.28-8.12*abs(b)+1.4*smooth(b))+.081*sin(12*a-2.07*y))
   const gathered=.344*gauss(y-55.45-.31*sin(6*a)-2.17*abs(b),.911)*gauss(at-.53,.79)
   const [height,tint]=at<1.228?tailoring(13*Math.atan2(b,c),y):[0,1]
   if(colour)colour.push(tint,tint,tint)
   const v=folds+drag+pulls+flap+gathered+tension-.154*dart+.118*pinch+.151*sin(a*5+y*.19)+d+
     .66*gauss(y-56,8.41)+.45*gauss(y-70,8.6)+.165*sin(10*a+.29*y)*gauss(y-44,8)
   return [x+b*(w+v),y+(.78*cos(4*a)+1.76*gauss(at,.29)-.89*sin(2*a))*skirt-
     1.24*b*smooth((y-69)/8),z+c*(r+v)-1.67*b*smooth((y-65)/13)-1.23*b*skirt+height]
 }
 // One surface runs from the hem across the rolled lapels and collar.
 // Sample the front more finely than the long plainer panels at the back.
 const frontChart=n=>n<.157?mix(-PI,-1.124,n/.157):
   n>.843?mix(1.124,PI,(n-.843)/.157):mix(-1.124,1.124,(n-.157)/.686)
 const vertical=n=>n<.223?.338*n/.223:n<.94?
   mix(.338,.895,(n-.223)/.717):mix(.895,1,(n-.94)/.06)
 const clothColour=[]
 const fabric=surface(base,suit,598,368,(u,v)=>coat(frontChart(u),vertical(v),0,clothColour))
 fabric.geometry.setAttribute('color',new T.Float32BufferAttribute(clothColour,3))
 // Lower-resolution copy for locating the armhole seams at build time.
 const jacket=grid(base,suit,122,76,(u,v)=>coat(frontChart(u),vertical(v)))
 base.remove(jacket)
 surface(base,press,238,2,(u,v)=>coat(u*tau,0,-.75*v),true)
 surface(base,dark,238,2,(u,v)=>coat(u*tau,v*.18,-.74),true)
 stroke(base,press,70,t=>coat(0,t*.355,.019),.094)
 stroke(base,press,90,t=>coat(PI,t,.017),.085)
 stroke(base,suit,198,t=>coat(t*tau,.031,.04),.092)
 // The neckband rolls over the same throat as the chin. Its lower
 // edge disappears into the raised collar. No free-standing lapel ends.
 const band=(a,t)=>{
   const [r,h]=interp([[5.34,78.41],[4.79,80.68],[4.57,82.67],[4.49,83.02],
     [4.34,83.17],[4.21,83.11],[4.04,82.91],[3.67,82],[2.56,80.04]],t)
   const c=cos(a),b=sin(a)
   return [-.93+r*b,h-.577*c-1.969*gauss(1-c,.428)-.16*b,1.03+(r+.17)*c]
 }
 surface(base,shirt,108,19,(u,v)=>band(tau*u,v*.581))
 surface(base,dark,108,12,(u,v)=>band(tau*u,.581+v*.419))
 const roll=(a,t)=>{
   const [r,h]=interp([[7.51,77.77],[7.13,79.31],[6.16,81.31],[5.65,82.42],
     [5.12,82.71],[4.72,82.53],[4.49,81.21]],t)
   const c=cos(a),b=sin(a),turn=curveAroundNeck(1-c)
   return [-1.014+r*b,h-.661*c-.31*b-1.926*gauss(1-c,.59)-4.01*turn,
     .84+(r+.19)*c-1.51*turn]
 }
 function curveAroundNeck(v){return 1-smooth((v-.15)/.396)}
 grid(base,suit,140,26,(u,v)=>roll(.534+u*(tau-1.068),v))
 for(const t of [.217,.295,.359,.421,.478]){
   const a=t>.34?.009:.056
   const [x,y,z]=coat(a,t,.113)
   const r=t>.37?.31:.468
   const normal=V(...coat(a,t+.006)).sub(V(...coat(a,t-.006)))
   button([x,y,z],V(0,-normal.z,normal.y),r)
   if(t<.34)stroke(base,hair,12,q=>coat(.053+.094*q,t-.002*q,.026),.062)
 }
 // The sleeve follows a single curved centreline over each elbow. A
 // transported frame avoids sudden rotation about the long axis.
 const hand=data('people-parts').arm
 // Smooth the cropped anatomical hand as quadrilaterals before posing.
 // The hand's undeformed coordinates remain available to define the bones,
 // joints and nail beds individually on the flexed and on the open hand.
 const source=[],raw=[]
 for(let i=0;i<hand.positions.length;i+=3)source.push(V().fromArray(hand.positions,i).multiplyScalar(.01))
 for(let i=0;i<hand.quads.length;i+=4){
   const q=hand.quads.slice(i,i+4)
   if(q.some(k=>source[k].y<36))raw.push(q)
 }
 function subdivide(quads,points){
   const result=[],cache=new Map()
   const mid=(i,j)=>{
     const k=min(i,j)*1e6+max(i,j)
     if(!cache.has(k))cache.set(k,points.push(points[i].clone().lerp(points[j],.5))-1)
     return cache.get(k)
   }
   for(const [a,b,c,d] of quads){
     const p=mid(a,b),q=mid(b,c),r=mid(c,d),s=mid(d,a)
     const h=points.push(points[p].clone().lerp(points[r],.5))-1
     result.push([a,p,h,s],[p,b,q,h],[h,q,c,r],[s,h,r,d])
   }
   return result
 }
 const palmFaces=[]
 for(const [a,b,c,d] of subdivide(subdivide(raw,source),source))palmFaces.push(a,b,c,c,d,a)
 smoothPatch(source,palmFaces,.57)
 smoothPatch(source,palmFaces,.46)
 // Along the four rays of the metacarpus, mark the knuckle, two
 // interphalangeal joints, the cuticle and the edge of each fingernail.
 function carveHand(p,normal){
   const t=-p.y
   const reach=smooth((t-77)/99)
   const fingers=[
     [-37-25*smooth((t-79)/68),86,112,128,137,143,5.1],
     [-18-25*reach,92,132,154,170,180,6.35],
     [3-10*reach,96,137,163,181,194,6.87],
     [25+9*reach,93,132,156,171,182,6.7],
   ]
   let bend=0,fold=0,nail=0,edge=0,bone=0,pad=0
   const back=smooth((normal.x+.03)/.74),palm=smooth((-.22-normal.x)/.65)
   for(const [x,k,h,d,a,b,r] of fingers){
     const dx=p.z-x
     const skin=gauss(dx,r*1.34),side=gauss(dx,r*.63)
     const crease=(s)=>gauss(t-s+.034*dx*dx,1.42)
     bone+=gauss(dx,.52*r)*gauss(t-51,32)*smooth((t-7)/28)
     bend+=skin*(gauss(t-k,7.41)+.68*gauss(t-h,5.52)+.42*gauss(t-d,4.77))
     fold+=gauss(dx,1.12*r)*(.72*crease(k)+.94*crease(h)+.63*crease(d)+.39*crease(h-4.6)+.34*crease(d-3.64))
     pad+=side*(gauss(t-a,11)+.65*gauss(t-(d+h)/2,7.21)+.69*gauss(t-(h+k)/2,12))
     const box=pow(pow(abs(dx/r),3.3)+pow(abs((t-(a+b)/2)/((b-a)*.5)),3.3),1/3.3)
     nail+=smooth((1.16-box)/.31)*back
     edge+=gauss(box-1.06,.142)*back
   }
   const life=gauss(p.z-12-.32*(t-49)+.0041*(t-49)**2,1.43)*gauss(t-52,28)
   const heart=(gauss(t-66-.59*p.z,1.56)+gauss(t-75+.31*p.z,1.34))*gauss(p.z+6,30)
   const handline=(life+heart)*palm
   const tendon=(gauss(p.z+16-.27*t-4*cos(.11*t),3.06)+gauss(p.z+8+.41*t,2.97))*gauss(t-48,23)
   const movement=back*(1.71*bone+1.93*bend-1.38*fold+.81*tendon)+
     palm*(1.72*pad-.84*fold)-1.38*handline+.241*nail-.551*edge
   return [movement,1-.168*fold-.173*edge+.057*nail-.23*handline-.061*bone]
 }
 const handGeo=new T.BufferGeometry()
 handGeo.setAttribute('position',new T.Float32BufferAttribute(source.flatMap(p=>p.toArray()),3))
 handGeo.setIndex(palmFaces);handGeo.computeVertexNormals()
 const carved=source.map((p,k)=>carveHand(p,V().fromBufferAttribute(handGeo.attributes.normal,k)))

 for(const s of [-1,1]){
   const out=s<0
   // Shoulder to hand measured in the longitudinal projection.
   // The relaxed left arm hangs behind the hip.
   const rows=out?[
     [-40.93,89.88,22.73,2.86,2.69],[-39.34,89.54,21.91,3.16,2.95],
     [-35.28,88.11,19.73,3.44,3.44],[-31.32,86.51,17.56,3.58,3.74],
     [-27.19,84.69,14.8,3.87,3.84],[-24.2,83.18,12.68,4.14,4.04],
     [-19.72,81.39,9.1,4.49,4.4],[-15.24,78.33,5.49,5.52,5.46],
     [-12.74,76.67,3.27,5.46,5.61],[-10.85,74.77,1.88,4.22,3.96],[-9.2,73.6,1.08,2.31,2.26]
   ]:[
     [16.51,47.4,-8.76,2.66,2.6],[16.84,49.05,-8.86,3.01,2.92],
     [17.17,52.75,-8.5,3.28,3.31],[17.27,56.6,-7.91,3.61,3.56],
     [17.05,60.63,-6.9,3.95,3.87],[16.74,63.19,-5.74,4.05,4.17],
     [15.94,66.08,-4.52,4.37,4.26],[14.65,70.17,-3.08,4.7,4.76],
     [13.16,73.12,-1.28,4.77,4.82],[11.06,74.32,-.84,4.22,4.13],
     [8.98,75.21,-.3,3.27,3.41],[7.08,75.39,-.71,2.16,2.12]
   ]
   const sample=t=>V(...interp(rows,t).slice(0,3))
   let hint=out?V(0,1,0):V(1,0,0)
   const frames=[]
   for(let j=0;j<=112;j++){
     const t=j/112,[x,y,z,w,d]=interp(rows,t)
     const tangent=sample(t+.084).sub(sample(t-.084)).normalize()
     const [a,b]=axes(tangent,hint)
     hint=a
     frames.push([V(x,y,z),a,b,w,d])
   }
   const sleeve=(a,j,o=0)=>{
     const [p,x,z,w,d]=frames[j]
     const t=j/112
     const cap=smooth((t-.38)/.32)
     const elbow=(out?.46:.381)
     const line=t-elbow-.071*cos(a)-.031*sin(3*a+t*6)
     const fold=.118*cos(5*a+.93*sin(8*t))+.099*cos(7*a+9*t)+
       .184*gauss(t-.12,.077)*sin(72*t+1.8*sin(2*a))+
       .163*cos(8*a+t*13+sin(12*t))*cap+.187*sin(4*a+.7*cos(14*t))*cap+
       (.34+.13*cos(a+.51))*gauss(line,.126)*cos(52*line)+
       .19*sin(33*t+5*sin(a)+3.7*cos(3*a))*gauss(t-.59,.24)-
       .11*gauss(sin(a-.56),.093)
     const tailoring=fold*(.53+.47*smooth(t/.163))*(1-.37*smooth((t-.62)/.16))
     const v=x.clone().multiplyScalar(sin(a)*(w+tailoring+o)).addScaledVector(z,cos(a)*(d+tailoring+o))
     // Collapse a fold into the crook of the bent elbow, leaving the
     // outside of the same sleeve full and rounded.
     if(!out){
       const bend=V(-.11,0,1).normalize()
       v.addScaledVector(bend,-.44*gauss(t-.323,.187)*max(0,v.dot(bend)-.76))
     }
     return v.add(p).toArray()
   }
   surface(base,suit,68,112,(u,v,i,j)=>sleeve(u*tau,j))
   // Mark the cut of the armhole directly on the meeting line of the
   // sleeve and the jacket. The seam follows the shoulder on both sides
   // of the figure, including the asymmetric folds in the armpit.
   const seam=[],ray=new T.Raycaster()
   for(let i=0;i<68;i++){
     const a=tau*i/68
     for(let j=out?60:44;j<112;j+=4){
       const start=V(...sleeve(a,j))
       const step=V(...sleeve(a,j+4)).sub(start)
       ray.far=step.length()+.02
       ray.set(start,step.normalize())
       const hit=ray.intersectObject(jacket,false)[0]
       if(hit){seam.push(hit.point);break}
     }
   }
   if(seam.length>63){
     const curve=new T.CatmullRomCurve3(seam,true)
     stroke(base,suit,128,t=>curve.getPoint(t).toArray(),.124,8)
   }
   // Turn both hems over continuously. The narrow band of cotton
   // curls round the wrist and sinks into the inner sleeve lining.
   const cuffDirection=sample(.075).sub(sample(0)).normalize()
   const returnEdge=(u,v)=>{
     const [r,d]=interp([[0,0],[-.109,.1],[-.326,.14],[-.481,.04],[-.655,-.29]],v)
     return V(...sleeve(u*tau,0,r)).addScaledVector(cuffDirection,-d).toArray()
   }
   surface(base,press,68,11,returnEdge,true)
   const cuff=(u,v)=>{
      const [r,d]=interp([[-.536,-.23],[-.546,.23],[-.66,.69],[-.764,.774],
        [-.875,.738],[-.959,.604],[-1.113,.176],[-1.56,-.126],[-1.889,-.831]],v)
      return V(...sleeve(u*tau,0,r)).addScaledVector(cuffDirection,-d+.064*cos(u*tau)).toArray()
   }
   surface(base,shirt,68,14,(u,v)=>cuff(u,v*.557),true)
   surface(base,press,68,9,(u,v)=>cuff(u,.557+.443*v),true)
   for(const j of [5,9,13]){
     const p=sleeve(-.89,j,.041)
     button(p,V(...p).sub(frames[j][0]),.387)
   }
   stroke(base,suit,68,t=>sleeve(t*tau,0,.03),.088)
   pickstitch(base,t=>sleeve(t*tau,4,.033),.309,.033)
   stroke(base,press,68,t=>sleeve(t*tau,2,.01),.071)
   stroke(base,suit,110,t=>{
     const j=Math.floor(110*t)
     return V(...sleeve(.56,j,.056)).lerp(V(...sleeve(.56,j+1,.056)),110*t-j).toArray()
   },.094)
   const wrist=sample(0)
   const axis=out?V(.858,-.258,-.455):V(.099,.992,-.072)
   const [a,b]=axes(axis,out?V(.22,-1,.425):V(1,0,.14))
   const layer=group(base)
   layer.position.copy(wrist)
   layer.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a,axis,b))
   layer.scale.x=s
   const vertices=[],colour=[]
   // Flex the three finger joints, beginning at the tip. Use smooth
   // skin weights in the web and oppose the thumb across the curled hand.
   for(let i=0;i<source.length;i++){
     const p=source[i].clone()
     const t=smooth((-p.y-47)/140),thumb=smooth((p.z-36)/26)*smooth((-p.y-42)/44)
     // Add the masses of the metacarpals, knuckles and tendons,
     // tapering into the individual phalanges below the palm.
     const radial=p.z,spread=smooth((-p.y-82)/35)
     const axes=[-37-24*smooth((-p.y-79)/68),-18-25*t,3-10*t,25+9*t]
     const joint=axes.reduce((a,b)=>abs(a-radial)<abs(b-radial)?a:b)
     p.z+=(p.z-joint)*.153*spread*(1-thumb)
     const knuckle=axes.reduce((f,z)=>f+gauss(radial-z,7.6),0)
     const ridge=gauss(p.y+95,13)*4.26+gauss(p.y+130,7)*1.74+gauss(p.y+53,36)*1.91
     p.x+=knuckle*ridge*smooth((p.x+21)/20)
     p.x+=.085*spread*(p.x-(10-43*t))*(1-thumb)
     p.z*=1-.111*t-.158*thumb
     const [depth,value]=carved[i]
     const normal=V().fromBufferAttribute(handGeo.attributes.normal,i)
     p.addScaledVector(normal,depth)
     const u=-source[i].y,z0=source[i].z
     const pole=smooth((z0-9)/9),big=smooth((z0-39)/15)*smooth((-source[i].x-13)/24)
     // The rays diverge from the wrist. Track their moving boundaries so
     // the outer edge of the ring finger cannot inherit the little finger's bend.
     const little=smooth((-z0-30-.28*(u-95))/7)
     const ring=smooth((-z0-5-.158*(u-95))/8)
     const length=out?1-.156*little-.046*ring:1-.021*little-.021*ring
     const curl=(out?1-pole:.746-.036*pole-.028*little-.024*ring)*(1-big)
     const amount=smooth((u-50)/55)
     p.x+=((u-74)*.275*amount+5.6*t)*(1-big)
     p.z+=((1.5-joint*.19)*spread-5.9*t)*(1-big)
     const fold=(joint,turn,width)=>{
       const angle=-turn*curl*smooth(.5+(u-joint)/width)
       const x=p.x+4,y=p.y+joint
       p.x=x*cos(angle)-y*sin(angle)-4
       p.y=x*sin(angle)+y*cos(angle)-joint
     }
     fold(158*length,1.10,25)
     fold(130*length,1.54,24)
     fold(94*length,1.16+.04*ring,34)
     if(out){
       p.x+=pole*smooth((u-92)/61)*6.3*(1-big)
       p.z-=big*smooth((u-42)/58)*33
       p.y+=big*smooth((u-55)/58)*12
     }else{
       const thumbTurn=big*smooth((u-48)/55)
       p.z+=1.26*little*smooth((u-91)/41)-thumbTurn*49.5
       p.y-=thumbTurn*2.7
       p.x-=thumbTurn*15.8
       // Fold the fingertips back into the palm around the gathered cloth.
       p.x+=smooth((u/length-136)/46)*(1-big)*(9+4*ring-12*little)
     }
     vertices.push(p.multiplyScalar(out?.064:.058))
     colour.push(value,value,value)
   }
   const palm=anatomy(layer,skin,smoothPatch(vertices,palmFaces,.327),palmFaces)
   palm.geometry.setAttribute('color',new T.Float32BufferAttribute(colour,3))
   if(!out){
     // In the 1939 silhouettes the cloth is gathered in the lowered fist.
     // The fold, the cut of the peak and the grip are inferred. Cross sections
     // run from the short peak to the heel of the cap in the wrist frame.
     palm.name='Left hand'
     const cap=group(layer)
     cap.name='Cap'
     // z, horizontal centre, band elevation, half width, crown height
     const sections=[
       [-5.27,-1.4,-8.74,0,0],[-5.13,-1.4,-8.87,.9,.91],
       [-4.81,-1.46,-9.11,1.6,1.77],[-4.14,-1.52,-9.38,2.12,2.61],
       [-3.15,-1.48,-9.42,2.47,2.82],[-2.18,-1.43,-9.61,2.54,3.42],
       [-1.24,-1.27,-9.74,2.44,4.4],[-.19,-1.01,-9.83,2.28,4.86],
       [.79,-.75,-9.73,2.1,4.34],[1.62,-.44,-9.54,1.89,3.62],
       [2.22,-.16,-9.37,1.63,2.73],[2.78,.05,-9.16,1.36,2.29],
       [3.32,.24,-8.92,.93,1.79],[3.56,.32,-8.59,.56,1.1],[3.68,.33,-8.24,0,0]]
     // A soft crown falls over a rolled band and folds up into the lining.
     const cross=[[-1,.39],[-.94,.59],[-.68,.82],[-.32,.972],
       [0,1],[.29,.983],[.67,.85],[.91,.65],[1,.48],[.96,.35],
       [.9,.297],[.757,.212],[.739,.181],[.752,.154],[.73,.031],
       [.69,0],[.62,.014],[.604,.104],[.56,.128],[.53,.095],[.31,.09],
       [.062,.19],[-.27,.123],[-.56,.082],[-.609,.015],[-.709,0],
       [-.77,.05],[-.8,.18],[-.92,.224],[-1,.32],[-1,.39]]
     function place(x,y,z){
       const free=smooth((-y-5.18)/3.65)
       const turn=.234*free
       const tilt=.139*free
       const dx=x+1.56,dy=y+6.3
       const height=dy*cos(tilt)-dx*sin(tilt)-1.04*free
       return [dx*cos(tilt)+dy*sin(tilt)-1.56+.47*free,
         height*cos(turn)+z*sin(turn)-6.3,z*cos(turn)-height*sin(turn)-1.21*free]
     }
     const cloth=(u,t)=>{
       const [z,c,y,w,h]=interp(sections,t)
       const [a,b]=interp(cross,u)
       const lift=h*b
       const press=smooth((z+4.16)/1.05)*smooth((2.95-z)/1.45)
       const pinch=press*smooth((y+lift+8.91)/2.24)
       const draw=smooth((b-.16)/.46)
       const pleats=.093*sin(4.8*z-1.4*b+.72*a)+.078*sin(2.47*z+3.6*b)
         -.22*gauss(z+.79-2.1*(b-.5),.3)-.17*gauss(z+1.94+.83*(b-.4),.31)
       const side=w*a*(1-.045*draw*press)
       // The pinched folds spread towards the stiffer lower band.
       const drape=.27*gauss(z+.84+1.39*(1-b),.31)+.21*gauss(z-.46-.51*(1-b),.24)
       const gather=gauss(y+lift+7.77,1.04)*smooth((b-.23)/.3)
       const xx=mix(c+side,-2.13+.67*a,pinch)+(1-.82*pinch)*draw*pleats*.55*w-drape*gather*a
       const yy=y+lift+w*(.04*sin(.9*z+.71*a)+.073*a*a-.016*cos(z*1.82+2*a))
         +draw*w*.04*cos(z*2.4-3*a)-.49*drape*gather
       return place(xx,yy,z+w*(.054*sin(3*b+1.8*a)-.04*a))
     }
     const crown=surface(cap,suit,120,88,cloth,true)
     const band=[]
     for(let j=0;j<=88;j++)for(let i=0;i<=120;i++){
       const roll=i/4
       const leather=smooth((roll-12.1)/.77)*smooth((27.7-roll)/.71)
       const patina=1-.18*leather-.31*smooth((roll-15.4)/1.9)*smooth((25-roll)/1.86)
       band.push(patina,patina,patina)
     }
     crown.geometry.setAttribute('color',new T.Float32BufferAttribute(band,3))
     crown.name='Folded crown'
     // The visor curves up at the corners and rolls down at the nose.
     const peak=(a,t)=>{
       const q=sin(a),s=cos(a),bend=t*t
       const w=(1.16+.68*smooth(t*1.32))*sqrt(max(0,1-bend))
       return place(-1.45+q*w+.18*t,-8.76-1.65*t+1.02*bend+.14*q*q*(1-bend)+s*.152*sqrt(max(0,1-bend)),
         -3.08-3.51*t+.19*q*q*(1-bend))
     }
     const visor=surface(cap,press,52,32,(u,t)=>peak(tau*u,t))
     visor.name='Visor'
     for(const sign of [-1,1]){
       stroke(cap,press,63,u=>cloth((sign>0?12.2:27)/30,u),u=>.051*sin(PI*u)**.44)
       stroke(cap,suit,70,u=>cloth((sign>0?15:25)/30,u),u=>.049*sin(PI*u)**.42)
       stroke(cap,suit,49,u=>peak(sign*PI/2,sin(u*PI*.5)),.066)
     }
     // The side darts converge into the gathered fold at the knuckles.
     for(const side of [-1,1]){
       const dart=t=>cloth((4+side*(3.87-2.7*sin(PI*t)**.85))/30,t)
       stroke(cap,press,76,dart,t=>.032*sin(PI*t))
     }
     stroke(cap,press,65,t=>cloth((4.14+.5*sin(t*PI))/30,t),t=>.042*sin(PI*t))
   }
 }

 // The eyes define a local horizontal datum. Broaden the skull and jaw,
 // emphasise the cheekbones, recede the temples and pinch the nose bridge.
 const head=group(base,-.893,2.36,-1.82)
 head.rotation.order='YXZ';head.rotation.x=.022;head.rotation.z=.027
 const {v,f}=data('statue-head')
 const pos=[]
 for(let i=0;i<v.length;i+=3){
   let [x,y,z]=v.slice(i,i+3).map(k=>k*.01)
   const ax=abs(x)
   const jaw=gauss(y+69,43)
   const brow=gauss(y-11-.105*(ax-27),10)*gauss(ax-29,27)
   const face=smooth((z-14)/37)
   const cheek=gauss(y+27,17)*gauss(ax-45,17)
   x*=.073*(1+.104*jaw+.048*gauss(y-62,32)-.066*gauss(ax,13)*face)
   const furrow=gauss(ax-7,2.8)*gauss(y-20,12)
   const eyelid=gauss(y-3.1,5)*gauss(ax-31,13)
   z=(z+face*(3.21*brow+2.21*cheek-1.69*furrow-2.63*gauss(y-37,17)*gauss(ax-52,20)+
       3.7*gauss(ax,17)*gauss(y+32,17)))*.066
   y-=face*(1.12*eyelid+1.08*gauss(y+68,8)*gauss(ax-24,11)+.47*sin(.66*x)*gauss(y-14,9))
   // Taper the neck into the collar, including the cropped shoulder
   // surface of the source mesh. Nothing can protrude from the lapels.
   const neck=smooth((-y-80)/54)*smooth((5.21-z)/2.97)
   const az=Math.atan2(x,z+1.44)
   const tendon=.24*gauss(abs(az)-.96-.012*(y+119),.21)
   const muscle=3.89+.39*smooth((-y-112)/28)+tendon+.056*cos(5*az)
   x=mix(x,muscle*sin(az),neck)
   z=mix(z,(muscle+.19)*cos(az)-1.49,neck)
   pos.push(V(x,y*.066-3.62*smooth((-y-112)/34),z))
 }
 const refined=smoothPatch(pos,f,.17)
 const skull=anatomy(head,skin,refined,f)
 // Subdivide each triangle with shared edge vertices. Project the new
 // vertices towards the tangent planes for softer cranial curvature.
 let faces=[]
 const edge=new Map(),normal=skull.geometry.attributes.normal
 function midpoint(a,b){
   const key=min(a,b)*10000+max(a,b)
   if(edge.has(key))return edge.get(key)
   const n=V().fromBufferAttribute(normal,a),m=V().fromBufferAttribute(normal,b)
   const point=refined[a].clone().lerp(refined[b],.5)
   const d=refined[b].clone().sub(refined[a])
   if(n.dot(m)>.29)point.addScaledVector(n,-.118*d.dot(n)).addScaledVector(m,.118*d.dot(m))
   const id=refined.push(point)-1
   edge.set(key,id);return id
 }
 for(let i=0;i<f.length;i+=3){
   const [a,b,c]=f.slice(i,i+3),p=midpoint(a,b),q=midpoint(b,c),r=midpoint(c,a)
   faces.push(a,p,r,p,b,q,r,q,c,p,q,r)
 }
 head.remove(skull)
 // Join adjacent regions at shared midpoints, including boundaries of
 // subdivided patches. This lets the hair, compressed eyelids and wrinkles
 // live in the facial surface itself with no overlays or floating parts.
 function refine(mask,limit){
   const edges=new Map(),out=[]
   function cut(a,b){
     const k=min(a,b)*1e6+max(a,b)
     if(edges.has(k))return edges.get(k)
     const p=refined[a],q=refined[b]
     if(p.distanceToSquared(q)<limit*limit||!(mask(p)||mask(q)))return -1
     const idx=refined.push(p.clone().lerp(q,.5))-1
     edges.set(k,idx)
     return idx
   }
   for(let i=0;i<faces.length;i+=3){
     const a=faces[i],b=faces[i+1],c=faces[i+2]
     const p=cut(a,b),q=cut(b,c),r=cut(c,a)
     if(p+q+r===-3)out.push(a,b,c)
     else if(p>=0&&q>=0&&r>=0)out.push(a,p,r,p,b,q,r,q,c,p,q,r)
     else {
       const ids=[a,p,b,q,c,r].filter(k=>k>=0)
       const h=refined.push(refined[a].clone().add(refined[b]).add(refined[c]).divideScalar(3))-1
       for(let j=0;j<ids.length;j++)out.push(h,ids[j],ids[(j+1)%ids.length])
     }
   }
   return out
 }
 const portrait=p=>p.z>2.63&&p.y<4.27&&p.y>-7.61&&abs(p.x)<4.89
 const hairline=p=>p.z>3.47&&p.y<1.6&&p.y>-7.35&&abs(p.x)<4.22
 faces=refine(portrait,.193)
 faces=refine(hairline,.14)
 // Refine the nape, ears, eyelids, brow, beard and mouth independently.
 // Shared edges preserve a continuous surface between the different cuts.
 faces=refine(p=>(p.y>-5.04&&p.y<3.13&&(p.z<1.64||abs(p.x)>4.81))||
   (hairline(p)&&(p.y>-.94||p.y< -3.16)),.087)
 faces=refine(p=>hairline(p)&&((p.y< -3.37&&abs(p.x)<2.75)||
   (p.y>-.43&&p.y<1.31&&abs(p.x)<3.8)),.083)
 smoothPatch(refined,faces,.22)
 const tint=[]
 for(const p of refined){
   const {x,y,z}=p,ax=abs(x),side=Math.sign(x),a=Math.atan2(ax,z+.19)
   // A dome above the prominent brow. Sweep the short fringe away
   // from the forehead and down behind the ears in two planes of cuts.
   const front=smooth((z-1.12)/3.13)
   const edge=3.65-1.31*smooth((a-.65)/.96)-2.14*smooth((a-1.56)/1.42)+.081*sin(14*a)
   const under=-.27-1.34*smooth((a-1.01)/.36)-2.54*smooth((a-1.71)/.66)+.065*sin(9*a)
   const hairCut=y+.56*sin(a*2.18)-.56*a+.122*sin(7*a+1.32*y)+.054*sin(13*a+y*2.71)
   const nape=smooth((a-.925)/.28)*smooth((edge-y+.089*sin(8*y+a*17))/.25)*
     smooth((y-under)/.41)*(1-smooth((ax-4.76)/.54)*smooth((z+2.33)/.54)*smooth((y+3.15)/.51)*smooth((1.45-y)/.67))
   const chisel=.033*sin(15.5*hairCut+sin(a*12))+.031*cos(23*hairCut+cos(18*a))-
     .048*gauss(sin(4*hairCut+.56*cos(a*8.51)+side),.44)
   const ear=smooth((ax-4.49)/.89)*gauss(y+.95,1.96)*gauss(z+.69,1.54)
   const eye=gauss(y,1.12)*gauss(ax-2.15,1.23)*front
   const pupil=ax-2.11
   const browY=.929-.079*(ax-2.3)**2+.013*sin(x*5.93)-.022*x+.036*sin(2.4*x)
   const brow=gauss(y-browY,.216)*smooth((ax-.33)/.45)*smooth((4.29-ax)/1.04)*front
   const browCut=.026*sin(23*(y-browY)-8.7*ax+.512*sin(x*8))
   const temple=gauss(ax-2.22,1.73)*front
   const lower=y+.62+.059*pupil-.194*pupil*pupil
   const upper=y-.322+.149*pupil*pupil-.037*side
   const lid=gauss(upper,.077)*gauss(pupil,1.036)*front
   const fold=gauss(upper-.163,.093)*gauss(pupil,.941)*front
   const pouch=gauss(lower,.162)*gauss(pupil,1.21)*front
   const bag=gauss(lower+.287,.099)*temple+.54*gauss(lower+.61,.081)*gauss(pupil,.92)*front
   const crows=(gauss(y+.24-.21*(ax-3),.083)+.77*gauss(y+.11+.28*(ax-3),.081)+
     .71*gauss(y+.43+.51*(ax-3),.067))*gauss(ax-3.65,.538)*front
   const frown=gauss(ax-.36-.13*(y-.75),.135)*gauss(y-1.14,.77)*front
   const crease=(gauss(y-2.28+.092*ax+.061*sin(3*x),.096)+
     .69*gauss(y-2.99+.058*x*x+.078*sin(3*x),.113)+
     .42*gauss(y-3.58+.04*x*x+.057*sin(x*4),.098))*gauss(x,2.74)*front
   const cheekLine=ax-2.11+.59*(y+3.41)+.112*(y+3.41)**2+.042*sin(5*y)
   const cheekFold=(gauss(cheekLine,.201)+.198*gauss(cheekLine-.37,.093))*gauss(y+3.55,1.28)*front
   const nostril=gauss(ax-.871,.33)*gauss(y+2.943+.19*ax,.181)*front
   // The whiskers radiate out from the philtrum. A second family of
   // longer, tapered cuts forms the divided point of the goatee.
   const whiskerY=-3.784-.087*ax-.084*ax*ax+.017*sin(3*x)+.008*x
   const fringeEnd=2.584+.071*side
   const thickness=.43+.166*gauss(ax-1.13,.83)-.244*smooth((ax-1.63)/.939)
   const whisker=front*smooth((fringeEnd-ax)/.613)*smooth((y+5.04)/.519)*
     smooth((thickness+.207-abs(y-whiskerY))/.429)
   // Follow individual locks down and outwards from the upper lip.
   // Modulate spacing and direction so the carved grooves fan naturally.
   const flow=ax+(.443+.178*ax)*(y+3.25)+.097*sin(2.64*ax+1.17*y)+.029*cos(6*y-3*ax)
   const streak=.038*sin(19*flow+.23*cos(4*x+y))+.024*cos(32*flow)+.028*sin(9*flow)
   const hairFlow=x*(1+.238*(-y-4.61))+.081*cos(2.61*y+sin(4*x))-.053*sin(x*4+2*y)
   const curl=.042*sin(8.52*hairFlow)+.037*sin(17*hairFlow+.78*cos(y*3+x))+
     .028*cos(25.22*hairFlow-.54*cos(y*2))-.048*gauss(sin(6.04*hairFlow),.43)
   const depth=gauss(ax,2.664)*smooth((3.01-ax)/1.21)*smooth((-y-4.834-.071*cos(3.83*x))/.587)*smooth((z-2.24)/2.37)
   const beard=depth*(.96+.042*cos(x*11-y*6))
   const jaw=gauss(y+6.43,1.36)*depth
   const cheek=gauss(ax-3.71,.88)*gauss(y+1.8,.86)*front
   const hollow=gauss(ax-3.54,1.094)*gauss(y+3.23,.904)*front
   const crown=smooth((y-1.36)/4.59)
   p.x*=1+.031*gauss(y-4.2,1.67)-.016*gauss(y+5.45,1.49)
   p.x+=side*((.175+chisel)*nape*sin(a)+.238*ear+.052*cheek-.038*hollow+
     .092*gauss(cheekLine-.328,.259)*gauss(y+3.31,1.12)*front-.125*jaw*ax+
     .045*whisker-.047*gauss(ax-.53,.37)*gauss(y+1.74,1.1)*front)
   p.z+=nape*(.175+chisel)*cos(a)+.068*ear+.098*cheek-.062*hollow+
     .299*gauss(y-3.61,2.46)*front+.312*gauss(ax,.77)*gauss(y+2.21,1.04)*front-
     .163*nostril+(.105+browCut)*brow+.055*lid-.047*fold+.062*pouch-.051*bag-
     .041*crows-.068*frown-.052*crease-.092*cheekFold-.038*eye+
     whisker*(.431+.193*gauss(ax-1.15,.75)-.098*gauss(x,.213)+streak)+
     beard*(.427+.256*gauss(ax-.89,1.08)+curl-.11*gauss(x,.216))+.351*jaw-.139*gauss(y+7.12,.403)*depth
   p.y+=.489*crown+.119*(y+.86)*ear-jaw*(.739+.29*curl)-
     whisker*(.068+.021*ax)-.074*eye-.069*gauss(ax,1.08)*gauss(y+2.42,.68)*front
   const value=1-.407*nape+.91*chisel*nape-.21*eye-.51*brow-.109*bag-.115*crows-
     .107*cheekFold-.098*frown-.054*crease-.142*fold-.313*nostril-.594*whisker-
     .655*beard+.96*curl*beard+1.19*streak*whisker+.057*cheek-.051*hollow
   tint.push(max(.098,value),max(.092,value),max(.085,value))
 }
 smoothPatch(refined,faces,.246)
 smoothPatch(refined,faces,.17)
 const bust=anatomy(head,skin,refined,faces)
 head.position.y=100-refined.reduce((h,v)=>max(h,v.clone().applyQuaternion(head.quaternion).y),0)
 bust.geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 for(const s of [-1,1]){
   const eye=group(head,-.044,4.69,s*2.13)
   // Carve a shallow iris and recessed pupil directly in a spherical
   // segment. The hidden back half of the eyeball is omitted.
   const sclera=new T.SphereGeometry(1,60,43,0,tau,0,PI*.526).rotateX(PI/2)
   const points=sclera.attributes.position
   const colour=[]
   for(let i=0;i<points.count;i++){
     const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
     const a=Math.atan2(y,x),r=Math.hypot(x,y)
     const pupil=smooth((.248-r)/.154)
     const iris=smooth((.419-r)/.118)
     const groove=gauss(r-.344,.04)
     const value=.749-.421*iris-.202*pupil-.131*groove+.037*sin(22*a)*iris*(1-pupil)
     colour.push(value,value,value)
     points.setXYZ(i,x*1.055,y*.933,z*1.013-.042*iris-.091*pupil-.031*groove)
   }
   sclera.computeVertexNormals()
   sclera.setAttribute('color',new T.Float32BufferAttribute(colour,3))
   const globe=mesh(eye,sclera,skin,0,-.118,-.065)
   globe.rotation.y=-.061
   globe.rotation.x=.036
 }
 // A compressed lower lip bridges the small opening in the anatomical
 // source mesh. The central cleft disappears into both mouth corners.
 const mouth=(x,t)=>{
   const fall=.042*x*x-.019*sin(2.3*x)
   const [dy,dz]=interp([[-.49,5.71],[-.337,6.38],[-.241,6.603],
     [-.13,6.704],[-.063,6.677],[0,6.531],[.045,6.689],[.143,6.771],
     [.291,6.708],[.43,6.04]],t)
   const corner=smooth((abs(x)-1.33)/.85)
   return [x,-4.57-fall+dy*(1-.71*corner),dz-.229*x*x-.438*corner]
 }
 grid(head,skin,60,30,(u,v)=>mouth((u-.5)*4.44,v))
 stroke(head,hair,39,t=>mouth((t-.5)*3.712,5/9),v=>.047*sin(PI*v))
 ellipsoid(head,0,-4.46,5.07,1.91,.57,.53,dark)
 // Account for the elevated viewing angle across the forecourt. Broaden
 // the shoulders and upper back, reduce the exposed neck and give the
 // coat more weight. Apply the same displacements to all attached details.
 base.updateMatrixWorld(true)
 const fromWorld=base.matrixWorld.clone().invert()
 base.traverse(o=>{
   if(!o.isMesh||o.parent===head||o.parent.parent===head)return
   const toBody=fromWorld.clone().multiply(o.matrixWorld),local=toBody.clone().invert()
   const geo=o.geometry,p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const v=V().fromBufferAttribute(p,i).applyMatrix4(toBody)
     const torso=smooth((v.y-30)/32)
     const lift=smooth((v.y-32)/42)*(1-smooth((v.y-81)/8))
     const width=1-(.73*smooth((abs(v.x)-13)/15))
     const shoulder=smooth((v.x-7.1)/8.14)*smooth((v.y-70.11)/6.54)
     v.y-=1.63*shoulder
     v.z+=.392*shoulder
     v.x*=1+.076*width+.036*torso*width
     v.z*=1+.073*width+.029*torso*width
     v.y+=2.18*lift-.74*smooth((v.y-76)/6)*smooth((v.z-1)/3)*width
     v.applyMatrix4(local)
     p.setXYZ(i,v.x,v.y,v.z)
   }
   geo.computeVertexNormals()
   const n=geo.userData.wrap,a=geo.attributes.normal
   if(n)for(let i=0;i<a.count;i+=n+1){
      const q=V().fromBufferAttribute(a,i).add(V().fromBufferAttribute(a,i+n)).normalize()
      a.setXYZ(i,q.x,q.y,q.z);a.setXYZ(i+n,q.x,q.y,q.z)
   }
 })
}
