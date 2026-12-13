import * as T from 'three'
import {studio,tau,PI,sin,cos,radial} from './modernism.js'

// Measure against the 1929 competition elevation in Slavic Review.
// 300 m over 821 units. The two vanes sit on opposite sides of the cone.
export function build({mat}){
 const {root,box,group,cylinder,mesh,glass,steel,deep,pale,white,paint,strut,shell,glazing}=studio(mat,1929)
 const red=paint(0x983938,'metal'),black=paint(0x24262a,'metal')
 const stone=paint(0xbcb4a8,'ashlar'),deck=paint(0xa7a39a)
 const zinc=paint(0x9d9d94,'metal'),shadow=paint(0x5e5c56,'stone')
 const disc=(r,y,h,m,R=r)=>cylinder(root,0,y+h/2,0,r,h,m,144,R)
 const trim=(r,y,t,m)=>mesh(root,new T.TorusGeometry(r,t,6,148),m,0,y,0).rotation.x=PI/2
 // Three concentric stages. Monumental public steps, bronze doors, narrow
 // continuous clerestory and a lower, shorter turn of the rising ramp.
 disc(88,0,1.1,stone)
 disc(86,1.1,9.82,stone,85)
 disc(85.59,10.92,.58,pale)
 disc(67,11.5,5.2,deep)
 disc(72.42,16.7,1.64,shadow)
 disc(72.63,18.34,.61,pale)
 disc(56.31,18.95,15.82,stone)
 disc(56.42,34.77,.47,black)
 disc(56.9,35.24,.76,pale)
 for(let i=0;i<104;i++){
   const a=i*tau/104,g=group(root,a)
   box(g,0,14.11,67.62,.26,5.2,1.69,zinc)
   box(g,0,16.32,67.62,4.17,.28,1.81,steel)
   if(i%4===0){
     box(g,0,14.1,69.2,.72,5.2,3.54,shadow)
     glazing(g,0,23.6,56.3,5.6,1.38,3,1,steel,deep)
   }
 }
 for(const s of [-1,1]){
   const g=group(root,s===1?0:PI)
   // The stair heads must clear the projecting cornices (r = 85.59
   // and 72.63). Extend the landings back to the chord at each flank.
   function flight(foot,head,level,rise,n,width,taper,landing,m){
     const run=(foot-head)/n
     for(let i=0;i<n;i++){
       const h=rise*(i+1)/n
       box(g,0,level+h/2,foot-(i+.5)*run,width-taper*i,h,run,m)
     }
     box(g,0,level+(rise+.015)/2,(head+landing)/2,width-taper*(n-1),rise+.015,head-landing,m)
   }
   flight(108.91,85.65,0,11.5,65,45,.19,83.72,white)
   flight(84.01,72.67,11.5,7.45,42,29,0,71,deck)
   for(const k of [-1,1]){
     strut(g,[k*22.2,.78,108.91],[k*16.18,12.2,85.65],.61,pale,4)
     strut(g,[k*14.32,12.49,84.01],[k*14.32,19.82,72.67],.43,stone,4)
   }
   box(g,0,24.55,57,24,11.2,5.903,shadow)
   glazing(g,0,24.2,59.98,20,10.35,12,3,black,deep,.17,.28)
   for(let k=-4;k<=4;k++){
     box(g,k*2,21.11,60.19,.068,2,.085,zinc)
     for(const Y of [20.27,21.95])box(g,k*2,Y,60.061,.074,.08,.248,zinc)
   }
   box(g,0,30.24,59,26,.6,11,pale)
   for(const k of [-1,1])box(g,k*11.9,24.39,60.8,.75,11.06,5.8,stone)
 }
 // The shell contracts towards its waist. Narrow glazing strips break the
 // cladding rhythm, while the ramp remains materially separate.
 const radius=y=>43.7-(y-36)*.181
 disc(43.48,36,137,shadow,radius(173)-.22)
 const shade=[0xbbbbb5,0xb0b3af,0xa6aeac,0xc2c0b5].map(c=>paint(c,'metal'))
 const {face,close}=shell(root)
 for(let i=0;i<132;i++){
   const a=tau*i/132,b=tau*(i+1)/132
   for(let j=0;j<24;j++){
     const y=36+137*j/24,h=137/24
     // Surround each cassette with a folded return. Adjacent rebates meet
     // on the same uninterrupted course line, including at the glazing.
     const band=(u,v,d)=>[[u,v],[1-u,v],[1-u,1-v],[u,1-v]].map(([t,q])=>{
       const Y=y+q*h,R=radius(Y)+d
       const A=radial(a,Y,R),B=radial(b,Y,R)
       return A.map((x,k)=>(1-t)*x+t*B[k])
     })
     let rim=band(0,0,.048)
     function fold(u,v,d,m){
       const inside=band(u,v,d)
       for(let k=0;k<4;k++){
         const next=(k+1)%4
         face(m,rim[k],rim[next],inside[next],inside[k])
       }
       rim=inside
     }
     const lite=i%11<2
     const m=lite?deep:shade[(i%11===4||i%11===8)?2:(j+i)%4===0?1:0]
     fold(.007,.002,.048,black)
     fold(.013,.004,.096,steel)
     fold(.021,.006,.111,lite?zinc:m)
     if(lite){
       fold(.046,.014,.111,steel)
       fold(.056,.018,.085,zinc)
       fold(.063,.022,.013,black)
     }
     face(m,...rim)
   }
   if(i%3===0)strut(root,radial(a,36,radius(36)+.19),radial(a,173,radius(173)+.19),.108,zinc,16)
 }
 close()
 for(let i=0;i<8;i++){
   // Lean the clerestory with the cone about its sill. Vertical
   // glazing projects through the first turn of the promenade.
   const pivot=group(group(root,i*PI/4),0,43.7)
   pivot.position.y=36
   pivot.rotation.x=-Math.atan(.181)
   const g=group(pivot,0,-43.7)
   g.position.y=-36
   glazing(g,0,43.83,43.99,6.58,15.64,4,4,black,deep,.15)
   for(const s of [-1,1])box(g,s*3.42,43.85,43.09,.52,15.71,2.38,black)
   box(g,0,51.79,42.9,7.47,.47,2.96,steel)
 }
 // Thick helical slab with radial bearings, perimeter posts and guard wires.
 function promenade(start,end,angle,turns,inset,width,climb=t=>t){
   const S=shell(root),n=Math.round(138*turns)
   // Leave the final few metres level at each end, with a return
   // into the first terrace and a guarded lookout at the waist.
   const landing=start===36?5:2
   const point=(t,d,h)=>{
     const y=start+climb(Math.min(1,t*n/(n-landing)))*(end-start)
     return radial(angle+turns*t*tau,y+h,inset(y)+d)
   }
   for(let j=0;j<n;j++){
     const p=(k,d,h=0)=>point((j+k)/n,d,h)
     S.face(pale,p(0,0),p(0,width),p(1,width),p(1,0))
     S.face(shadow,p(0,0,-.69),p(1,0,-.69),p(1,width,-.69),p(0,width,-.69))
     S.face(steel,p(0,width,-.69),p(1,width,-.69),p(1,width),p(0,width))
     S.face(deck,p(1,0,-.69),p(0,0,-.69),p(0,0),p(1,0))
     if(!j)S.face(steel,p(0,0,-.69),p(0,width,-.69),p(0,width),p(0,0))
     if(j===n-1){
       S.face(steel,p(1,0,-.69),p(1,0),p(1,width),p(1,width,-.69))
       for(const d of [.84,width/2,width-.08])strut(root,p(1,d),p(1,d,1.26),.075,steel,8)
       for(const h of [.39,.76,1.26])strut(root,p(1,.26,h),p(1,width-.08,h),h>1?.081:.048,steel,5)
     }
     if(j%5===0&&!(start<36&&Math.abs(angle+turns*tau*j/n-PI)<.24))
       strut(root,p(0,-.51,-3.24),p(0,width-.67,-.6),.31,steel,4,.23)
     strut(root,p(0,width-.08),p(0,width-.08,1.26),.075,steel,5)
     for(const h of [.39,.76,1.26])strut(root,p(0,width-.08,h),p(1,width-.08,h),h>1?.081:.048,steel,5)
   }
   S.close()
 }
 // Clear the rear porch by easing from the steeper first section to
 // the shallower approach to the terrace over a fifth of the run.
 function climb(t){
   if(t<.46)return 1.66*t
   if(t>.66)return 1-.16*(1-t)
   return 1.66*t-3.75*(t-.46)**2
 }
 promenade(18.95,36.015,.58,.83,()=>56,6.5,climb)
 promenade(36,173,-1.12,5.73,y=>radius(y)-.22,5.27)
 // Read the dark inscription across the light apron in the original
 // elevation. Each figure is a single bevelled casting with a proper
 // counter. Their backs are bedded into the drum along their entire width.
 const enamel=paint(0x262b2d,'iron'),apron=paint(0xd0cabd,'metal')
 disc(19.18,172.28,.72,shadow)
 disc(19.38,173,.43,zinc)
 disc(19.26,173.43,1.86,steel,17.92)
 disc(17.92,175.29,.42,enamel)
 disc(17.65,175.71,8.06,apron)
 disc(18.07,183.77,.45,steel)
 disc(18.26,184.22,.65,pale)
 disc(12.72,184.87,5.17,deep)
 disc(14.31,190.04,1.46,steel)
 trim(17.66,176.06,.118,zinc)
 trim(17.66,183.44,.127,zinc)
 // Turned heads on the retaining strips, flush with the backing plates.
 for(let i=0;i<144;i++){
   const g=group(root,i*tau/144)
   for(const y of [176.34,183.21]){
     strut(g,[0,y,17.622],[0,y,17.698],.069,steel,14,.063)
     strut(g,[0,y,17.686],[0,y,17.739],.049,zinc,6,.043)
   }
 }
 for(let i=0;i<48;i++){
   const g=group(root,i*tau/48)
   box(g,0,187.46,12.81,.146,5.2,.38,zinc)
   if(i>4&&i<44)box(g,0,179.75,17.643,.051,7.41,.094,zinc)
 }
 const contour=(pts,path=new T.Shape())=>{
   path.moveTo(...pts[0])
   for(const p of pts.slice(1)){
     if(p.length===2)path.lineTo(...p)
     else if(p.length===4)path.quadraticCurveTo(...p)
     else path.bezierCurveTo(...p)
   }
   path.closePath()
   return path
 }
 const one=contour([[-.77,2.75],[.025,3.4],[.27,3.4],[.27,.32],[.85,.32],[.85,0],[-.79,0],[-.79,.32],[-.17,.32],[-.17,2.87],[-.77,2.39]])
 const four=contour([[.207,3.4],[.622,3.4],[.622,1.08],[.991,1.08],[.991,.729],[.622,.729],[.622,0],[.202,0],[.202,.729],[-1.01,.729],[-1.01,1.106]])
 four.holes.push(contour([[.202,2.687],[-.639,1.08],[.202,1.08]],new T.Path()))
 const nine=contour([[.514,1.52],[.405,1.378,.223,1.302,-.025,1.302],[-.718,1.302,-.947,1.667,-.952,2.341],[-.96,3.063,-.591,3.429,-.008,3.429],[.699,3.429,.963,3.057,.963,2.127],[.963,.472,.506,-.023,-.258,-.018],[-.569,-.018,-.806,.113],[-.733,.465],[-.115,.159,.471,.405,.514,1.52]])
 nine.holes.push(contour([[.485,2.044],[.508,2.805,.386,3.078,-.02,3.078],[-.355,3.078,-.512,2.834,-.512,2.387],[-.512,1.946,-.403,1.655,-.027,1.655],[.245,1.655,.446,1.855,.485,2.044]],new T.Path()))
 const two=contour([[-.902,.275],[-.33,.937,.564,1.94,.505,2.475],[.488,3.239,-.314,3.259,-.632,2.637],[-.954,2.802],[-.59,3.719,.905,3.708,.929,2.513],[.964,1.838,.248,1.001,-.362,.37],[.975,.37],[.975,0],[-.902,0]])
 ;[one,four,nine,two].forEach((glyph,i)=>{
   const g=group(root,(i-1.5)*.222)
   // Follow the cylindrical apron right across each die. The raised
   // polished rim and narrow return distinguish black vitreous enamel
   // from the shadow of the letters.
   for(const [z,depth,lip,bevel,material] of [[17.59,.126,.069,.043,steel],[17.761,.097,.036,.032,zinc],[17.874,.063,.008,.019,enamel]]){
     const geo=new T.ExtrudeGeometry(glyph,{depth,bevelEnabled:true,bevelSize:lip,bevelThickness:bevel,bevelSegments:5,curveSegments:30})
     const p=geo.getAttribute('position')
     for(let j=0;j<p.count;j++){
       const a=p.getX(j)*1.61/17.65,r=z+p.getZ(j)
       p.setXYZ(j,sin(a)*r,p.getY(j)*1.68,cos(a)*r)
     }
     geo.computeVertexNormals()
     mesh(g,geo,material,0,176.88,0)
   }
 })
 // Rain funnel. Keep the reflected inner surface open to the sky. The
 // slender light rings project beyond the flared wall as in the drawing.
 const U=shell(root)
 const r=y=>13.56+(y-191.5)*.321
 for(let i=0;i<144;i++){
   const a=tau*i/144,b=tau*(i+1)/144
   const v=(a,y,d=0)=>radial(a,y,r(y)+d)
   for(let j=0;j<19;j++){
     const y=191.5+j*5.66,Y=y+5.66
     U.face(i%8===0?shade[1]:shade[3],v(a,y),v(b,y),v(b,Y),v(a,Y))
     U.face(i%6===0?steel:zinc,v(b,y,-1),v(a,y,-1),v(a,Y,-1),v(b,Y,-1))
   }
   U.face(steel,v(a,299.04),v(b,299.04),v(b,299.04,-1),v(a,299.04,-1))
   if(i%2===0)strut(root,v(a,191.5,.08),v(a,299,.08),.092,steel,4)
 }
 U.close()
 trim(r(299)-.44,299,.69,zinc)
 for(let j=0;j<7;j++){
   const y=195+j*10.79,R=r(y)+4.1
   trim(R,y,.46,white)
   trim(R,y+.53,.18,black)
   for(let i=0;i<28;i++)strut(root,radial(i*tau/28,y,R-4.48),radial(i*tau/28,y,R),.129,zinc,5)
 }
 // Two triangular vanes. A very dark reverse face follows the published
 // illustration. Their folding lines are structural inferences.
 for(const s of [-1,1]){
   const blade=shell(root)
   const tone=s===1?red:black
   const A=[2*s,42,55*s],B=[8*s,190,29*s],C=[52*s,300,17*s]
   const point=(i,j,d)=>A.map((v,k)=>v+(B[k]-v)*i+(C[k]-v)*j+(k===2?d:0))
   const a=d=>point(0,0,d*s),b=d=>point(1,0,d*s),c=d=>point(0,1,d*s)
   blade.face(tone,a(.41),c(.41),b(.41))
   blade.face(tone,a(-.41),b(-.41),c(-.41))
   for(const [p,q] of [[a,b],[b,c],[c,a]])blade.face(tone,p(.41),q(.41),q(-.41),p(-.41))
   blade.close()
   for(let k=1;k<=31;k++){
     const y=42+258*k/32
     const P=y<190?[(y-42)/148,0]:[(300-y)/110,(y-190)/110]
     for(const h of [-.42,.42])strut(root,point(...P,h),point(0,k/32,h),.061,tone,4)
   }
   for(const y of [195,212,226,244,261]){
     const P=[(300-y)/110,(y-190)/110]
     const q=point(...P,0),a=Math.atan2(q[0],q[2])
     strut(root,radial(a,y,r(y)-.4),q,.49,steel,6)
   }
 }
 return root
}
