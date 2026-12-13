import {palmCapital,copperShell,lanternEagle} from './hallMetalwork.js'
// Berlin, c. 1939. Approximation of the massing in the Bundesarchiv model
// photograph. The ten pairs of portico columns and roof seams are interpretive.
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
   for(let i=-10;i<=10;i++){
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
 // Projecting pronaos with paired granite shafts and flared capitals.
 slab(0,7,190,38,stone,175)
 slab(7,9,192,38,light,175)
 stair(root,0,194,0,9,190,20,48,stone)
 for(let i=0;i<10;i++)for(const s of [-1,1]){
   const x=(i-4.5)*19+s*4,z=185
   box(root,x,10.2,z,7.7,2.4,8,trim)
   box(root,x,11.69,z,7.56,.63,7.56,light)
   lathe(root,x,0,z,[[3.24,11.99],[3.78,12.01],[3.83,12.21],[3.42,12.39],[3.66,12.56],[3.36,12.74],[3.38,12.94],[3.69,13.1],[3.68,13.29],[3.35,13.56]],granite,72)
   // Twenty-four flutes die into a short collar at either end. Entasis
   // changes the shaft radius independently of the concave channels.
   grid(root,granite,192,8,(u,t)=>{
     const a=tau*u,v=.5-.5*cos(t*PI)
     const r=3.36-.44*v+.057*sin(v*PI)-.127*Math.min(1,v*12,(1-v)*12)*Math.pow(Math.abs(sin(12*a)),.7)
     return [x+r*sin(a),13.5+40.9*v,z+r*cos(a)]
   })
   palmCapital(w,x,z,{light,bronze,metal,gold,dark})
 }
 slab(60,61.7,191,38,light,172)
 slab(61.7,65,190,38,trim,172)
 slab(65,69.4,191,38,stone,172)
 slab(69.4,70.4,193,38,trim,172)
 slab(70.4,71.6,194,40,light,172)
 slab(71.6,72.03,191,38,trim,172)
 for(let i=-19;i<=19;i++){
   for(let k=-1;k<=1;k++)box(root,i*4.8+k*.55,67.21,191.36,.34,4.41,.8,light)
   box(root,i*4.8,64.06,191,.98,1.86,1.83,light)
   box(root,i*4.8,63.19,190.76,.78,.56,1.21,stone)
   for(let k=0;k<5;k++)box(root,i*4.8-1.92+k*.96,69.68,191.34,.52,.65,1.46,light)
 }
 for(let i=-63;i<=63;i++)box(root,i*1.5,72.68,189.6,.21,1.39,.21,metal)
 box(root,0,73.34,189.6,189,.23,.3,metal)
 // Patterned soffit visible from the foot of the stairs.
 for(let i=-17;i<=17;i++)for(let k=0;k<5;k++)
   box(root,i*5.43,59.89,156.1+5.50*k,4.76,.37,4.76,trim)
 // Recessed ring of windows above the granite podium.
 disk(74,78,154,trim,200)
 disk(78,80,153,light,200)
 disk(80,129,142,glass,192)
 disk(125.91,128.19,147.4,stone,192)
 disk(125.59,125.91,147.83,light,192)
 for(let i=1;i<=7;i++)disk(80+i*6,80.65+i*6,143,bronze,192)
 ring(root,96,144,g=>{
   box(g,0,104.5,0,4.28,49,7.18,stone)
   box(g,0,104.5,3.19,2.86,49,1.87,light)
   // A rebated central panel and flanking fillets give the drum piers
   // a continuous edge. Each reveal returns to its window frame.
   box(g,0,103.62,4.14,1.91,39.42,.109,stone)
   for(const sign of [-1,1]){
     box(g,sign*1.24,103.62,4.22,.24,39.46,.32,light)
     box(g,sign*1.013,103.62,4.20,.076,39.43,.171,trim)
     box(g,sign*1.78,103.62,3.65,.27,39.43,.47,light)
     box(g,sign*2.12,103.62,.93,.17,39.43,4.22,trim)
     box(g,sign*2.23,103.62,-1.23,.24,39.53,.86,light)
   }
   for(const [y,h,w,d,m] of [[84,.49,4.93,8.68,light],[84.36,.23,4.66,8.4,trim],
       [122.63,.39,4.72,8.63,light],[122.97,.26,4.98,8.81,trim],[123.5,.83,5.25,9.03,stone],
       [124.11,.37,5.56,9.22,light],[125.61,.28,5.74,9.43,light],[125.87,.17,5.93,9.64,trim]]){
     box(g,0,y,.13,w,h,d,m)
   }
   box(g,0,126,0,5.4,4.53,8.4,light)
   box(g,0,82,0,5,4,8.1,trim)
   for(let k=0;k<4;k++)box(g,2.35+k*1.54,104,-1.7,.24,48,.97,bronze)
   for(let k=0;k<3;k++){
     const x=k*tau*147/288
     box(g,x,127.31,3.63,1.17,1.52,3.19,stone)
     box(g,x,127.61,3.66,1.39,.43,3.43,light)
     box(g,x,126.36,3.47,.92,.55,2.77,trim)
     box(g,x,126.17,3.31,.68,.27,2.44,light)
   }
 })
 for(const [lo,hi,r,m] of [[128,130,149,trim],[130,134,150,light],[134,138,147,stone],[138,140,148,light],[140,144,146,rim],[144,147,144,seam]]){
   disk(lo,hi,r,m,192)
 }
 copperShell(w,{copper,seam,rim})
 disk(287.6,289.2,24.5,trim)
 disk(289.2,290.3,24,light)
 disk(290,301,20,dark)
 ring(root,32,22,g=>{
   box(g,0,295.5,0,1.76,11,2.3,light)
   box(g,0,290.45,.27,2.25,1.66,2.91,trim)
   box(g,0,300.65,.23,2.41,1,2.84,trim)
   box(g,0,295.5,1.06,.48,9,.84,stone)
 })
 disk(300.9,302,24,light)
 disk(302,305,24,copper,96,13)
 disk(305,306,8,rim)
 lanternEagle(w,{metal,bronze,dark})
 return root
}
