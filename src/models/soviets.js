// 1939 scheme. The section gives the levels of the drums and summit.
// Repetitive facade work, sculpture, plinth and wings are interpretations.
import * as T from 'three'
import {crest} from './crest.js'
import {figure} from './lenin.js'
import {studio,tau} from './monumental.js'
export function build({mat}){
 const shop=studio(mat,1939)
 const {root,ring,paint,group,box,stair,round,beam,gate}=shop
 const stone=paint(0xd6cebe,'marble'),white=paint(0xe7dfd0,'marble'),shade=paint(0xb7ad9a,'limestone'),joint=paint(0x766f64,'metal')
 const window=paint(0x617382,'glass'),bronze=paint(0x8e7553,'bronze'),metal=paint(0xb2a995,'metal'),porphyry=paint(0x874b3e,'marble')
 const sand=paint(0xd0c4af,'limestone'),granite=paint(0xada190,'granite')
 // Raised court and the projecting central staircase.
 box(root,0,3.75,0,318,7.5,422,shade)
 box(root,0,8.25,0,320,1.5,424,stone)
 stair(root,0,212,0,9,100,21.4,51,sand)
 stair(group(root,Math.PI),0,212,0,9,100,21.4,51,sand)
 // Stone cheeks at the ends of the flights. The visible front lip now
 // terminates behind the stair rather than passing through its risers.
 function cheek(g,x,z,run,w){
    for(let j=0;j<17;j++){
       const h=9*(17-j)/17+.53
       box(g,x,h/2,z+run*(j+.5)/17,w,h,run/17,granite)
    }
    beam(g,[x,10.24,z],[x,1.24,z+run],w+.31,sand,.53)
    for(const [zz,y] of [[z,9],[z+run,0]]){
      box(g,x,y+.82,zz,w+.54,1.64,1.84,sand)
      box(g,x,y+1.66,zz,w+.74,.27,2.16,white)
    }
 }
 for(const s of [-1,1]){
   cheek(root,s*50.92,212,21.4,1.84)
   box(root,0,4.5,s*211,310,2,1.2,joint)
   box(root,0,1.2,s*211,316,1,1.4,stone)
   for(let i=-18;i<=18;i++)box(root,8.3*i,4.5,s*211.5,1.8,6,1,stone)
   box(root,s*55,5.5,216,9,11,13,stone)
   box(root,s*55,11.2,216,10,.8,14,white)
   const sideBase=group(root,s*Math.PI/2)
   for(let i=-20;i<=20;i++){
     const x=i*10
     if(Math.abs(i)>3){
       shop.mesh(sideBase,new T.PlaneGeometry(7.61,3.52),window,x,4.65,159.11)
       for(let j=-3;j<=3;j++)box(sideBase,x+j*1.267,4.65,159.22,.13,3.56,.48,joint)
       box(sideBase,x,2.84,159.83,8,.45,1.83,stone)
     }
   }
   for(const z of [145,181]){
     box(root,s*61,12,z,11,6,11,shade)
     box(root,s*61,15,z,9,.8,9,white)
     box(root,s*61,15.81,z,8.26,.84,8.26,bronze)
     for(let j=0;j<8;j++){
       round(root,s*61,z,16.22+4.096*j,20.293+4.096*j,5.3-.1875*j,porphyry,4,5.3-.1875*(j+1)).rotation.y=Math.PI/4
       if(j>0)round(root,s*61,z,16.19+4.096*j,16.28+4.096*j,5.33-.1875*j,bronze,4).rotation.y=Math.PI/4
     }
     round(root,s*61,z,48.95,53,3.8,bronze,4,0).rotation.y=Math.PI/4
   }
   const side=group(root,Math.PI/2*s)
   stair(side,0,160,0,9,63,21,48,sand)
   for(const k of [-1,1])cheek(side,k*32.25,160,21,1.5)
 }
 function wall(g,width,lo,hi,r,cols,depth,wing=0,returns=true){
   const pitch=width/cols,h=hi-lo,mid=(hi+lo)/2
   const glassHeight=h-3.73
   const setback=depth-.5
   const glassWidth=width-setback*(wing?1:2)
   const centre=wing*setback*.5
   shop.mesh(g,new T.PlaneGeometry(glassWidth,glassHeight),window,centre,lo+glassHeight/2,r-depth+.5)
   if(returns&&!wing)for(const side of [-1,1]){
     box(g,side*(width/2-setback),lo+glassHeight/2,r-setback,1.31,glassHeight,1.31,shade)
   }
   // Mitre the projecting courses at the corners. A lower roof slab
   // meets the vertical inner face, below the raised edge of the coping.
   function ledge(top,bottom,overhang,m){
     const geo=new T.BoxGeometry(width,top-bottom,depth+overhang*2)
     const pos=geo.attributes.position
     for(let i=0;i<pos.count;i++){
       const side=Math.sign(pos.getX(i))
       const shift=pos.getZ(i)-depth*.5
       // Each wing ends at the front edge of the main podium.
       pos.setX(i,side*(width*.5+(side===wing?2.2-overhang:shift)))
     }
     // Remove the two internal mitre faces. The corner is shared.
     const t=geo.index.array
     geo.setIndex(Array.from(t.slice(12)))
     geo.clearGroups()
     geo.computeVertexNormals()
     shop.mesh(g,geo,m,0,(top+bottom)*.5,r-depth*.5)
   }
   ledge(hi-.84,hi-3.63,1.5,stone)
   ledge(hi,hi-.86,2.2,white)
   ledge(hi-3.61,hi-4.61,.5,shade)
   for(let i=0;i<=cols;i++){
     const x=(i-cols/2)*pitch
     const deep=lo===9
     const thickness=deep?4.8:depth-.48
     box(g,x,mid-1.6,r-thickness*.5,pitch*.4,h-3.2,thickness,stone)
     if(h>9){
       box(g,x,lo+.68,r-thickness*.5,pitch*.53,1.36,thickness+.51,shade)
       box(g,x,lo+1.44,r-thickness*.5,pitch*.46,.19,thickness+.26,white)
       box(g,x,hi-5.2,r-thickness*.5,pitch*.48,1.02,thickness+.46,white)
       box(g,x,hi-5.93,r-thickness*.5,pitch*.45,.27,thickness+.31,metal)
       for(let j=-2;j<=2;j++)box(g,x+j*pitch*.062,mid-2.23,r+.06,pitch*.032,h-7.78,.18,white)
       if(deep){
         // A fascia and thin mouldings return around each free-standing pier.
         for(const [height,delta,relief,tone] of [[.33,1.68,.37,stone],[.11,1.91,.30,metal],
              [.28,h-6.46,.32,stone],[.19,h-6.19,.55,shade],[.22,h-5.61,.71,stone],
              [.28,h-4.63,.86,white],[.38,h-4.23,1.31,sand]]){
           box(g,x,lo+delta,r-thickness/2,.4*pitch+relief,height,thickness+relief,tone)
         }
         for(const side of [-1,1]){
           box(g,x+side*(pitch*.20+.042),mid-2.34,r-thickness/2,.115,h-8.71,thickness*.68,sand)
           box(g,x+side*pitch*.171,mid-2.34,r+.053,.147,h-8.71,.17,metal)
         }
       }
     }
     if(i!==cols){
       const cx=x+.5*pitch,Z=r-depth+.52
       for(let k=-2;k<=2;k++){
         const x=cx+k*pitch/6
         if(Math.abs(x-centre)<glassWidth*.5-.42)box(g,x,lo+glassHeight/2,Z,.156,glassHeight,.47,metal)
       }
       if(deep&&Math.abs(cx-centre)+pitch*.4<glassWidth*.5){
         gate(g,cx,lo,Z+.33,pitch*.52,5.3,bronze,metal,joint,4)
         box(g,cx,lo+5.84,Z+.5,pitch*.81,.77,1.32,stone)
         for(let k=-1;k<=1;k++)box(g,cx+k*pitch*.25,lo+6.3,Z+.24,pitch*.17,.42,1.79,white)
       }
     }
   }
   for(let y=lo+6.2;y<hi-4;y+=4.3){
     box(g,centre,y,r-depth+.81,glassWidth,.45,.55,metal)
     box(g,centre,y+1.12,r-depth+.68,glassWidth,.089,.275,joint)
   }
   for(let k=0;k<cols*4;k++)box(g,pitch*((k+.5)/4-cols*.5),hi-2.46,r+1.58,pitch*.098,1.15,.5,white)
 }
 function storey(lo,hi,w,d,n,rows,depth){
   box(root,0,(lo+hi)/2-.112,0,w-depth*2-1,hi-lo-.224,d-depth*2-1,shade)
   for(let i=0;i<4;i++){
     const face=group(root,i*Math.PI/2)
     wall(face,i%2?d:w,lo,hi,(i%2?w:d)*.5,i%2?rows:n,depth,0,i%2===0)
   }
 }
 storey(9,39,259,260,28,28,11)
 storey(39,54,233,233,30,30,5)
 storey(54,66,202,202,28,28,4)
 // Wings flanking the entrance court.
 for(const s of [-1,1]){
   const g=group(root,0,0,s*99)
   // Keep the structural core behind both returns of the glazing.
   box(g,0,23.89,143.5,45.8,29.78,43.5,shade)
   wall(g,60,9,39,174,7,7)
   for(const k of [-1,1]){
     const flank=group(g,Math.PI/2*k,153.1)
     wall(flank,41.8,9,39,30,6,7,k)
   }
   box(g,0,40.47,146,58,3.06,53,stone)
   box(g,0,43,146,53,2,48,white)
   box(g,0,45,146,48,2.5,43,shade)
 }
 // Stepped crest, entrance gallery and low relief.
 for(let i=0;i<5;i++){
   const y=39+i*2.9,z=130-i*2.7,w=135-i*16
   box(root,0,y+1.29,z,w,2.58,13,sand)
   box(root,0,y+2.74,z,w+.54,.32,13.61,white)
   box(root,0,y+2.46,z+6.52,w,.18,.31,shade)
   for(let k=1;k<w/5;k++)box(root,-w/2+k*5,y+1.17,z+6.487,.061,2.34,.056,granite)
 }
 // Curved meridians and a pair of tied ears of wheat surround the
 // cartouche. These are interpretations of the plaster model.
 box(root,0,54.24,121.21,25,1.48,9,granite)
 box(root,0,55.26,121.21,24.6,.56,8.78,white)
 box(root,0,55.65,121.21,19.7,.22,8.22,bronze)
 box(root,0,59.02,117.85,14.9,6.52,4.03,sand)
 // Deep central bay under the cartouche in the model photograph (p. 102).
 box(root,0,65,108,21,23,19,sand)
 for(const s of [-1,1])for(let i=0;i<3;i++){
   const top=76-i*3.4
   box(root,s*(12+i*3.2),(top+52)/2,106-i*2,3.2,top-52,24,stone)
   box(root,s*(12+i*3.2),top-.34,106-i*2,3.44,.78,24.6,white)
   box(root,s*(12+i*3.2),(top+51)/2,118-i*2,1.31,top-53,.66,white)
 }
 crest(shop)
 // The glazing is a vertical skin, open at both ends. A profiled
 // stone cornice turns into a shallow roof, upstand and drip. The
 // setback above each drum owns a single annular walking surface.
 function drum(lo,hi,r,n,depth,next,plinth=false){
   const pitch=r*tau/n,base=lo+1.74,crown=hi-4.08,core=r-depth
   const band=(m,outline)=>shop.lathe(root,0,0,0,outline,m,n*3)
   // Return the courses behind the vertical faces. This avoids coplanar
   // disc caps at the junction of successive storeys.
   band(shade,[[core-.68,lo-.24],[r+.48,lo-.24],[r+.57,lo+.13],
     [r+.57,lo+.56],[r+.34,lo+.76],[r+.33,base-.16],
     [r+.23,base],[core-.67,base],[core-.67,base-.39]])
   const face=new T.CylinderGeometry(core,core,crown-base+.14,n*3,1,true)
   shop.mesh(root,face,plinth?shade:window,0,(base+crown)/2,0)
   band(stone,[[core-.54,crown],[r-depth*.48,crown],[r-depth*.42,crown+.17],
     [r-depth*.42,hi-2.31],[r+.1,hi-1.62],[r+.1,hi-1.34],
     [r+.67,hi-1.22],[r+.67,hi-.85]])
   band(white,[[r+.14,hi-.93],[r+1.43,hi-.93],[r+1.52,hi-.76],
     [r+1.52,hi-.31],[r+1.32,hi-.13],[r+.46,hi-.13],[r+.32,hi-.31]])
   band(metal,[[r+.32,hi-.31],[r+.27,hi-.371],[r-.24,hi-.371],[r-.28,hi-.31]])
   band(white,[[r-.28,hi-.31],[r-.28,hi-.14],[r-.49,hi-.14]])
   const r0=r-.49,r1=next+.63
   band(sand,[[r0,hi-.14],[r1+.47,hi],[r1,hi],[r1-.23,hi+.18],[r1-.23,hi+.51]])
   // Splayed corners at the foot of each fin and a thin return under
   // the cornice. Inset vertical bars stop below the stone fascia.
   if(!plinth)for(let y=lo+4;y<crown-.21;y+=4){
     const z=Math.min(y+.53,crown-.025)
     band(joint,[[core-.062,y],[core+.58,y],[core+.58,z],[core-.062,z]])
   }
   ring(root,n,r,g=>{
     const column=(x,z,w,d,a,b,m)=>box(g,x,(a+b)/2,z,w,b-a,d,m)
     column(0,-depth/2,pitch*.53,depth+1,lo+.74,hi-1.54,stone)
     column(0,.26,pitch*.24,1.8,lo+.61,hi-.991,white)
     for(const s of [-1,1]){
       column(s*pitch*.32,-depth*.6,pitch*.1,depth*.65,base-.1,crown+.12,shade)
       column(s*pitch*.12,1.01,.145,.24,base-.31,hi-1.36,metal)
       column(s*pitch*.218,.54,.21,.34,lo+1.81,hi-2.11,white)
     }
     column(0,.11,pitch*.561,1.11,hi-3.58,hi-1.061,stone)
     column(0,.501,pitch*.517,.917,lo+.21,lo+2.11,shade)
     column(0,.79,pitch*.572,.682,lo+.21,lo+.62,stone)
     column(0,.83,pitch*.549,.558,lo+1.79,lo+2.058,stone)
     if(!plinth)for(const x of [.35,.5,.65]){
       const a=x*tau/n
       column(core*Math.sin(a),core*Math.cos(a)-r+.19,.17,.76,base-.12,crown+.129,metal)
     }
     column(0,.96,pitch*.421,.74,hi-1.52,hi-1.207,metal)
     column(0,.606,pitch*.59,.412,hi-3.68,hi-3.514,white)
   })
 }
 // The plate on p. 108 gives the profile between the principal levels.
 // Radii are to the backing of each fin, allowing 1.16 m for its rib.
 drum(66,83,84.34,64,4,73.84)
 drum(83,104,73.84,48,4,62.34)
 drum(104,137.4,62.34,32,5.4,39.34)
 drum(137.4,201.2,39.34,32,4.6,26.34)
 drum(201.2,283.5,26.34,32,3.5,21.34)
 drum(283.5,310.5,21.34,32,2.4,20.15,true)
 // Projecting groups of piers interrupt the cylindrical silhouette on
 // p. 101. Their stepped returns run into the drum below each setback.
 ring(root,4,0,g=>{
   for(const [lo,hi,outer,inner,w] of [
     [54,92,117,82,24],[66,143,88,56,19],[104,207,63,33,14],[137.4,267,40,21,10]
   ]){
     for(let j=-2;j<=2;j++){
       const step=Math.abs(j),top=hi-step*3.1,face=outer-step*2.4
       const x=j*w*.2,d=face-inner
       box(g,x,(lo+top)/2,face-d/2,w*.2,top-lo,d,step===1?sand:stone)
       box(g,x,top-.49,face-d/2,w*.2+.18,.97,d+.52,white)
       box(g,x,top-1.4,face+.12,w*.2,.66,.41,shade)
       for(let k=-1;k<=1;k++){
         box(g,x+w*k*.058,(lo+top-2.2)/2,face+.21,w*.023,top-lo-2.2,.6,white)
       }
     }
     for(const sign of [-1,1]){
       for(let j=1;j<4;j++){
         const z=outer-5-j*(outer-inner-5)*.21
         box(g,sign*w*.51,(lo+hi-8)/2,z,.64,hi-8-lo,1.13,white)
       }
     }
   }
 },Math.PI/4)
 for(let i=0;i<4;i++){
   const y=310.5+i*1.5,r=22.73-i*.17
   shop.lathe(root,0,0,0,[[i===0?20.32:r,y-.18],[r,y+.07],[r,y+1.28],[r-.16,y+1.5],
     [i===3?0:r-.28,y+1.5]],i%2?stone:shade,144)
 }
 figure(shop)
 return root
}
