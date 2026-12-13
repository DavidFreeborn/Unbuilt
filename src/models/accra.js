// David Adjaye, 2018 design. Each of thirteen roof bays has its own
// inverted curve. At the clerestories the inner bays turn up into a peak.
import {workshop} from './workshop.js'
import * as T from 'three'
export function build({mat}){
 const {root,group,mesh,box,cylinder,rand}=workshop(mat,731)
 const pale=mat('marble',0xe5ddcf),stair=mat('stone',0xc8bdae),wall=mat('concrete',0xd9d2c7)
 const dark=mat('metal',0x463932),bronze=mat('bronze',0xb38d62),glas=mat('glass',0x45616a)
 const roof=mat('roof',0x8b8881),soffit=mat('wood',0x916044)
 const slats=[0x673b26,0x744832,0x825035,0x593526,0x8a5940].map(c=>mat('wood',c))
 const wood=()=>slats[Math.floor(rand()*slats.length)]
 const half=59,base=6.6
 function beam(g,a,b,w,d,m){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a))
   const o=box(g,...a,v.length(),w,d,m)
   o.position.addScaledVector(v,.5)
   o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize())
 }
 box(root,0,base/2,0,133,base,158,wall)
 for(const sign of [-1,1]){
   const g=group(root,sign===1?0:Math.PI)
   // Stair landings and inset markers on each of the two processional fronts.
   for(let i=0;i<40;i++){
     const z=79+i*.425+Math.floor(i/10)*1.25
     const h=base*(40-i)/40,d=(i%10===9&&i<39?1.25:0)+.425
     box(g,0,h/2,z+d*.5,133,h,d,stair)
     box(g,0,h-.035,z+d,.001+133,.052,.047,pale)
     for(let j=-5;j<=5;j++)box(g,j*12,h-.08,z+d+.026,.47,.094,.033,i%3===0?bronze:dark)
   }
   for(let j=-6;j<=6;j++){
     const z=10*j
     for(const h of [1.02,3.14,5.27])box(g,66.675,h,z,.15,.074,9.91,dark)
     for(let i=0;i<7;i++)box(g,66.668,3.15,z+i*1.4-4.2,.18,4.5,.12,bronze)
     box(g,66.54,3.16,z,.12,4.3,9.88,glas)
     box(g,66.55,5.77,z,1.4,.59,10,pale)
   }
   // A concave glass screen behind a deep timber brise-soleil.
   for(let i=-32;i<=32;i++){
     const x=i*1.52,z=51.4+5.4*(x/49)**2
     const crest=14.54+6.38*Math.abs(x/half)**2.14
     const bay=group(g,-Math.atan(x*.0045),z,x)
     const width=1.52*Math.hypot(1,x*.0045)
     box(bay,0,(base+crest)/2,0,width-.029,crest-base,.14,glas)
     box(bay,-.76,(base+crest)/2,.2,.082,crest-base,.28,dark)
     box(bay,0,base+3.1,.28,1.55,.18,.41,bronze)
     box(bay,0,base+3.32,.52,1.54,.29,1.13,wood())
     const y=Math.abs(i)<25?base+3.41:base
     const lamella=wood()
     // Staved fins with brass shoes, edge strips and recessed fixing pins.
     for(let j=0;j<5;j++){
       const d=.43+.29*j
       box(bay,0,(y+crest)*.5,d,.252,crest-y,.281,lamella)
       for(const s of [-1,1])box(bay,s*.117,(y+crest)*.5,d+.143,.014,crest-y,.024,dark)
     }
     for(const h of [y+.058,crest-.058])box(bay,0,h,1.016,.29,.116,1.48,bronze)
     for(let k=0;k<2;k++){
       const h=k===0?y+.247:crest-.247
       cylinder(bay,0,h,1.747,.035,.053,bronze,12).rotation.x=Math.PI*.5
     }
     if(Math.abs(i)<25){
       for(const s of [-1,1]){
         box(bay,s*.7,8.12,.38,.082,3,.21,wood())
         box(bay,s*.037,8.12,.193,.06,3,.19,lamella)
         for(const h of [6.71,9.52])box(bay,s*.36,h,.22,.68,.132,.18,lamella)
         cylinder(bay,s*.119,7.92,.416,.024,.74,bronze,16)
         for(const h of [7.62,8.22])cylinder(bay,s*.119,h,.289,.022,.26,bronze,12).rotation.x=Math.PI/2
       }
     }
   }
 }
 const envelope=(j,x)=>{
   const u=Math.abs(x/half)
   return Math.max(15.8+6.39*u**2.14,33.75-[0,5.6,7.9,10.9,13.3,15.9,17.92][Math.abs(j)]-15.9*u**.78+3.3*u*u)
 }
 const segments=96
 for(let j=-6;j<=6;j++){
   const z=j*10
   // Joined ribbons share endpoint coordinates even across the steep
   // centre ridge. This closes the old gaps between rotated blocks.
   function strip(h,w,d,m,shift=0){
     const pos=[],idx=[]
     for(let i=0;i<=segments;i++){
       const x=half*(2*i/segments-1),y=envelope(j,x)+h
       for(const [s,t] of [[1,1],[-1,1],[-1,-1],[1,-1]])pos.push(x,y+s*w*.5,z+shift+t*d*.5)
       if(i===0)continue
       for(let k=0;k<4;k++){
         const a=(i-1)*4+k,b=(i-1)*4+(k+1)%4
         idx.push(a,b,a+4,b,b+4,a+4)
       }
     }
     const n=4*segments
     idx.push(0,2,1,0,3,2,n,n+1,n+2,n,n+2,n+3)
     const geom=new T.BufferGeometry()
     geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     geom.setIndex(idx)
     const expanded=geom.toNonIndexed()
     expanded.computeVertexNormals()
     mesh(root,expanded,m,0,0,0)
   }
   strip(-.53,.89,9.82,wall)
   strip(-.048,.13,9.82,roof)
   strip(-1.06,.172,9.82,soffit)
   for(const s of [-1,1]){
     strip(-.6,1.31,.147,pale,s*4.921)
     strip(.059,.062,.076,bronze,s*4.905)
     strip(-1.02,.047,.08,dark,s*4.97)
   }
   for(let i=0;i<segments;i++){
     const x=half*(2*i/segments-1),xx=x+2*half/segments
     const y=envelope(j,x),yy=envelope(j,xx)
     // Upstands and actual vertical lights where one band clears the next.
     for(const sign of [-1,1]){
       const neighbour=j+sign
       if(Math.abs(neighbour)>6)continue
       const under=envelope(neighbour,(x+xx)/2),gap=(y+yy)*.5-1.17-under
       if(gap>.015){
          const cz=z+sign*4.72
          box(root,(x+xx)/2,under+gap*.5,cz,xx-x+.04,gap+.15,.16,glas)
          box(root,x,under+gap*.5,cz,.156,gap+.62,.53,wood())
       }
     }
     box(root,x,y-.028,z,.045,.16,9.68,bronze)
     for(const f of [.2,.5,.8]){
       box(root,x+(xx-x)*f,y*(1-f)+yy*f-1.19,z,.049,.109,9.73,wood())
     }
   }
   for(const sign of [-1,1]){
     const g=group(root,sign===1?0:Math.PI)
     // The staggered outer blades are separate from the raking supports.
     for(let i=0;i<4;i++){
       box(g,half,15.62,z+i*2.5-3.75,1,13.04,2.33,pale)
       box(g,half-.03,9.06,z+i*2.5-3.75,.97,.2,2.49,wall)
     }
     beam(g,[49.5,base,z-4.8],[58.8,21.8,z-4.8],1.04,1.16,pale)
     beam(g,[48.3,base,z-4.8],[57.65,21.8,z-4.8],.19,.98,wall)
     const length=Math.abs(j)===6?0:9.99
     if(!length)continue
     box(g,49,12.7,z,.32,12.2,length,glas)
     for(let i=0;i<9;i++){
       const c=z+(i-4)*10/9
       box(g,49.74,12.7,c,1.16,12.15,.169,wood())
       for(const y of [6.73,18.67])box(g,49.74,y,c,1.2,.18,.22,bronze)
     }
   }
 }
 // Freestanding campanile and slim cross on the platform.
 box(root,-58,21.1,73,2.82,29,2.82,pale)
 for(let i=0;i<21;i++)box(root,-58,7.1+1.35*i,73,2.85,.025,2.85,wall)
 for(let i=0;i<4;i++)box(root,-58.85+.56*i,33.6,74.44,.35,2.95,.09,bronze)
 box(root,-58,38.25,73,.215,5.5,.21,bronze)
 box(root,-58,39.21,73,2.57,.22,.21,bronze)
 return root
}
