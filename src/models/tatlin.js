import {rolledHelix} from './spiralSteel.js'
// Contracting double helix modelled on an inclined cone. Equal angular
// stations produce shorter truss bays towards the top. All chambers at rest.
import * as T from 'three'
import {studio,tau} from './monumental.js'
export function build({mat}){
 const w=studio(mat)
 const {root,box,paint,beam,lathe,group,grid,round,ring,tube}=w
 const red=paint(0x963d30,'redsteel'),inside=paint(0x76332a,'redsteel'),highlight=paint(0xab4834,'redsteel')
 const steel=paint(0x514846,'iron'),rivets=paint(0x60352b,'redsteel')
 const stone=paint(0xa69e8b,'concrete'),window=paint(0x627d8e,'glass')
 const sky=paint(0x8c9b9e,'metal'),metal=paint(0x394f5e,'iron'),glass=paint(0x6e8994,'glass')
 const gasket=paint(0x202a29,'metal'),roof=paint(0x6d787b,'roof'),cap=paint(0xaeaa97,'metal')
 const {cos,sin,PI}=Math
 const centre=y=>y*.315
 const forward=(x,y,z)=>[x+centre(y),y,z]
 const radius=y=>177-166*((y-6)/371)
 const polar=(a,y,r)=>forward(r*Math.sin(a),y,r*Math.cos(a))
 // A straight rolled I-section with short fillets at the root and
 // a bevel on the four exposed toes. One continuous exterior avoids
 // the shared end faces of a web sandwiched between two box flanges.
 const rolled=(()=>{
   const q=[[.079,0],[.079,.342],[.087,.371],[.109,.389],[.366,.389],
     [.39,.413],[.39,.478],[.368,.5],[0,.5]]
   const top=[...q,...q.slice(0,-1).reverse().map(([x,z])=>[-x,z])]
   const outline=[...top,...top.slice(1,-1).reverse().map(([x,z])=>[x,-z])]
   const p=outline.map(([x,z])=>new T.Vector2(x,z))
   const geom=new T.ExtrudeGeometry(new T.Shape(p),{bevelEnabled:false,depth:1,steps:1})
   geom.translate(0,0,-.5)
   geom.rotateX(-PI/2)
   return geom
 })()
 const heads=new Map()
 function head(g,x,y,z,r,sign,n=10){
   if(!heads.has(n)){
     const h=new T.SphereGeometry(1,n,4,0,tau,0,PI*.543)
     h.scale(1,.762,1)
     heads.set(n,h)
   }
   const o=w.mesh(g,heads.get(n),rivets,x,y,z)
   o.scale.setScalar(r)
   o.rotation.x=sign*PI/2
 }
 // Align rolled sections with a reference axis. A central web and
 // separate flange plates expose the depth of the structure at eye level.
 function spar(a,b,d,m=red,axis=[0,1,0]){
   const y=new T.Vector3(...b).sub(new T.Vector3(...a))
   const L=y.length()
   if(L<.025)return
   if(d<.95)return beam(root,a,b,d,m,d*.58)
   y.normalize()
   const x=y.clone().cross(new T.Vector3(...axis))
   if(x.lengthSq()<.0001)x.crossVectors(y,new T.Vector3(0,0,1))
   x.normalize()
   const z=x.clone().cross(y)
   const g=group(root)
   g.position.set(...a).addScaledVector(y,.5*L)
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
   const member=w.mesh(g,rolled,m,0,0,0)
   member.scale.set(d,L+.058,d)
   if(L>d*5&&d>1.8){
     const n=Math.ceil(L/(d*2.9))
     for(let i=1;i<n;i++)box(g,0,L*(i/n-.5),0,d*.61,.14,d*.93,m===red?inside:m)
     if(L>36)for(const side of [-1,1]){
       const pitch=Math.ceil(L/34)
       for(let j=0;j<pitch;j++){
         const y=L*((j+.5)/pitch-.5)
         const plate=group(g,side<0?PI:0,side*d*.497)
         plate.position.y=y
         const a=.331*d,h=1.365,r=.095
         w.panel(plate,0,0,0,[[-a+r,-h],[a-r,-h],[a,-h+r],[a,h-r],[a-r,h],
           [-a+r,h],[-a,h-r],[-a,-h+r]],.052*d,inside,.024)
         for(let i=-1;i<=1;i++)for(const k of [-1,1]){
           head(plate,k*d*.244,i*.908,.052*d+.019,.141,1,d>2?10:8)
         }
       }
     }
   }
 }
 const between=(a,b,t)=>a.map((v,k)=>v*(1-t)+b[k]*t)

 // A trussed inclined spine, from the rear bearing to the aerial.
 const spine=(u,i)=>{
   const y=5+374*u
   return forward(-(1-u)*162-12*sin(PI*u)+((i&1)?1:-1)*(12-8*u),y,(i<2?-1:1)*(15-10*u))
 }
 for(let j=0;j<17;j++){
   const p=i=>spine(j/17,i),q=i=>spine((j+1)/17,i)
   for(let i=0;i<4;i++){
     const k=i^(i===0||i===3?1:2)
     spar(p(i),q(i),4.5-2*j/17,inside)
     spar(p(i),p(k),2.5,red)
     spar(p(i),q(k),1.7,highlight)
     spar(p(k),q(i),1.7,red)
   }
 }
 // Two continuous lattice girders. The choice of inclination, colour and
 // pitch is interpretive, since Tatlin's model and elevations disagree.
 const bays=64,turns=3
 const height=t=>6+371*(1-(11/177)**t)/(1-11/177)
 const hub=(t,k,i=0)=>{
   const a=tau*t*turns+PI*k-PI*.5,y=height(t),r=radius(y)
   return polar(a,y+((i&1)?4.8+r*.058:0),r-(i>1?2.5+r*.053:0))
 }
 rolledHelix(w,hub,bays,turns,{red,highlight,inside,rivets})
 // Connect each half-turn to the next and to the annular footing.
 const n=8
 for(let k=0;k<2;k++)for(let j=0;j<=n*(2*turns-1);j++){
   const t=j/(2*n*turns),a=tau*t*turns-PI*.5+k*PI
   const y=height(t),hi=height(t+1/(2*turns))
   // Land the inter-turn braces on the inner chord. The outer flange
   // and its cover plate remain continuous across each main connection.
   const start=hub(t,k,2),end=hub(t+1/(2*turns),1-k,2)
   const d=.69+radius(y)*.0128
   const bearing=group(root,a,start[2],start[0])
   bearing.position.y=start[1]
   bearing.scale.setScalar(d)
   round(bearing,0,0,-.648,.648,.443,inside,24)
   for(const s of [-1,1]){
     const flange=group(bearing)
     if(s<0)flange.rotation.x=PI
     lathe(flange,0,0,0,[[.392,.596],[.496,.596],[.517,.619],[.517,.699],
       [.498,.721],[.395,.721],[.361,.742],[0,.742]],red,d>1.98?20:14)
   }
   if(j<n){
     const foot=polar(a,6.7,170)
     if(j!==0)spar(foot,start,d,inside,[sin(a),0,cos(a)])
     const pedestal=group(root,a,foot[2],foot[0])
     box(pedestal,0,7.1,0,6.6,1.45,7,steel)
     box(pedestal,0,7.83,0,5.6,.42,6.13,red)
     for(const s of [-1,1])for(let h=-2;h<=2;h++)
       round(pedestal,s*2.35,h*1.24,8.04,8.36,.22,rivets,6)
   }
   spar(start,end,d,red,[sin(a),0,cos(a)])
   if(j%2===0&&t<.75){
     const next=hub(t+1/(n*turns),k,2)
     spar(next,end,.75,inside)
   }
 }
 // Annular ground support and two crossing transfer trusses over the void.
 lathe(root,0,0,0,[[147,0],[183,0],[183,1.5],[181,1.5],[181,5],[149,5],[149,0]],stone,160)
 lathe(root,0,0,0,[[149,5],[179,5],[179,7],[149,7],[149,5]],red,160)
 ring(root,72,164,g=>{
   box(g,0,6.1,0,2.8,2.6,33,inside)
   box(g,0,3.35,17.5,4,5,2.4,stone)
   box(g,0,5.78,17.64,4.59,.42,2.76,steel)
   for(const s of [-1,1]){
     box(g,s*1.15,3.23,18.76,.23,3.89,.22,rivets)
     box(g,0,6.8,s*14.1,13.95,.28,.64,steel)
   }
   box(g,0,7.54,16,15.9,.25,2.08,steel)
   for(const h of [8.24,8.89])box(g,0,h,16.86,15.92,.102,.1,inside)
   for(let k=-3;k<=3;k++)box(g,k*2.25,8.24,16.86,.099,1.46,.104,red)
 })
 for(const s of [-1,1]){
   for(const z of [-47,47]){
     const a=t=>[s*t*154,6,z],b=t=>[s*t*154,16,z]
     spar(a(0),a(1),3.1,red)
     spar(b(0),b(1),3.1,highlight)
     for(let i=0;i<13;i++){
       if(i!==0||s===1)spar(a(i/13),b(i/13),1.6)
       spar(a(i/13),b((i+1)/13),1.5,inside)
     }
   }
 }
 for(let i=-4;i<=4;i++){
   const x=i*18
   spar([x,14,-47],[x,14,47],4.4,steel)
   spar([x,6,-47],[x,6,47],2.5,inside)
   for(let j=-4;j<4;j++)spar([x,j%2?6:14,j*11.75],[x,j%2?14:6,(j+1)*11.75],2,red)
 }
 // Glazing and individual mullions give the rotating solids a scale.
 function glazed(g,x,y,z,w,h,d){
   box(g,x,y+h*.5,z,w,h,d,glass)
   box(g,x,y+h+.16,z,w-.28,.32,d-.28,roof)
   for(let x=-50;x<=50;x+=5)box(g,x,y+h+.354,0,.053,.085,d-.28,metal)
   for(let i=0;i<4;i++){
     const face=group(g,i*PI/2,z,x)
     const width=i%2?d:w,depth=i%2?w:d
     for(let j=0;j<=48;j++){
       const X=width*(j/48-.5)
       box(face,X,y+h*.5,depth*.5,j%4?.14:.45,h,j%4?.38:.76,metal)
       if(j%4===0)box(face,X,y+h*.5,depth*.5+.41,.21,h,.12,sky)
       else box(face,X,y+h*.5,depth*.5+.21,.054,h,.088,sky)
     }
     for(let j=0;j<=24;j++){
       const Y=y+h*j/24
       box(face,0,Y,depth*.5,width+.66,j%4?.58:1.36,j%4?.73:1.16,j%4?sky:metal)
       box(face,0,Y+.37,depth*.5+.38,width+.66,.068,.46,metal)
       if(j<24)box(face,0,Y+1.49,depth*.5+.13,width,.113,.14,metal)
     }
     // Roof parapet and maintenance rail.
     box(face,0,y+h+.8,depth*.5,width+.66,.22,.82,sky)
     box(face,0,y+h+1.01,depth*.5,width+.25,.088,.09,metal)
     for(const z of [.12,.66])box(face,0,y+h+1.28+z,depth*.5,width,.088,.095,metal)
     for(let k=-24;k<=24;k++)box(face,width*k/48,y+h+1.44,depth*.5,.105,1.08,.105,metal)
   }
 }
 for(const [lo,hi,r] of [[16,22,37],[132,151,18],[227,249,6],[294,308,7],[322,364,4]]){
   const a=forward(0,lo,0),b=forward(0,hi,0)
   tube(root,a,b,r*.61,metal,36)
   for(const y of [lo,hi]){
     round(root,centre(y),0,y-.65,y+.65,r,steel,64)
     round(root,centre(y),0,y+.65,y+.89,r*.93,sky,64)
   }
   for(let j=0;j<20;j++){
     const p=tau*j/20
     spar(polar(p,lo,r*.89),polar(p+.15,hi,r*.75),Math.min(.94,r*.066),red)
   }
 }
 const cube=group(root,-.24,0,centre(77))
 glazed(cube,0,22,0,110,110,110)
 // Roof-level transfer bearing. A conical truss bridges the difference
 // in centres between the cube and the pyramid. Decks meet the truss
 // continuously, with radial outriggers and a perforated maintenance ring.
 function cradle(lo,hi,r1,r2,n){
   const plate=(y,r)=>{
     const c=centre(y)
     round(root,c,0,y-.21,y+.21,r,metal,n*3)
     round(root,c,0,y===lo?y-1:y+.18,y===lo?y-.18:y+1.16,r-.77,steel,n*3)
     for(const sign of [-1,1])round(root,c,0,y+.22*sign-.062,y+.22*sign+.062,r+.24,sky,n*3)
     for(let i=0;i<n;i++){
       const a=i*tau/n
       const p=polar(a,y,r-1.37)
       round(root,p[0],p[2],y+.27,y+.47,.155,steel,6)
       const node=group(root,a,p[2],p[0])
       box(node,0,y,1.48,1.46,.85,.66,inside)
       box(node,0,y,1.89,.91,.49,.15,red)
     }
   }
   plate(lo,r1);plate(hi,r2)
   for(let i=0;i<n;i++){
     const a=tau*i/n,b=a+tau/n
     const left=polar(a,lo,r1-.76),right=polar(b,lo,r1-.76)
     const crown=polar((a+b)/2,hi,r2-.76)
     spar(left,crown,1.15,inside)
     spar(right,crown,1.15,red)
     spar(polar(a,lo,r1*.43),left,1,steel)
   }
   const mid=.5*(lo+hi),r=.5*(r1+r2)-1.13
   lathe(root,centre(mid),mid,0,[[r-.35,-.32],[r+.57,-.32],[r+.57,.32],[r-.35,.32],[r-.35,-.32]],red,96)
 }
 cradle(133.21,148.82,33.24,39.18,32)
 cradle(232,247.93,6.88,21.64,18)
 cradle(295.28,306.34,15.54,13.91,18)
 const top=forward(0,232,0)
 box(root,centre(151),150.4,0,89.62,1.63,89.62,metal)
 box(root,centre(151),149.54,0,89.76,.21,89.76,sky)
 // Each glazing bar lies in a frame parallel to the face. Its inner
 // rebate crosses the glass while the cap projects beyond the seal.
 function framed(start,end,N,width,depth,m,offset=0){
   const y=new T.Vector3(...end).sub(new T.Vector3(...start))
   const len=y.length()
   if(len<.005)return
   const x=y.normalize().clone().cross(N).normalize(),z=x.clone().cross(y)
   const g=group(root)
   g.position.set(...start).addScaledVector(y,len*.5).addScaledVector(z,offset)
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
   return box(g,0,0,0,width,len+.12,depth,m)
 }
 const point=(a,u)=>polar(a,151,63).map((v,i)=>v*(1-u)+top[i]*u)
 for(let j=0;j<4;j++){
   const a=PI/4+PI*j/2,b=a+PI/2
   const contour=(u,v)=>between(point(a,v),point(b,v),u)
   const left=point(a,0),right=point(b,0)
   const normal=new T.Vector3(...right).sub(new T.Vector3(...left)).cross(
        new T.Vector3(...top).sub(new T.Vector3(...left))).normalize()
   grid(root,window,2,3,contour)
   const sill=group(root,PI/2*(j+1),0,centre(151))
   for(let k=-13;k<=13;k++){
     box(sill,k*3.3,150.38,44.84,.38,1.4,.29,steel)
     for(const sign of [-1,1])box(sill,k*3.3,150.38+sign*.39,45.02,.16,.16,.16,cap)
   }
   for(let i=0;i<24;i++){
     const k=i/24
     const p=contour(k,0),q=contour(k,.97)
     if(!i){
       spar(p,top,1.3,metal)
       tube(root,p,top,.59,metal,10)
     }else{
       const major=i%4===0
       framed(p,q,normal,major?.54:.27,.27,gasket,.018)
       framed(p,q,normal,major?.45:.178,major?.57:.25,metal,.185)
       framed(p,q,normal,major?.21:.075,.08,sky,major?.479:.317)
     }
     const A=contour(0,k),B=contour(1,k),floor=i%4===0
     framed(A,B,normal,floor?1.06:.31,.39,gasket,.025)
     framed(A,B,normal,floor?.91:.22,floor?.78:.48,metal,.34)
     framed(A,B,normal,floor?.44:.123,.097,sky,floor?.742:.59)
     if(floor&&k<.9){
       for(let l=0;l<=24;l+=2){
         const at=new T.Vector3(...contour(l/24,k)).addScaledVector(normal,.804)
         const bolt=round(root,at.x,at.z,at.y-.085,at.y+.085,.109,cap,6)
         bolt.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal)
       }
     }
   }
 }
 const cylinder=group(root,0,0,centre(272))
 round(cylinder,0,0,249,294,28,glass,144)
 round(cylinder,0,0,294,294.55,28.11,roof,144)
 round(cylinder,0,0,248.36,249.13,27.71,steel,144)
 ring(cylinder,72,28,g=>{
   box(g,0,271.5,0,.32,45,.64,gasket)
   box(g,0,271.5,.35,.22,45,.28,metal)
   box(g,0,271.5,.51,.092,45,.073,sky)
   box(g,0,294.6,-13.9,.08,.11,27.54,steel)
   box(g,0,295.09,0,.096,1.23,.095,metal)
 })
 lathe(cylinder,0,295.69,0,[[27.94,-.054],[28.07,-.054],[28.07,.054],[27.94,.054]],metal,144)
 for(let i=0;i<=12;i++)round(cylinder,0,0,248.8+3.75*i,249.51+3.75*i,28.6,i%2?sky:metal,72)
 // Radio chamber and projecting aerial.
 lathe(root,centre(315),308,0,Array.from({length:15},(_,i)=>[17*cos(i*PI/28),17*sin(i*PI/28)]),window,48)
 round(root,centre(315),0,307,309,17.8,metal,48)
 tube(root,forward(0,363.4,0),forward(0,375.14,0),3.32,steel,18)
 round(root,centre(378),0,374,383,5,inside,12)
 round(root,centre(378),0,382,400,1.22,red,12,.76)
 for(const y of [387,393])spar([centre(378)-8,y,0],[centre(378)+8,y,0],1,inside)
 for(let i=0;i<24;i++){
   const a=tau*i/24
   const at=j=>[centre(315)+17.08*cos(j*PI/20)*sin(a),308+17.08*sin(j*PI/20),17.08*cos(j*PI/20)*cos(a)]
   for(let j=0;j<10;j++)tube(root,at(j),at(j+1),.15,metal,6)
 }
 return root
}
