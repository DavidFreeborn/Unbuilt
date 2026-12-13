import {studio,PI,arc} from './modernism.js'

// Fraga, pp. 142–144. Scale from the 70 m eaves and measure the final
// elevations, not the taller preliminary section. The museum widens from a
// 15.6 m square to a 70 m square over 16.1 m of rise.
export function build({mat}){
 const {root,group,box,white,pale,concrete,steel,deep,light,paint,shell,rand,strut,panel,glazing,cylinder,rail,balcony}=studio(mat,1955)
 const cast=[0xdeddd6,0xdcdcd4,0xddddd6,0xe1e0d9].map(x=>paint(x))
 const oxide=paint(0x925646,'copper'),metal=paint(0x919890,'metal'),ivory=paint(0xe8e6dc,'plaster')
 const {face,close}=shell(root)
 const height=16.1
 const width=y=>7.8+(35-7.8)*y/height
 const p=(j,y,u,d=0)=>{
   const b=width(y)+d
   return [[u,y,b],[b,y,-u],[-u,y,-b],[-b,y,u]][j]
 }
 // Carefully scribed horizontal pours. The light slots and balcony doors
 // interrupt the inclined shell itself. Give each reveal a lining.
 for(let j=0;j<4;j++){
   const g=group(root,j*PI/2)
   const door=j===0?[0,6]:[j===1?5:-5,4]
   const [x,w]=door
   const y0=j===0?4.65:8.3,y1=y0+2.32
   const ys=[0,1.22,2.44,3.66,4.88,6.10,7.32,8.54,9.76,10.98,12.2,13.42,14.64,15.8,height,y0,y1].sort((a,b)=>a-b)
   for(let i=1;i<ys.length;i++){
     const lo=ys[i-1],hi=ys[i]
     const outside=lo>=y1||hi<=y0||j===2
     const pieces=outside?[[-width(lo),width(lo),-width(hi),width(hi)]]:[
       [-width(lo),x-w/2,-width(hi),x-w/2],[x+w/2,width(lo),x+w/2,width(hi)]
     ]
     for(const [a,b,c,d] of pieces){
       const n=Math.max(1,Math.round((d-c)/3.8))
       const q=(t,u,offset=0)=>p(j,lo+(hi-lo)*u,a+(b-a)*t+(c-a+(d-c-b+a)*t)*u,offset)
       for(let i=0;i<n;i++){
         const a=i/n,b=(i+1)/n
         const m=cast[Math.floor(rand()*4)]
         face(m,q(a,0),q(b,0),q(b,.984),q(a,.984))
         face(concrete,q(a,.984),q(b,.984),q(b,1),q(a,1))
       }
       // A shallow return in the concrete is part of the shell. Avoid
       // narrow decals running almost coplanar with the inclined face.
     }
   }
   if(j===2)continue
   const z=width(y0),Z=width(y1)
   for(const s of [-1,1]){
     const f=group(g,-PI/2,0,x+s*(w/2-.045))
     panel(f,0,0,-.055,[[z-.31,y0],[z+.12,y0],[Z+.09,y1],[z-.31,y1]],.11,pale,0)
   }
   box(g,x,y1-.012,(z+Z)/2,w,.08,Z-z+.84,concrete)
   glazing(g,x,(y0+y1)/2,z-.17,w,2.31,j===0?6:4,1,steel,deep,.068,.13)
   for(const side of [-1,1]){
     const X=x+side*.17
     box(g,X,y0+1.05,z-.013,.039,.88,.052,metal)
     for(const yy of [.69,1.42])box(g,X,y0+yy,z-.064,.033,.045,.125,steel)
   }
   if(j!==0)balcony(g,x,y0,z-.43,w+.4,6.02,white)
 }
 close()
 // Baffle fields, lift and open terrace. Each paired curved concrete fin is
 // open at both ends and carried on a metal frame over the roof glazing.
 box(root,0,16.02,0,69.989,.16,69.989,deep)
 for(const [x,L] of [[-25.04,17.46],[4.12,17.68],[23.73,20.3]]){
   for(const k of [-1,1])box(root,x+L*.41*k,16.227,0,.189,.102,68.21,metal)
   for(let i=0;i<26;i++){
     const z=-32.875+2.63*i
     box(root,x,16.14,z,L,.09,2.578,i%3===0?deep:light)
     for(const s of [-1,1]){
       const f=group(root,PI/2,z+s*.6575,x-L/2)
       const line=arc(10,t=>[s*(t-.5)*1.242,.16+1.42*(t-.5)**2])
       panel(f,0,16.11,0,[...line,...line.slice().reverse().map(([u,v])=>[u,v+.092])],L,pale,0)
     }
     // The rail just below the throat is continuous along each row.
   }
 }
 for(const [x,w] of [[-10.41,11.85],[13.08,1.08]]){
   box(root,x,16.22,0,w,.29,68.3,white)
   for(const s of [-1,1])box(root,x+s*(w/2-.06),16.42,0,.12,.16,68.1,pale)
 }
 for(let j=0;j<4;j++){
   const g=group(root,j*PI/2)
   box(g,0,16.31,34.61,j%2?68.424:70,.42,.788,ivory)
   box(g,0,16.55,34.61,j%2?68.396:70.011,.08,.813,metal)
 }
 for(const s of [-1,1]){
   rail(group(root,PI/2,0,-10.41+s*5.69),0,16.37,0,68.37,1.08,metal)
   rail(root,-10.41,16.37,s*34.08,11.31,1.08,metal)
 }
 box(root,-12.72,16.39,0,1.27,.06,67.96,metal)
 for(let i=0;i<=61;i++){
   const z=-33.56+1.1*i
   box(root,-10.41,16.372,z,11.43,.021,.017,concrete)
 }
 box(root,-13.37,19.57,1.7,3.55,6.4,3.12,ivory)
 box(root,-13.37,22.8,1.7,3.66,.11,3.24,metal)
 box(root,-13.37,18.1,3.28,2.58,3.51,.087,steel)
 for(let j=0;j<2;j++)box(root,-14.01+j*1.28,18.04,3.35,1.24,3.34,.09,metal)
 box(root,-11.909,17.56,3.298,.201,.427,.138,steel)
 cylinder(root,-11.909,17.559,3.38,.06,.039,metal,16).rotation.x=PI/2
 for(const s of [-1,1])for(let j=0;j<7;j++)box(root,-13.37+s*1.793,21.09+j*.151,1.7,.1,.077,2.21,metal)
 // Access stair and bar canopy at opposite ends of the sculpture terrace.
 const stair=group(root,0,16.1,-9.02)
 cylinder(stair,0,16.89,0,1.76,1.02,white,40)
 cylinder(stair,0,17.52,0,1.52,.35,deep,40)
 for(let i=0;i<20;i++){
   const f=group(stair,i*PI/10)
   box(f,0,17.51,1.54,.055,.42,.07,steel)
 }
 cylinder(stair,0,17.86,0,1.96,.32,ivory,48,.18)
 const bar=group(root,PI/2,-23.3,-10.64)
 const ca=arc(35,t=>[-6.1+9*t,16.38+.37+2.4*Math.sin(t*PI*.78)])
 panel(bar,0,0,-2.84,[...ca,...ca.slice().reverse().map(([x,y])=>[x,y+.09])],5.68,white,0)
 for(const s of [-1,1])strut(bar,[-5.8,16.37,2.54*s],[-3,18.61,2.54*s],.084,steel)
 box(bar,0,16.86,0,1.28,.99,4.6,oxide)
 box(bar,0,17.41,0,1.59,.14,4.85,white)
 // The approach turns through a right angle before meeting the foyer.
 // Show the suspended span, omit the remote gate and street embankment.
 const q=(t,h=0)=>[7.1+50*t,4.65-1.87*Math.sin(PI*t)+.56*t+h,22.29]
 const path=shell(root)
 for(let j=0;j<70;j++){
   const P=(i,h,z)=>{const p=q((i+j)/70,h);p[2]+=z;return p}
   path.face(white,P(0,0,2.1),P(1,0,2.1),P(1,0,-2.1),P(0,0,-2.1))
   path.face(pale,P(0,-.32,-2.1),P(1,-.32,-2.1),P(1,-.32,2.1),P(0,-.32,2.1))
   for(const s of [-1,1]){
     const a=s===1?0:1,b=1-a,z=2.1*s
     path.face(white,P(a,-.32,z),P(b,-.32,z),P(b,0,z),P(a,0,z))
     if(j%2===0)strut(root,P(0,0,z),P(0,1.06,z),.036,steel,6)
     for(const h of [.38,.68,1.06])strut(root,P(0,h,z),P(1,h,z),h>1?.046:.026,steel,5)
   }
 }
 path.close()
 box(root,5.07,4.49,22.29,4.06,.32,4.2,white)
 box(root,0,4.49,19.85,6.08,.32,9.08,white)
 rail(root,2.1,4.65,24.39,10.24)
 rail(root,5.07,4.65,20.19,4.07)
 rail(group(root,PI/2,20,-2.98),0,4.65,0,8.62)
 rail(group(root,PI/2,17.83,2.98),0,4.65,0,4.71)
 for(const t of [.05,.49,.98]){
   const [x,h,z]=q(t,-.31)
   box(root,x,h/2,z,.41,h,3.7,pale)
 }
 box(root,57.11,5.043,22.29,.06,.32,4.21,concrete)
 for(const s of [-1,1])strut(root,[57.09,5.21,22.29+s*2.1],[57.09,6.27,22.29+s*2.1],.043,steel,8)
 return root
}
