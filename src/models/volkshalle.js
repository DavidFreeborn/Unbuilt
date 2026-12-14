import {palmCapital,copperShell,lanternEagle} from './hallMetalwork.js'
// Berlin, c. 1939. Approximation of the massing in the Bundesarchiv model
// photograph. The entablature, reliefs and material joints are inferred.
import {studio,tau} from './monumental.js'
export function build({mat}){
 const w=studio(mat)
 const {root,paint,group,box,round,disk,lathe,stair,ring,gate,ellipsoid,panel,grid}=w
 const stone=paint(0xc0b9a9,'limestone'),light=paint(0xd5ccc0,'marble'),granite=paint(0x875142,'granite'),trim=paint(0x938d83,'stone')
 const metal=paint(0x756049,'bronze'),bronze=paint(0x54473a,'bronze'),dark=paint(0x403b38,'metal'),glass=paint(0x596569,'glass')
 const copper=paint(0x547d73,'copper'),seam=paint(0x709387,'copper'),rim=paint(0x465f5a,'copper'),gold=paint(0xbc9556,'gilt')
 const {PI,sin,cos}=Math
 function slab(lo,hi,w,d,m,z=0){box(root,0,(lo+hi)*.5,z,w,hi-lo,d,m)}
 slab(0,2,317,317,trim)
 slab(2,7,315,315,stone)
 slab(7,8,317,317,light)
 slab(8,9,315,315,trim)
 slab(9,66,294,294,stone)
 slab(66,68,314,314,light)
 slab(68,72.8,315,315,stone)
 slab(72.8,74,317,317,light)
 // Heavy corner piers with narrow, recessed openings and bronze gates.
 for(let j=0;j<4;j++){
   const g=group(root,j*PI/2)
   for(const s of [-1,1]){
     // On the corners the tall pilasters continue above the entablature.
     box(g,s*134,37.5,129,46,57,40,stone)
     for(let i=0;i<6;i++){
       const x=s*(112.65+i*8.32)
       box(g,x,38,152.7,5.51,56,9.04,stone)
       box(g,x,11.33,153.1,6.79,4.66,9.8,trim)
       box(g,x,64.35,153.1,6.37,3.3,9.51,light)
       box(g,x,38.7,157.21,4.1,49,.91,light)
       if(i===5)continue
       const k=x+s*4.16
       box(g,k,36.5,150.4,3.3,49,3.28,glass)
       for(let y=13;y<61;y+=3.4)box(g,k,y,152.18,3.45,.25,.46,bronze)
       box(g,k,37,152.18,.13,49,.31,bronze)
     }
     box(g,s*134,71.32,144,47,7.1,30,stone)
     box(g,s*134,75.43,144,48,1.23,32,light)
     box(g,s*134,76.44,144,46.4,.82,30.6,trim)
   }
   if(j)for(let i=-10;i<=10;i++){
     const x=10.5*i
     box(g,x,37.5,150,5.3,57,8.6,stone)
     box(g,x,36,153.9,3.85,52,1.8,light)
     if(i===10)continue
     box(g,x+5.25,37,147.1,6.2,52,.75,glass)
     gate(g,x+5.25,9,147.69,5.11,10.6,metal,trim,bronze,6)
     box(g,x+5.25,20,148.2,6.21,.89,1.51,light)
     for(let k=0;k<8;k++){
       box(g,x+5.25,23+k*5,147.78,6.1,.58,.74,bronze)
       box(g,x+5.25,24+k*5,147.69,6.1,.093,.34,metal)
     }
     for(let k=-1;k<=1;k++)box(g,x+5.25+k*1.29,41.42,147.72,.18,42.76,.36,metal)
   }
   for(let i=-74;i<=74;i++){
     box(g,i*2.1,65.2,155.49,.82,1.61,3.1,light)
     box(g,i*2.1,64.06,154.86,.56,.76,2.51,trim)
     if(i%3===0)box(g,i*2.1,69.93,157.76,2.81,3.62,1.27,light)
   }
   if(j)stair(g,0,157.5,0,9,85,18,44,stone)
 }
 // The photograph of the 1939 model shows the paired shafts between
 // massive antae. SWR gives 34 columns, 30 m high and 3 m across.
 // From the top step to the underside of the lintel is one full order.
 // The centre spacing and moulding profiles are reconstructed.
 const pitch=9.9,halfPair=2.03,z=185
 const graniteBase=[[1.56,10.18],[1.73,10.22],[1.78,10.31],[1.76,10.39],
    [1.57,10.47],[1.54,10.52],[1.64,10.58],[1.65,10.63],[1.54,10.67],
    [1.56,10.72],[1.68,10.78],[1.64,10.86],[1.51,10.94]]
 // Continue the four courses in the podium without overlapping treads.
 for(const [lo,hi,start,w,m] of [[0,2,158.5,212,trim],[2,7,157.5,211,stone],
     [7,8,158.5,212,light],[8,9,157.5,211,trim]]){
   slab(lo,hi,w,194-start,m,(start+194)/2)
 }
 stair(root,0,194,0,9,168,20,48,stone)
 // Each opening in the colonnade faces an entrance at the back of
 // the porch. The wall above is continuous up to the main cornice.
 slab(39,66,222,7.6,stone,150.7)
 for(let i=-8;i<=8;i++){
   const axis=i*pitch
   box(root,axis,24,150.5,5.16,30,7.26,stone)
   box(root,axis,24,154.29,4.5,30,.41,light)
   if(i<8){
     const x=axis+pitch/2
     box(root,x,24,147.1,5.12,30,.77,glass)
     gate(root,x,9,147.69,4.31,10.6,metal,trim,bronze,6)
     box(root,x,20,148.2,4.88,.81,1.51,light)
     for(let k=0;k<4;k++)box(root,x,22.1+k*4.66,147.78,4.89,.44,.74,bronze)
     for(let k=-1;k<=1;k++)box(root,x+k*1.19,29.7,147.69,.14,18.6,.42,metal)
   }
   for(const side of [-1,1]){
     const x=axis+side*halfPair
     box(root,x,9.49,z,3.76,.98,3.76,trim)
     box(root,x,10.09,z,3.67,.22,3.67,light)
     lathe(root,x,0,z,graniteBase,granite,48)
     // The flutes die away above the foot and below the necking.
     grid(root,granite,144,7,(u,t)=>{
       const a=tau*u,v=.5-.5*cos(t*PI)
       const r=1.51-.132*v+.038*sin(v*PI)-.048*Math.min(1,v*12,(1-v)*12)*Math.abs(sin(12*a))**.7
       return [x+r*sin(a),10.92+25.51*v,z+r*cos(a)]
     })
     palmCapital(w,x,z,{light,bronze,metal,gold})
   }
 }
 for(const s of [-1,1]){
   box(root,s*95,24,168.5,22,30,43.1,stone)
   box(root,s*108.5,24,150.5,5.05,30,7.26,stone)
   box(root,s*82.9,24,150.5,2.27,30,7.26,stone)
   box(root,s*95,10.23,169.6,22.5,2.46,42.32,trim)
   box(root,s*95,11.61,169.6,22.74,.32,42.58,light)
   box(root,s*95,38.22,169.6,22.86,1.57,42.68,light)
   box(root,s*95,37.31,169.6,22.47,.27,42.36,trim)
 }
 for(const [a,b,width,front,m] of [
   [39,40.5,213,190.86,light],[40.5,41.12,214,191.1,trim],
   [41.12,44.1,212,190.31,stone],[44.1,44.52,214,191.36,light],
   [44.52,48.19,212,190.52,stone],[48.19,48.75,214,191.61,trim],
   [48.75,49.57,215,192,light],[49.57,50.26,214,191.23,stone],
   [50.26,50.58,214,191.42,trim],[50.58,58.26,210,188.16,stone],
   [58.26,58.99,211,188.65,light],[58.99,59.56,212,188.96,trim]]){
   slab(a,b,width,front-153.8,m,(153.8+front)/2)
 }
 // A console centred on each pair carries the projecting cornice.
 for(let i=-8;i<=8;i++){
   const x=i*pitch
   box(root,x,45.93,190.93,1.96,3.67,.99,light)
   for(const offset of [-.57,0,.57])box(root,x+offset,45.88,191.43,.32,3.06,.27,trim)
   box(root,x,48.01,191.4,2.49,.47,1.24,light)
   box(root,x,44,190.79,1.57,.82,.99,trim)
   box(root,x,43.38,190.66,1.21,.46,.71,light)
 }
 for(let i=-102;i<=102;i++)box(root,i*1.03,48.46,191.53,.56,.44,.58,light)
 for(let i=-8;i<=8;i++)for(let k=0;k<5;k++){
   box(root,i*pitch,38.94,157.5+5.3*k,9.21,.23,4.71,trim)
 }
 // The 1939 photograph shows a low colonnaded drum above the cube.
 // Speer describes the piers as 66 ft high and the lantern as 132 ft.
 disk(74,78,153,trim,192)
 disk(78,80,152,light,192)
 disk(80,100,142,glass,192)
 for(let i=1;i<=3;i++)disk(80+i*5,80.38+i*5,142.44,bronze,192)
 ring(root,96,144,g=>{
   box(g,0,90,0,3.58,20,6.8,stone)
   box(g,0,90,3.16,2.68,20,1.45,light)
   box(g,0,89.67,3.88,1.88,16,.122,stone)
   for(const sign of [-1,1]){
     box(g,sign*1.19,89.67,3.89,.24,16.1,.32,light)
     box(g,sign*.973,89.67,3.91,.076,16.1,.17,trim)
     box(g,sign*1.53,89.67,3.39,.27,16.1,.46,light)
     box(g,sign*1.78,89.67,1.02,.16,16.1,4.22,trim)
     box(g,sign*1.89,89.67,-1.21,.21,16.1,.83,light)
   }
   for(const [y,h,b,d,m] of [[80.65,1.3,4.58,8.54,trim],[81.42,.25,4.37,8.28,light],
       [81.64,.21,4.06,8.04,trim],[97.71,.26,3.98,8.18,light],[97.98,.29,4.26,8.32,trim],
       [98.54,.87,4.71,8.62,stone],[99.08,.23,5.32,9.01,light],[99.61,.82,5.54,9.38,trim]]){
     box(g,0,y,.13,b,h,d,m)
   }
   for(let k=0;k<4;k++)box(g,2.67+k*1.36,90,-1.88,.19,20,.68,bronze)
   for(let k=0;k<3;k++){
     const x=k*tau*147/288
     box(g,x,101.34,3.66,1.17,1.57,2.6,stone)
     box(g,x,101.98,3.67,1.39,.43,3.02,light)
     box(g,x,100.61,3.58,.92,.55,2.55,trim)
     box(g,x,100.37,3.56,.68,.27,2.41,light)
   }
 })
 for(const [lo,hi,r,m] of [[100,100.29,148,light],[100.29,102.18,147,stone],
   [102.18,103.41,150,light],[103.41,106.23,147,stone],[106.23,107.29,148,light],
   [107.29,109,146,rim],[109,110,144,seam]])disk(lo,hi,r,m,192)
 copperShell(w,{copper,seam,rim})
 // The shell returns under the base moulding. The eagle and globe sit
 // above the lantern, so the complete model still reaches 320 metres.
 disk(265.45,267.18,25.5,trim)
 disk(267.18,268.15,25,light)
 disk(268.15,269.3,22.6,stone)
 disk(269.3,297.27,17.2,dark)
 ring(root,32,19.83,g=>{
   box(g,0,283.29,0,1.73,28,2.45,light)
   box(g,0,270.27,.27,2.25,1.94,2.91,trim)
   box(g,0,296.44,.23,2.41,1.71,2.84,trim)
   box(g,0,283.33,1.14,.48,24.37,.67,stone)
   for(const s of [-1,1])box(g,s*.538,283.33,1.14,.18,24.37,.43,trim)
   box(g,1.71,283.26,-2.6,.14,27.93,.31,bronze)
 })
 disk(297.23,298.8,22.23,light)
 disk(298.8,299.27,22.81,trim)
 disk(299.27,300.4,22.06,copper,96,21)
 disk(300.4,304.71,21,copper,96,6.87)
 disk(304.71,306,6.89,rim)
 lanternEagle(w,{metal,bronze,dark})
 return root
}
