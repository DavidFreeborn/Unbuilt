import {stoneOrder} from './palaceSculpture.js'
import * as T from 'three'
import {studio,PI,tau,sin,cos,arc} from './modernism.js'

// Front colonnade and four courtyard plan after the photographed maquette
// reproduced in De Palacio Legislativo a Monumento a la Revolución, p. 203.
// The main block is 114 x 112 m. Stairs project beyond its front elevation.
export function build({mat}){
 const w=studio(mat,1910)
 const {root,group,box,cylinder,panel,mesh,shell,paint,glazing,deep,steel,bronze,glass,strut}=w
 const buff=paint(0xd4c5a9,'stone'),limestone=paint(0xe4d7be,'limestone'),ivory=paint(0xeee1cd,'marble')
 const coursed=paint(0xcabda8,'ashlar'),plinth=paint(0xb2a58f,'granite'),soffit=paint(0xaa9b87,'stone')
 const copper=paint(0x617872,'copper'),ridge=paint(0x53665b,'copper'),gold=paint(0xc39a56,'gold'),oak=paint(0x69432d,'wood')
 function cornice(g,x,y,z,width,d){
   for(const [b,h,t,m] of [[0,.23,0,buff],[.23,.21,.1,limestone],[.44,.12,.3,soffit],[.56,.39,.51,limestone],[.95,.18,.57,ivory],[1.13,.13,.39,buff],[1.26,.18,.53,limestone]]){
     box(g,x,y+b+h/2,z,width+t,h,d+t,m)
   }
 }
 const {column,pediment,anthemion,lion,eagle,urn}=stoneOrder(w,{buff,limestone,ivory,soffit,bronze,gold})
 function archWindow(g,x,z,y,w,h){
   const r=w/2,t=h-r
   const line=arc(14,u=>[x+r*cos(u*PI),y+t+r*sin(u*PI)])
   const around=arc(14,u=>[x+(r+.25)*cos(u*PI),y+t+(r+.25)*sin(u*PI)])
   panel(g,0,0,z-.441,[[x+r,y],...line,[x-r,y]],.462,soffit,0)
   panel(g,0,0,z,[[x+r,y],...line,[x-r,y]],.11,deep,0)
   panel(g,0,0,z+.04,[...line,...around.reverse()],.32,buff,0)
   for(const s of [-1,1])box(g,x+s*(r+.125),y+t/2,z+.18,.25,t,.35,limestone)
   box(g,x,y+t,z+.19,w+.7,.2,.54,limestone)
   box(g,x,y-.1,z+.15,w+.6,.34,.59,limestone)
   box(g,x,y+h+.02,z+.31,.48,.54,.37,ivory)
   glazing(g,x,y+t*.5,z+.15,w,t,2,3,bronze,glass)
 }
 // Structural ranges leave courtyards open to the sky. Each roof is a
 // separate pitched shell with a metal ridge and recessed rain gutters.
 function range(g,w,d,h,rise){
   box(g,0,2.37,0,w,4.74,d,plinth)
   box(g,0,(h+4.72)/2,0,w-.42,h-4.72,d-.42,coursed)
   for(const [y,t,extra,m] of [[.47,.94,.34,buff],[4.44,.32,.33,buff],[4.73,.23,.47,limestone],[h-1.24,.32,.27,buff],[h-.42,.67,.42,limestone]]){
     box(g,0,y,0,w+extra,t,d+extra,m)
   }
   // Keep the metal pan, standing folds and gutter in the same section.
   // The old triangular ends disappeared into the top stone course, while
   // the raised folds emerged again beyond its edge.
   const eave=h+.163,peak=h+rise,slope=(peak-eave)/(w*.5)
   const skin=x=>peak-slope*x
   panel(g,0,0,-d/2,[[-w/2,h-.142],[w/2,h-.142],[w/2,eave],[0,peak],[-w/2,eave]],d,copper,0)
   box(g,0,peak+.026,0,.313,.172,d+.155,ridge)
   box(g,0,peak+.116,0,.247,.043,d+.167,copper)
   const n=Math.round(d/1.08)
   for(const s of [-1,1]){
     // The strip turns down into an open copper gutter. The stone fascia
     // lies below the tray and the rolled rim, clear of all exposed folds.
     const x=w*.5
     const gutter=[[x-.112,skin(x-.112)+.007],[x+.045,eave+.002],[x+.062,h+.042],
       [x+.131,h+.009],[x+.284,h+.009],[x+.352,h+.061],[x+.352,h+.184],
       [x+.391,h+.184],[x+.391,h+.047],[x+.295,h-.027],[x+.093,h-.027],
       [x+.025,h+.037],[x+.004,eave-.038],[x-.112,skin(x-.112)-.048]]
     panel(g,0,0,-d/2-.017,gutter.map(([u,v])=>[u*s,v]),d+.034,ridge,0)
     cylinder(g,s*(x+.372),h+.184,0,.035,d+.06,copper,12).rotation.x=PI*.5
     for(let i=0;i<n;i++){
       const z=d*(-.5+(i+.5)/n)
       const point=(r,off)=>[s*r,skin(r)+off,z]
       strut(g,point(.121,.014),point(x-.161,.014),.061,ridge,4)
       strut(g,point(.131,.041),point(x-.181,.041),.033,copper,8)
       if(i%2===0){
         box(g,s*(x+.351),h+.062,z,.124,.052,.088,bronze)
         strut(g,[s*(x+.171),h-.161,z],[s*(x+.374),h+.061,z],.043,bronze,6)
       }
     }
   }
 }
 const roofRange=(x,z,w,d,h,rise,rotation=0)=>{
   const f=group(root,rotation,z,x)
   range(f,w,d,h,rise)
   return f
 }
 for(const s of [-1,1]){
   roofRange(s*49.69,-2.65,14.59,106.5,19.4,2.42)
   roofRange(s*28.23,44.62,12.25,29.12,19.41,2.26,PI/2)
   roofRange(s*28.23,-47.62,16.5,28.92,19.4,2.81,PI/2)
   roofRange(s*28.23,0,13.22,29.15,16.64,1.93,PI/2)
 }
 roofRange(0,0,27.81,111,24.8,4.31)
 // Windows and the low continuous mouldings of the courtyard elevations.
 for(const s of [-1,1])for(const t of [-1,1]){
   const mid=t>0?22.48:-22.94
   for(const edge of [13.85,42.45]){
     const g=group(root,(edge<14?1:-1)*s*PI/2,mid,s*edge)
     for(let k=-3;k<=3;k++){
       archWindow(g,k*4,0,5.36,2.4,7.73)
       box(g,k*4,15.66,-.138,2.37,2.03,.476,buff)
       glazing(g,k*4,15.66,.16,2.2,1.82,2,1,steel,deep)
     }
   }
   for(const z of [6.51,t>0?38.57:39.46]){
     const g=group(root,z<7?(t>0?0:PI):(t>0?PI:0),z*t,28.22*s)
     for(let k=-3;k<=3;k++)archWindow(g,k*3.84,0,5.36,2.23,7.42)
   }
 }
 // Main front, with a clear passage behind the columns.
 for(const s of [-1,1]){
   const g=group(root,0,0,s*35.49)
   box(g,0,2.42,52.83,43.01,4.84,6.31,plinth)
   box(g,0,4.79,52.83,43.56,.29,6.64,limestone)
   box(g,0,17.62,52.71,43.27,2.5,6.41,buff)
   cornice(g,0,18.86,52.76,43.47,6.75)
   box(g,0,20.78,54.48,43.14,1.11,2.67,coursed)
   box(g,0,21.36,54.48,43.29,.17,2.85,ivory)
   for(let k=0;k<13;k++){
     const x=(k-6)*3.19
     column(g,x,54.54,4.91,11.46,.59)
     archWindow(g,x,50.64,5.31,1.9,8.78)
   }
   for(let i=0;i<52;i++)box(g,(i-25.5)*.81,18.69,56,.39,.47,.37,limestone)
   box(g,s*20.52,10.58,52.98,1.86,11.69,5.94,coursed)
   box(g,s*20.52,15.91,52.98,2.11,.89,6.11,limestone)
   for(let k=0;k<12;k++){
     box(g,(k-5.5)*3.21,2.19,56.02,1.56,1.48,.1,buff)
     box(g,(k-5.5)*3.21,2.19,56.106,1.28,1.2,.089,soffit)
   }
 }
 for(let j=1;j<4;j++){
   const g=group(root,j*PI/2)
   const z=j===2?55.9:56.96
   for(let i=0;i<26;i++){
     const x=(i-12.5)*4.12
     if(x<-49.4&&j===1||x>49.4&&j===3)continue
     if(j!==2||Math.abs(x)>14){
       archWindow(g,x,z,5.47,2.15,7.92)
       box(g,x,2.62,z+.03,1.68,1.15,.16,deep)
       box(g,x,14.08,z+.022,2.55,.22,.653,buff)
       box(g,x,15.69,z-.124,1.93,1.57,.476,buff)
       glazing(g,x,15.69,z+.17,1.76,1.4,2,1,bronze)
     }
     box(g,x+2.06,10.81,z+.12,.78,12,.62,limestone)
     box(g,x+2.06,16.86,z+.25,1.11,.46,.76,ivory)
   }
   cornice(g,0,17.97,z-.41,111.23,1.24)
 }
 for(const s of [-1,1]){
   const g=group(root,s>0?0:PI)
   const d=s>0?60.2:59.81
   box(g,0,2.43,d-2.33,28.93,4.86,5.09,coursed)
   box(g,0,4.83,d-2.31,29.46,.41,5.44,ivory)
   for(let j=0;j<8;j++)column(g,(j-3.5)*3.44,d-1.14,5,14.27,.71,22)
   for(let j=0;j<5;j++){
     const x=(j-2)*4.87
     box(g,x,10.86,55.56,3.52,11.72,.37,soffit)
     glazing(g,x,14.78,55.81,3.11,3.66,3,2,bronze)
     for(const k of [-1,1]){
       box(g,x+k*.74,8.83,55.84,1.45,7.57,.34,oak)
       for(let l=0;l<4;l++)box(g,x+k*.74,6.12+l*1.76,56.04,1.17,1.55,.12,bronze)
       box(g,x+k*.16,7.22,56.18,.1,1.27,.13,gold)
       for(const Y of [6.72,7.72])box(g,x+k*.16,Y,56.06,.083,.08,.25,gold)
     }
   }
   box(g,0,21.23,d-2.57,29,3.96,5.89,buff)
   for(let i=-4;i<=4;i++){
     box(g,i*3.27,21.24,d+.42,1.03,3.66,.31,limestone)
     for(let k=-1;k<=1;k++)box(g,i*3.27+k*.31,21.26,d+.61,.16,3.26,.1,ivory)
   }
   cornice(g,0,23.18,d-2.57,29.2,6.13)
   panel(g,0,0,55.47,[[-14.41,24.51],[14.41,24.51],[0,29.39]],d-55.71,copper,0)
   panel(g,0,0,d-.37,[[-14.71,24.4],[14.71,24.4],[0,29.6]],1.41,limestone,0)
   panel(g,0,0,d+1.02,[[-13.21,24.85],[13.21,24.85],[0,29]],.12,soffit,0)
   pediment(g,d+1.14)
   for(const k of [-1,1]){
     strut(g,[0,29.6,d+1.12],[k*14.71,24.41,d+1.12],.29,ivory,5)
     anthemion(g,k*14.07,24.79,d+.77,.89,limestone)
   }
 }
 // Entrance flight and solid parapets.
 for(let i=0;i<28;i++){
   const h=5.022*(i+1)/28
   // Extend the last tread back to the portico slab at z = 60.61.
   const bed=i===27?.045:0
   box(root,0,h/2,71.84-i*.407-bed/2,32.1-i*.14,h,.418+bed,limestone)
 }
 for(const s of [-1,1]){
   strut(root,[s*16,.56,71.99],[s*14.08,5.56,60.25],.53,buff,4)
   for(const [x,y,z] of [[16,1.67,71.43],[14.12,6.32,60.51]]){
     box(root,x*s,y/2,z,1.84,y,2.11,coursed)
     box(root,x*s,y,z,2.11,.31,2.34,ivory)
     if(x===16)lion(root,x*s,y+.155,z,-s)
     else urn(root,x*s,y+.155,z,.612)
   }
 }
 // The centre rises in a succession of square plinths followed by an
 // octagonal drum. A ring of oculi distinguishes the outer metal shell.
 box(root,0,25.59,0,32.37,9.52,32.37,coursed)
 cornice(root,0,29.98,0,32.43,32.43)
 box(root,0,32.11,0,32.93,1.38,32.93,limestone)
 cornice(root,0,32.76,0,33,33)
 box(root,0,34.72,0,31.69,1.13,31.69,buff)
 for(const s of [-1,1])for(const t of [-1,1]){
   const x=15.38*s,z=15.38*t
   box(root,x,34.81,z,2.41,3.77,2.41,limestone)
   urn(root,x,36.695,z,1.121)
 }
 cylinder(root,0,39.54,0,13.83,10.1,coursed,8).rotation.y=PI/8
 for(let j=0;j<8;j++){
   const g=group(root,j*PI/4)
   if(j%2===0){
     if(j%4!==0)for(let k=-1;k<=1;k++){
       glazing(g,k*3.48,26.92,16.28,2.67,2.32,3,2,bronze,deep)
       box(g,k*3.48,28.28,16.48,2.94,.35,.73,limestone)
       box(g,k*3.48,25.64,16.48,2.94,.27,.73,limestone)
     }
     for(const s of [-1,1]){
       box(g,s*14.69,25.17,16.37,1.71,9.51,1.26,limestone)
       box(g,s*14.69,29.04,16.44,2.3,1.28,1.38,ivory)
     }
   }
   for(let k=-2;k<=2;k++){
     column(g,k*2.29,13.76,35.22,9.27,.49,14)
     glazing(g,k*2.29,39.69,12.82,1.45,6.11,2,4,bronze,deep)
   }
 }
 for(const [r,y,h,m] of [[15.74,44.51,.68,buff],[16.03,44.94,.27,ivory],[15.67,45.52,1,limestone],[15.94,46.15,.37,ivory]]){
   cylinder(root,0,y,0,r,h,m,8).rotation.y=PI/8
 }
 const dome=mesh(root,new T.SphereGeometry(14.57,112,24,0,tau,0,PI/2),copper,0,46.22,0)
 dome.scale.y=.73
 for(let j=0;j<32;j++){
   const g=group(root,j*PI/16)
   for(let i=0;i<19;i++){
     const p=a=>[0,46.22+10.72*sin(a*PI/40),14.63*cos(a*PI/40)]
     strut(g,p(i),p(i+1),j%4?.095:.22,ridge,6)
   }
   if(j%2===0){
     const f=group(g,0,11.95)
     f.position.y=52.54
     f.rotation.x=-.75
     cylinder(f,0,0,.14,.82,.33,deep,20).rotation.x=PI/2
     mesh(f,new T.TorusGeometry(.87,.15,8,24),buff,0,0,.29)
   }
 }
 for(const [r,y,h,m,t] of [[4.25,56.47,.54,limestone,4.12],[3.92,57.01,.56,coursed,3.31],[3.55,57.57,.18,ivory,3.65],[2.93,57.75,.91,bronze,2.24],[2.61,58.66,.19,buff,2.61],[1.74,58.85,.4,bronze,1.56]]){
   cylinder(root,0,y+h/2,0,r,h,m,16,t)
 }
 eagle(root)
 return root
}
