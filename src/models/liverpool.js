// Lutyens's unexecuted cathedral. Local +z is the entrance, on Hope Street.
// Nominal transept width 400 feet. Dome span 168 feet inside the drum.
import {studio,tau} from './monumental.js'
export function build({mat}){
 const {root,group,box,panel,ring,round,disk,paint,stair,ellipsoid,grid,gate,lathe,tube}=studio(mat)
 const {PI,sin,cos,sqrt}=Math
 const brick=paint(0xad7059,'brick'),red=paint(0x975e4b,'brick'),buff=paint(0xba856b,'brick')
 const stone=paint(0xbab3a7,'limestone'),light=paint(0xd3cec1,'marble'),grey=paint(0xaba69c,'granite')
 const roof=paint(0x616a71,'roof'),rib=paint(0xa3a09a,'granite'),dark=paint(0x514232,'bronze'),glass=paint(0x56616c,'glass')
 const gold=paint(0x9e8651,'gold'),door=paint(0x6e4534,'wood'),lead=paint(0x4e514e,'iron')
 function block(g,x,z,w,d,y,h,c=brick){box(g,x,y+h*.5,z,w,h,d,c)}
 const flashing=paint(0x7f8181,'roof'),water=paint(0x547165,'copper')
 function mass(g,x,z,w,d,y,h,m=brick){
   block(g,x,z,w,d,y,h,m)
   block(g,x,z,w-.46,d-.46,y+h,.18,roof)
   // A lead roll at the termination of each roof strip returns against
   // the coping. Give the granite fillets a projecting lip and a drip.
   if(h>3.5){
     const top=y+h
     const strips=Math.ceil(w/1.49)
     for(let i=1;i<strips;i++)block(g,x+w*(i/strips-.5),z,.052,d-.55,top+.167,.068,flashing)
     for(const [p,t,a,c] of [[.24,-1.38,.12,rib],[.57,-.765,.18,stone],[.41,-.48,.12,rib],[.33,-.14,.22,stone]])
       block(g,x,z,w+p*2,d+p*2,top+t,a,c)
     const side=group(g,0,z,x)
     for(let k=0;k<4;k++){
       const f=group(side,k*PI/2),W=k%2?d:w,Z=(k%2?w:d)*.5
       block(f,0,Z-.28,W-.52,.11,top+.032,.227,flashing)
       block(f,0,Z+.48,W+.95,.059,top-.885,.064,grey)
       const n=Math.round(W/2.23)
       for(let l=1;l<n;l++)block(f,(l/n-.5)*W,Z+.486,.023,.028,top-1.18,.37,grey)
     }
   }
   if(h>19){
     for(let level=13;level<h-4;level+=9.5){
       block(g,x,z,w+.11,d+.11,y+level,.46,buff)
       block(g,x,z,w+.12,d+.12,y+level+.52,.14,stone)
     }
   }
   for(const [t,p,a,c] of [[0,.2,.74,grey],[.74,.38,.33,stone],[h-1.85,.15,.56,stone],[h-1.2,.48,.6,light],[h-.6,.23,.58,grey]])
     block(g,x,z,w+p*2,d+p*2,t+y,a,c)
 }
 function window(g,x,z,y,w,h){
   const r=w/2
   const outline=[[r,0],...Array.from({length:13},(_,i)=>[r*cos(i*PI/12),h-r+r*sin(i*PI/12)]),[-r,0]]
   panel(g,x,y,z,outline,.33,glass,0)
   for(let k=-2;k<=2;k++){
     const H=h-r+sqrt(r*r-(k*r/3)**2)
     box(g,x+r*k/3,y+H*.5,z+.39,k?.077:.18,H,.16,k?lead:stone)
   }
   for(let k=1;k<(h-r)/1.86;k++)box(g,x,y+k*1.86,z+.36,w,.071,.14,lead)
   box(g,x,y+h-r,z+.41,w,.18,.18,stone)
   for(const s of [-1,1])box(g,x+s*(r+.15),y+(h-r)/2,z+.42,.33,h-r,.86,stone)
   for(const d of [0,.13]){
     grid(g,d===0?light:stone,16,1,(u,v)=>{
       const a=PI*u,R=r+d+.21*v
       return [x+R*cos(a),y+h-r+R*sin(a),z+.95-v*.12-d]
     },true)
     grid(g,d===0?grey:stone,16,1,(u,v)=>[x+(r+d)*cos(PI*u),y+h-r+(r+d)*sin(PI*u),z+v*(.95-d)],true)
   }
   box(g,x,y,z+.34,w+.7,.4,1.27,light)
   box(g,x,y-.35,z+.25,w+.38,.34,.86,grey)
   // Slender bronze ventilator and a drip mould following the head.
   const transom=y+h-r
   for(const sign of [-1,1]){
     box(g,x+sign*(r+.036),y+(h-r)/2,z+.89,.91*.132,h-r,.14,light)
     box(g,x+sign*(r+.25),y+(h-r)/2,z+.886,.073,h-r,.153,grey)
     box(g,x+sign*(r+.19),transom,z+.6,.56,.29,.84,light)
     const R=r*.5
     grid(g,lead,16,1,(u,v)=>[x+sign*R+(R-.064*v)*cos(PI*u),transom+(R-.064*v)*sin(PI*u),z+.583],false)
     for(let j=0;j<3;j++){
       const a=PI*(j+1)/4
       const A=R*cos(a),B=R*sin(a)
       tube(g,[x+R*sign,transom,z+.524],[x+R*sign+A,transom+B,z+.524],.036,lead,5)
     }
   }
   for(let j=0;j<13;j++){
     const a=PI*(j+.012)/13,b=PI*(j+.988)/13
     const pt=(p,r)=>[r*cos(p),r*sin(p)]
     panel(g,x,transom,z+.776,[pt(a,r+.218),pt(a,r+.361),pt(b,r+.361),pt(b,r+.218)],.196,j===6?light:stone,0)
   }
 }
 function spire(g,x,z,y,s=1){
   box(g,x,y+s,z,2.95*s,2*s,2.95*s,grey)
   box(g,x,y+2*s,z,3.5*s,.44*s,3.5*s,light)
   round(g,x,z,y+2.23*s,y+10*s,1.64*s,stone,4,.54*s).rotation.y=PI/4
   round(g,x,z,y+10*s,y+11*s,.58*s,light,4,0).rotation.y=PI/4
   for(const [a,w,h,m] of [[.25,3.2,.22,stone],[1.72,3.11,.16,rib],
      [2.25,2.76,.25,stone],[2.5,2.46,.16,grey],[9.9,.97,.19,light]])
     box(g,x,y+a*s,z,w*s,h*s,w*s,m)
   for(const j of [4.6,6.8,8.95]){
     const r=s*(1.64-1.10*(j-2.23)/7.77)
     round(g,x,z,y+j*s,y+(j+.069)*s,r+.023,grey,4,r+.015).rotation.y=PI/4
   }
 }
 // Portal with a true tunnel and nested rings returning to a glazed screen.
 function portal(g,x,z,y,r,spring,w,h,d){
   const ringWidth=r*.11
   const centreWidth=r>6?46*.3048:22*.3048
   const arc=(size,i)=>[size*cos(PI*i/32),spring+size*sin(PI*i/32)]
   const outline=[[w/2,0],[w/2,h],[-w/2,h],[-w/2,0],[-r,0]]
   for(let j=32;j>=0;j--)outline.push(arc(r,j))
   panel(g,x,y,z-d,[...outline,[r,0]],d,brick,0)
   const pane=[[-r,0],[r,0],...Array.from({length:33},(_,i)=>arc(r,i))]
   panel(g,x,y,z-d-.16,pane,.23,glass,0)
   for(let j=-5;j<=5;j++){
     const q=r*j/6,t=spring+sqrt(r*r-q*q)
     box(g,x+q,y+t/2,z-d+.18,.18+r*.025,t,.4,stone)
   }
   for(let j=0;j<18;j++){
     const t=(j+1)/18
     box(g,x,y+t*spring,z-d+.21,r*2,j%3===2?.23:.075,.36,j%3===2?stone:lead)
   }
   if(r>6)for(let j=-11;j<=11;j+=2){
     const q=r*j/12,H=spring+sqrt(r*r-q*q)
     box(g,x+q,y+H*.5,z-d+.13,.077,H,.11,lead)
   }
   // Layered architraves, coursed voussoirs, soffit and jambs.
   const inner=centreWidth/2
   for(const [size,Z,D,m] of [[r+ringWidth,z+.02,.33,grey],[r+1.34*ringWidth,z+.09,.18,light],[inner+.28,z-d*.43,.38,grey],[inner,z-d*.8,.76,stone]]){
     if(size>r&&r<6)continue
     grid(g,m,56,1,(u,v)=>[x+size*cos(PI*u),y+spring+size*sin(PI*u),Z-D+v*D],true)
     grid(g,m,56,1,(u,v)=>{
       const R=size+v*(size>r?.27:r-size)
       return [x+R*cos(PI*u),y+spring+R*sin(PI*u),Z]
     },true)
     for(const s of [-1,1]){
       const W=size>r?.27:r-size
       block(g,x+s*(size+W/2),Z-D/2,W,D,y,spring,m)
     }
   }
   for(let k=0;k<(r>6?5:2);k++){
     const Z=z-d*(k+.16)/(r>6?5:2)
     for(const s of [-1,1])block(g,x+s*(r-.16),Z,.3,.21,y,spring,grey)
     grid(g,stone,48,1,(u,v)=>[x+(r-.25)*cos(PI*u),y+spring+(r-.25)*sin(PI*u),Z-.21*v])
   }
   for(let i=0;i<32;i++){
     const a=r+ringWidth
     panel(g,x,y,z,[arc(r,i),arc(a,i),arc(a,i+1),arc(r,i+1)],.5,i%4===0?light:stone,0)
     if(r>6)panel(g,x,y,z-.6,[arc(r*.93,i),arc(r,i),arc(r,i+1),arc(r*.93,i+1)],.48,grey,0)
   }
   for(const s of [-1,1]){
     block(g,x+s*(r+ringWidth/2),z+.19,ringWidth,.62,y,spring,stone)
     block(g,x+s*(w+2*r)/4,z-d*.5,(w-2*r)*.5+.9,d+1.6,y+spring-.2,1,light)
     if(r>6){
       block(g,x+s*r*.965,z-.36,r*.07,.48,y,spring,grey)
       for(const H of [3.3,19.61,20.08,31.58,32.1])block(g,x+s*(w+2*r)/4,z-d*.5,(w-2*r)*.5+.4,d+.82,y+H,.42,stone)
       // Return the stone moulding down the brickwork. The impost carries
       // small fillets which turn the continuous architrave into the jamb.
       for(const [offset,width,depth,m] of [[.12,.17,.32,grey],[.4,.15,.26,light],[.95,.2,.15,grey]]){
         block(g,x+s*(r+offset),z+.51,width,depth,y,spring,m)
         if(s<0)continue
         grid(g,m,64,2,(u,v)=>[x+(r+offset)*cos(PI*u),y+spring+(r+offset)*sin(PI*u),z+.51+depth*(v-.5)],true)
         grid(g,m,64,2,(u,v)=>[x+(r+offset+v*width)*cos(PI*u),y+spring+(r+offset+v*width)*sin(PI*u),z+.51+depth*.5],true)
       }
       for(let j=0;j<=4;j++)block(g,x+s*(w+2*r)/4,z-d*.5,(w-2*r)*.5+j*.36,d+j*.36,y+spring-1+j*.18,.19,j%2?light:grey)
       block(g,x+s*(w+2*r)/4,z-d*.5,(w-2*r)*.5+1,d+1.2,y,2,grey)
     }
   }
   block(g,x,z-d*.5,w+1,d+1.5,y+h-.9,.92,light)
   block(g,x,z-d*.5,w+.47,d+.3,y+h,.6,grey)
   const H=r>6?7.6:4.7
   const depth=z-d+(r>6?.73:.21)
   block(g,x,depth,r*1.73,.55,y,H,dark)
   block(g,x,depth+.32,r*1.81,.91,y+H,.62,grey)
   block(g,x,depth+.28,r*1.87,1.08,y+H+.61,.27,light)
   for(const s of [-1,0,1]){
     gate(g,x+s*r*.51,y,depth+.47,r*.428,H*.86,door,gold,dark,5)
     if(r>6)for(let k=-2;k<=2;k++)box(g,x+s*r*.51+k*.69,y+H-.42,depth+.43,.37,.49,.39,stone)
   }
   if(r>6){
     // Radial leading on the half-round glazing above the spring line.
     for(let i=1;i<20;i++){
        const a=PI*i/20
        tube(g,[x,y+spring,z-d+.42],[x+r*cos(a),y+spring+r*sin(a),z-d+.42],.051,lead,5)
     }
     for(let i=1;i<5;i++)grid(g,lead,48,1,(u,v)=>{
       const R=i*r/5+.086*v
       return [x+R*cos(u*PI),y+spring+R*sin(u*PI),z-d+.418]
     },true)
     for(let j=-9;j<=9;j++)box(g,x+j*.81,y+H+.39,depth+.68,.43,.38,.68,light)
     for(const s of [-1,1]){
       block(g,x+s*(r+3.44),z+.54,1.16,1.57,y,3.5,grey)
       block(g,x+s*(r+3.44),z+.48,.76,1.1,y+3.5,spring-4,stone)
       block(g,x+s*(r+3.44),z+.57,1.27,1.51,y+spring-1.5,1.01,light)
     }
   }
 }
 // Stepped narthex and the shorter transepts.
 function arm(a,L,front){
   const g=group(root,a)
   mass(g,0,L*.5-8,42,L-10,0,54)
   block(g,0,L*.5-8,43,L-10,1,4.3,grey)
   for(const s of [-1,1]){
     mass(g,s*26,L*.5-3,13,L-9,0,39)
     mass(g,s*36,L*.5-5,11,L-9,0,25.8)
     const side=group(g,s*PI/2)
     for(let j=0;j<Math.floor((L-30)/7);j++){
       const x=-s*(25+j*7)
       window(side,x,41.36,8,3.9,11.6)
       window(side,x,32.35,27,3.6,8.7)
       window(side,x,20.86,41,4.2,9.6)
       block(side,x-s*3.4,41.59,1.54,1.75,0,24.2,buff)
       if(j%3===1){
         const edge=x-s*4.36
         round(side,edge,41.87,1.1,23.61,.123,water,12)
         round(side,edge,41.87,23.54,24.37,.18,water,12,.43)
         round(side,edge,41.87,24.27,24.45,.48,lead,12)
         for(let k=0;k<7;k++)block(side,edge,41.77,.36,.63,k*3.31+2.04,.093,lead)
       }
     }
     const cornerX=front?31:32
     mass(g,s*cornerX,L-10,17,15,0,30)
     mass(g,s*cornerX,L-10,13.3,12,30,6.2)
     mass(g,s*cornerX,L-10,9.4,9.1,36.2,5.4,red)
     spire(g,s*cornerX,L-10,41.6,.83)
     portal(g,s*cornerX,L-1,3.6,4.4,14,14,21.8,1.28)
     for(const z of [L-14,L-5])spire(g,s*(cornerX+5.8),z,36,.42)
     mass(g,s*19,L-9,8.9,12,0,45.5)
     mass(g,s*19,L-9,6.9,9,45.5,6.4)
     window(g,s*19,L-3.05,26,2.95,14.1)
     spire(g,s*19,L-9,51.9,.88)
   }
   portal(g,0,L,3.6,9.15,34.95,36,46,front?9.6:7.6)
   if(!front){
     // Projecting belfry over each lateral transept.
     mass(g,0,L-12,18,14,54.58,12.12)
     for(let k=-1;k<=1;k++){
       const x=k*4.85
       window(g,x,L-5.1,55.54,3.27,8.75)
       for(let j=0;j<13;j++)box(g,x,56.18+j*.49,L-4.28,3.03,.24,.34,lead).rotation.x=.33
     }
     mass(g,0,L-12,15,11,66.7,3.75,red)
     for(const s of [-1,1])spire(g,s*6.52,L-8,70.46,.66)
     spire(g,0,L-12,70.46,.95)
   }
   mass(g,0,L-11,28,14,49.6,5,red)
   mass(g,0,L-13,19,14,54.6,3.2)
   block(g,0,L-10,86,20,0,3.6,grey)
   stair(g,0,L,0,3.6,84,8.5,21,stone)
   for(const s of [-1,1])spire(g,s*11.6,L-6,54.6,.55)
   for(let k=-15;k<=15;k++)block(g,k*1.14,L+.38,.53,.87,47.93,.68,stone)
   if(front){
     box(g,0,61.35,L-10,.69,7.3,.69,gold)
     box(g,0,62.51,L-10,4.38,.76,.69,gold)
   }
 }
 arm(0,95,true)
 for(const s of [-1,1])arm(s*PI/2,61,false)
 // Chancel, apsidal chapels and circular chapter house.
 mass(root,0,-27,43,56,0,52)
 for(const s of [-1,1]){
   mass(root,s*29,-37,23,51,0,31)
   mass(root,s*38,-37,11,63,0,20)
 }
 function apse(x,z,r,h,n){
   const g=group(root,0,z,x)
   round(g,0,0,0,h,r,brick,64)
   for(const [lo,hi,w,m] of [[0,3,r+.4,grey],[3,3.6,r+.6,light],[h-2,h-.8,r+.36,stone],[h-.8,h,r+.75,light],[h,h+.6,r+.28,grey]])
     round(g,0,0,lo,hi,w,m,64)
   ring(g,n,r,bay=>{
     window(bay,0,-.14,5,2.85,h-10)
     block(bay,r*PI/n,-.14,1.33,1.74,0,h-.7,buff)
   })
   round(g,0,0,h+.6,h+5.62,r,roof,64,1)
   round(g,0,0,h+5.55,h+6.7,1.23,stone,18,.45)
 }
 apse(0,-53,21,46,24)
 apse(0,-86.5,17,26,20)
 for(const s of [-1,1]){
   apse(s*29,-61,12,30,14)
   spire(root,s*29,-61,35.63,1.29)
   const library=group(root,s*PI/2,-44,s*43)
   mass(library,0,-6,42,12,20,9.32)
   for(let i=-3;i<=3;i++)window(library,5.7*i,-.04,21.54,2.77,5.32)
 }
 // The crossing. Four corner towers step back to the drum.
 mass(root,0,0,62,62,0,62)
 for(const s of [-1,1])for(const t of [-1,1]){
   const x=s*27,z=t*27
   mass(root,x,z,16,16,0,56)
   mass(root,x,z,14.6,14.6,56,8.2)
   mass(root,x,z,12.4,12.4,64.2,5.4,red)
   mass(root,x*.94,z*.94,11.4,11.4,69.6,7.6)
   mass(root,x*.88,z*.88,9.8,9.8,77.2,5.61,red)
   mass(root,x*.85,z*.85,8.47,8.47,82.8,3.47)
   spire(root,x*.85,z*.85,86.3,.96)
   window(group(root,t===1?0:PI,z,x),0,7.88,41,3.65,11.75)
 }
 disk(62,70,32.35,brick,96)
 disk(69,70.6,33.1,light,96)
 disk(70.6,89,31.2,red,96)
 ring(root,32,31.16,g=>{
   window(g,0,-.19,72.63,3.12,13.66)
   block(g,3.1,0,1.96,2.4,70.65,18.6,buff)
   block(g,3.1,.28,2.42,2.64,70.65,1.3,stone)
   block(g,3.1,.28,2.42,2.64,86.25,2.13,light)
 })
 for(const [a,b,r,m] of [[88,89.1,32.94,light],[89.1,91.12,32,stone],[91.12,92,33.23,light],[92,94,31.92,grey],[94,95,32.25,rib]])disk(a,b,r,m,128)
 // Granite dome in the 1934 version, with its courses turned about the axis.
 const dome=(a,b,d=0)=>[(31.6+d)*sin(a)*cos(b),95+(36+d)*sin(b),(31.6+d)*cos(a)*cos(b)]
 grid(root,rib,192,46,(u,v)=>dome(tau*u,PI*.5*v))
 // A half-block stagger accommodates the narrowing meridians.
 for(let j=0;j<35;j++){
   const n=j<17?112:j<27?80:48
   const b0=1.36*j/35+.00062,b1=1.36*(j+1)/35-.00062
   for(let k=0;k<n;k++){
     const a=tau*(k+.5*(j%2))/n
     grid(root,paint([0xb8b1a5,0xbcb5a9,0xb9b2a6,0xbab3a7][(k*33+j*7+Math.floor(k/11))%4],'granite'),2,1,(u,v)=>dome(a+tau*(.011+.978*u)/n,b0+(b1-b0)*v,.053))
   }
 }
 for(let i=0;i<32;i++){
   for(const s of [-1,1])grid(root,light,1,30,(u,v)=>dome(i*tau/32+.011*(s===1?u:u-1),v*1.39,.38*(s===1?1-u:u)))
 }
 disk(129.8,130.9,7.4,stone)
 disk(130.9,132.3,7.1,light)
 disk(132.3,140,5.13,dark)
 ring(root,12,5.78,g=>{
   lathe(g,0,132.2,0,[[.78,0],[.78,.51],[.67,.69],[.63,.94],[.53,6.87],[.66,7.12],[.71,7.48]],stone,18)
   box(g,1.47,136.3,-.58,.25,7.8,.81,grey)
   box(g,0,139.74,0,1.54,.62,1.54,light)
 })
 disk(140,141,6.72,light)
 disk(141,142.26,6.28,stone)
 ellipsoid(root,0,142.16,0,5.86,5.94,5.86,stone,44,22)
 disk(147.6,148.72,1.4,gold)
 box(root,0,151.77,0,.64,6.46,.64,gold)
 box(root,0,153,0,4.18,.64,.64,gold)
 return root
}
