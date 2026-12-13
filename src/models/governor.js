import * as T from 'three'
import {studio,PI,arc} from './modernism.js'

// Gorlin, figs. 1, 20, 35–37 and 40–44. Map the positive and negative
// patterns in fig. 36 to the same horizontal coordinate, in metres.
export function build({mat}){
 const {root,box,group,mesh,cylinder,panel,white,pale,concrete,steel,glass,deep,paint,rand,strut,strand,glazing,rail}=studio(mat,1953)
 const umber=paint(0x87664e,'wood'),ochre=paint(0xb58338,'plaster'),blue=paint(0x426176,'plaster'),red=paint(0x9b492f,'plaster')
 const dark=paint(0x595a55,'concrete'),lining=paint(0xcdc3aa),bronze=paint(0x695341,'bronze')
 const slab=(y,w,d,h,m)=>box(root,0,y+h/2,0,w,h,d,m)
 const X=t=>(t-378)*.091
 slab(0,63.3,55.2,.47,concrete)
 slab(.47,63.57,55.48,.16,pale)
 slab(.63,63.19,55.16,.17,pale)
 // Continue the top tread to the upper slab at z = 27.58.
 for(let i=0;i<5;i++){
   const bed=i===4?.116:0
   box(root,0,(i+1)*.08,29.5-i*.4-bed/2,11.6,(i+1)*.16,.408+bed,white)
 }
 // The screen, the five-bay structural grid and the curtain wall are
 // separate layers. Some divisions only run part of the height.
 slab(.8,54.78,37.8,11.28,dark)
 slab(12.08,58.54,49.2,.52,pale)
 slab(12.6,58.95,49.3,.16,concrete)
 slab(12.76,41.44,32.12,7.14,lining)
 slab(19.9,46.52,40.4,.64,pale)
 for(let j=0;j<2;j++){
   const g=group(root,j*PI)
   glazing(g,0,6.46,19.02,54.6,11.28,32,5,bronze)
   for(let k=0;k<=5;k++){
     const x=X(83+118*k)
     box(g,x,6.45,21.46,.69,11.44,1.05,concrete)
     box(g,x,1.042,21.46,.95,.484,1.31,lining)
     box(g,x,11.96,21.46,1.11,.36,1.38,pale)
   }
   for(const x of [-2.3,2.3]){
     box(g,x,2.92,19.25,4.18,4.23,.23,umber)
     for(let i=-7;i<8;i++)box(g,x+i*.262,2.92,19.38,.224,4.2,.075,i%5===0?red:umber)
     box(g,x-Math.sign(x)*1.83,2.56,19.53,.082,1.78,.092,bronze)
     for(const y of [1.79,3.33])box(g,x-Math.sign(x)*1.83,y,19.43,.09,.074,.2,bronze)
   }
   // The principal uprights stand continuously. Split each transom
   // either side of a post. Reveal joints and inset coloured spandrels
   // keep the different concrete pours clear even at grazing angles.
   const posts=[[83],[185],[239],[314],[442],[569],[671],[121,3.345,7.485],[363,0,5.875],[521,0,5.875]]
   for(const [u,lo=0,hi=11.28] of posts){
     box(g,X(u),.8+(lo+hi)/2,23.8,.22,hi-lo,1.56,pale)
   }
   const transom=(a,b,y)=>{
     const points=[a,...posts.filter(([u])=>u>a&&u<b).map(([u])=>u).sort((a,b)=>a-b),b]
     for(let i=0;i<points.length-1;i++){
       const l=X(points[i])+.11,r=X(points[i+1])-.11
       box(g,(l+r)/2,.8+y,23.797,r-l,.22,1.538,pale)
       box(g,(l+r)/2,.8+y-.111,24.441,r-l-.018,.023,.037,lining)
     }
   }
   for(const a of [[83,121,3.46],[121,239,7.37],[239,363,3.46],[363,521,5.76],[569,671,5.76]])transom(...a)
   for(const [a,b,lo,hi,m] of [[121,139,0,3.57,red],[216,239,0,3.57,concrete],[239,260,0,3.35,concrete],[363,385,0,5.65,ochre],[501,521,0,5.65,pale],[569,607,3.46,5.65,blue],[569,607,5.87,7.37,blue]]){
     const l=X(a)+(posts.some(([u])=>a===u)?.112:0),r=X(b)-(posts.some(([u])=>b===u)?.112:0)
     box(g,(l+r)/2,.8+(lo+hi)/2,24.006,r-l,hi-lo,.79,m)
     box(g,(l+r)/2,.8+hi-.024,24.403,r-l-.013,.047,.041,lining)
   }
   for(let k=0;k<40;k++)box(g,0,12.761,5.86+k*.467,58.72,.013,.028,concrete)
   rail(g,0,12.76,24.23,58.04,1.12,steel)
   // Deep sill and mullions of the setback guest rooms.
   for(let i=-12;i<=12;i++){
     const x=i*1.64
     const span=i%6===0?1.36:.98
     glazing(g,x,16.37,16.1,span,1.2,1,1,bronze,deep)
     box(g,x,15.67,16.29,span+.13,.18,.54,pale)
     for(const s of [-1,1])box(g,x+s*(span/2+.05),16.43,16.26,.13,1.37,.51,pale)
     if(Math.abs(i)<3)box(g,x,18.66,16.31,1.46,.23,.72,concrete)
   }
   for(let i=-2;i<=2;i++){
     const x=i*8.7
     for(const s of [-1,1])box(g,x+s*.37,16.33,17.91,.43,7.148,1.34,pale)
   }
 }
 for(let j=0;j<2;j++){
   const g=group(root,(j+.5)*PI)
   box(g,0,6.46,28.07,48.92,11.32,2.11,concrete)
   for(let i=-6;i<=6;i++){
     const x=3.32*i,y=3.71+((i+6)%4)*1.58
     glazing(g,x,y,29.17,1.28,2.03,1,2,steel,deep)
     panel(g,x,y,29.22,[[.56,-1.14],[1.77,-.65],[1.77,1.49],[.56,1.14]],.24,pale,0)
     box(g,x,y-1.11,29.43,1.52,.15,.7,pale)

   }
   // The accommodation behind the side terrace is shorter than the
   // screen at street level. Cut the clerestory into its own four bays.
   for(let bay=-2;bay<2;bay++)for(const s of [-1,1]){
     const x=7.22*(bay+.5)+s*1.45
     glazing(g,x,16.34,20.78,1.59,1.33,1,1,steel,glass)
     box(g,x,15.62,20.907,1.88,.146,.485,pale)
     for(const sign of [-1,1])box(g,x+sign*.848,16.364,20.875,.112,1.373,.353,pale)
     box(g,x,17.078,20.875,1.841,.168,.455,pale)
   }
   rail(g,0,12.76,29.08,48.43,1.1)
   for(let i=-2;i<=2;i++)box(g,i*7.22,16.38,21.34,.71,7.13,.91,pale)
 }
 // Governor's floor. The grid of opening coordinates cuts the outer walls
 // into solid areas, recessed glazing and pairs of projecting narrow piers.
 slab(20.54,42.1,36.2,8.38,dark)
 slab(28.92,46.52,40.4,.61,pale)
 const windows=[[125,183,2.2,5.81],[219,239,2.2,4.11],[267,395,2.2,5.81],[464,506,2.2,5.81],[524,616,2.2,4.11]]
 for(let j=0;j<4;j++){
   const g=group(root,j*PI/2)
   const wide=j%2===0,z=wide?19.45:22.51
   const scale=wide?1:40.4/46.52,extent=wide?23.26:18.7
   const bays=wide?windows:[[136,198,3.12,5.1],[222,242,1.05,3.7],[261,289,4.41,6.77],[326,470,2.1,6.48],[539,598,4.15,6.39]]
   let a=-extent
   const wall=(l,r,lo,hi)=>box(g,(l+r)/2,20.54+(lo+hi)*.5,z,r-l,hi-lo,1.5,pale)
   for(const [left,right,lo,hi] of bays){
     const l=X(left)*scale,r=X(right)*scale
     wall(a,l,0,8.38)
     wall(l,r,0,lo)
     wall(l,r,hi,8.38)
     glazing(g,(l+r)/2,20.54+(lo+hi)/2,z-.61,r-l,hi-lo,Math.max(1,Math.round((r-l)/1.9)),hi-lo>3.2?2:1,steel)
     box(g,(l+r)/2,20.5+lo,z+.27,r-l,.1,1.22,lining)
     a=r
   }
   wall(a,extent,0,8.38)
   if(wide)for(const pos of [183,314,441,572])for(const s of [-1,1]){
     box(g,X(pos)+s*.27,23.79,z+.88,.23,5.28,.45,concrete)
   }
   box(g,0,29.96,z+.5,wide?46.49:39.45,.88,.45,pale)
   box(g,0,30.43,z+.5,wide?46.56:39.36,.08,.54,lining)
 }
 // Barsati viewing terrace over the roof garden. Both sides of the deck
 // are curved. The slab turns up to form end parapets.
 for(const x of [-7.3,7.3])for(const z of [-1,10])box(root,x,32.16,z,1.26,5.53,1.34,pale)
 const line=t=>33.69+4.09*(2*t-1)**2
 const lo=arc(72,t=>[30*t-15,line(t)])
 const hi=arc(72,t=>[30*t-15,line(t)+2.24-.69*(2*t-1)**2])
 panel(root,0,0,-3.6,[...lo,[15,40.74],[13.7,40.48],...hi.slice(4,-4).reverse(),[-13.7,40.48],[-15,40.74]],17.6,pale,0)
 for(const z of [-3.44,13.84]){
   // Keep the 2.8 m mouth of the roof stair open and return the
   // handrail along its flanks. The far edge is continuous.
   const railPoint=x=>[x,line((x+15)/30)+3.24-.69*(x/15)**2,z]
   const xs=hi.slice(4,-4).map(([x])=>x)
   const spans=z<0?[[...xs.filter(x=>x<-4.4),-4.4],[-1.6,...xs.filter(x=>x>-1.6)]]:[xs]
   for(const span of spans)strand(root,span.map(railPoint),.055,steel,6)
   for(let i=4;i<=68;i+=4)if(z>0||hi[i][0]<-4.4||hi[i][0]>-1.6)
     strut(root,[...hi[i],z],railPoint(hi[i][0]),.043,steel,5)
   if(z<0)for(const x of [-4.4,-1.6]){
     const top=railPoint(x)
     strut(root,[x,top[1]-1,z],top,.043,steel,8)
     strut(root,[x,37.07,-3.59],top,.055,steel)
   }
 }
 for(const x of [-13,-8.5,5,15]){
   box(root,x,29.91,15.28,4.4,.76,4.95,white)
   box(root,x,30.3,15.28,3.9,.06,4.39,umber)
 }
 // The prayer room emerges near the front of the roof. Its opening
 // faces away from the principal elevation, towards the north.
 const chamber=group(root,PI,10.08,2.71)
 chamber.position.y=30.2
 chamber.rotation.x=0
 const shape=new T.CatmullRomCurve3([new T.Vector3(0,-1.92,0),new T.Vector3(0,.27,0),new T.Vector3(0,1.24,1.3),new T.Vector3(0,2.12,3.19)])
 mesh(chamber,new T.TubeGeometry(shape,22,1.65,36,false),white,0,0,0)
 mesh(chamber,new T.TubeGeometry(shape,22,1.47,36,false),mat('concrete',0x7d6857,1,{side:T.BackSide}),0,0,0)
 const lip=mesh(chamber,new T.TorusGeometry(1.56,.105,9,48),white,0,2.12,3.19)
 lip.rotation.x=-.43
 cylinder(chamber,0,.39,.13,1.59,.21,deep,48).rotation.x=.44
 box(root,4.6,32.13,-11.3,4.7,5.24,5.84,concrete)
 box(root,4.6,34.8,-11.3,4.93,.21,6.03,pale)
 glazing(root,4.6,31.26,-8.33,2.53,3.48,2,1,bronze,deep)
 const going=(14.958-3.6)/36
 for(let j=0;j<36;j++)box(root,-3,29.55+.184*j,-14.958+(j+.5)*going,2.83,.28,going,pale)
 const flight=group(root,0,-9.25,-3)
 flight.position.y=32.54
 flight.rotation.x=-Math.atan(.184/.316)
 box(flight,0,0,0,2.72,.36,13.11,concrete)
 for(const x of [-4.4,-1.6]){
   strut(root,[x,30.54,-14.8],[x,37.07,-3.59],.055,steel)
   for(let j=0;j<36;j+=3)strut(root,[x,29.55+.184*j,-14.8+j*.316],[x,30.56+.184*j,-14.8+j*.316],.045,steel)
 }
 return root
}
