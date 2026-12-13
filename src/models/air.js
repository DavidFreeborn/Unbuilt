import {studio,PI,tau} from './modernism.js'

// Follow the cantilevers in the 1961 model photographed in Lin, fig. 1.
// Paired ranks extend at right angles, advancing in steps. The cylindrical
// shafts continue well clear of each crown. This is a sample, not a city plan.
export function build({mat}){
 const {root,group,box,cylinder,strut,paint,pale,concrete,white,glass,steel,deep,light,rand,glazing,rail}=studio(mat,1961)
 const copper=paint(0x916444,'copper'),dark=paint(0x515354,'iron'),cap=paint(0x838480,'roof')
 const solids=[0xc3c2b9,0xd0cdc4,0xcac7b9,0xbcbdb3,0xd6d3cd].map(c=>paint(c))
 const panes=[glass,glass,light,deep,glass]
 const cores=[[-62,21,124],[0,-38,156],[62,21,131]]
 const series=[]
 const step=6.45
 function shaft(i){
   const [x,z,H]=cores[i],g=group(root,0,z,x)
   cylinder(g,0,.24,0,8.1,.48,pale,64)
   cylinder(g,0,1.14,0,7.58,1.32,concrete,64,7.05)
   cylinder(g,0,H/2-.31,0,6.04,H-.62,concrete,72,6.04)
   // Surface joints rise without interruption through the gap between decks.
   for(let k=0;k<36;k++){
     const f=group(g,k*tau/36)
     box(f,0,H*.5,6.035,.046,H-2.71,.035,pale)
   }
   for(let k=1;k<(H-1.02)/step;k++)cylinder(g,0,k*step,0,6.052,.06,dark,72)
   // Recessed service deck with a continuous drip edge. The centre,
   // outer annulus and access hatch terminate at distinct elevations.
   cylinder(g,0,H-.846,0,6.17,.501,pale,72)
   cylinder(g,0,H-.56,0,5.73,.081,cap,72)
   cylinder(g,0,H-.541,0,1.964,.099,concrete,40)
   cylinder(g,0,H-.431,0,1.714,.163,dark,40)
   cylinder(g,0,H-.302,0,1.894,.138,cap,40)
   for(let j=0;j<24;j++){
     const f=group(g,j*tau/24)
     box(f,0,H-.407,1.714,.064,.25,.107,steel)
     box(f,0,H-.315,5.986,.064,.63,.078,steel)
     const L=Math.tan(PI/24)*5.986
     for(const y of [-.308,-.035])strut(f,[-L,H+y,5.986],[L,H+y,5.986],.035,steel,8)
   }
   for(let j=0;j<3;j++){
     const f=group(g,j*tau/3)
     box(f,0,H-.376,3.91,1.359,.276,1.814,dark)
     box(f,0,H-.211,3.91,1.429,.101,1.916,cap)
     for(let k=-3;k<=3;k++)box(f,0,H-.138,3.91+.213*k,1.289,.052,.081,steel)
   }
   cylinder(g,0,1.813,0,7.73,.201,pale,72)
   for(let k=0;k<4;k++){
     const f=group(g,k*PI/2)
     glazing(f,0,3.78,6.12,5.39,3.73,5,2,steel,deep,.11)
     box(f,0,5.66,6.66,6.49,.27,3.32,pale)
     box(f,0,5.45,7.76,6.42,.17,.21,copper)
     for(const s of [-1,1]){
       box(f,s*2.88,3.72,5.69,.42,3.77,1.13,concrete)
       box(f,s*.19,3.05,6.31,.055,1.23,.055,steel)
       for(const y of [2.51,3.58])box(f,s*.19,y,6.221,.052,.048,.207,steel)
       strut(f,[s*2.81,.961,11.53],[s*2.81,2.86,7.244],.051,steel)
       for(let j=0;j<11;j+=2)box(f,s*2.81,.583+j*.173,11.39-j*.389,.061,.941,.069,steel)
     }
     for(let j=0;j<11;j++){
       const h=1.891*(j+1)/11
       box(f,0,h/2,11.39-j*.389-(j===10?.185:0),6.2,h,j===10?.759:.389,white)
     }
     const u=group(g,(k+.5)*PI/2)
     // Replace the shaft window and its head-height sill where a
     // circulation deck arrives. Leave the other elevations unchanged.
     const transfer=i===0?k===1:i===2?k===2:k===0||k===3
     for(let j=0;j<Math.floor((H-13)/step);j++){
       const y=10+j*step
       if(transfer&&y>71&&y<76)continue
       box(u,0,y,6.09,1.44,3.22,.26,dark)
       box(u,0,y,6.23,1.13,2.94,.09,glass)
       box(u,0,y,6.3,1.18,.12,.07,white)
       box(u,0,y-1.55,6.47,1.64,.21,.93,pale)
       box(u,0,y+1.54,6.47,1.64,.21,.93,pale)
     }
   }
   return g
 }
 // At each end of a crossbeam a glazed cabin sits behind a projecting hood.
 // The step back from the hood gives a return to all four margins of the glass.
 function branch(g,angle,y,count,section){
   const a=group(g,angle)
   const L=count*5.68+7
   a.position.y=y
   box(a,0,.94,L/2,4.77,1.7,L,concrete)
   box(a,0,3.22,L/2,3.94,3.75,L,dark)
   box(a,0,5.19,L/2,4.43,.37,L+.17,pale)
   glazing(a,0,3.16,L+.06,3.77,3.04,3,1,steel,deep)
   box(a,0,1.22,L+.05,4.91,.63,.23,copper)
   for(let j=0;j<count;j++){
     const z=9.84+j*5.68
     const offset=(j+section)%3
     box(a,0,1.07,z,13.83,1.13,.83,concrete)
     for(const s of [-1,1]){
       const f=group(a,s*PI/2,z,0)
       const D=offset===0?8.36:offset===1?7.61:8.03
       const wall=solids[Math.floor(rand()*solids.length)]
       box(f,0,1.71,(D+1.85)/2,5.59,.58,D-1.85,pale)
       box(f,0,3.42,(D+1.51)/2,5.38,3.33,D-2.3,wall)
       box(f,0,5.18,(D+1.84)/2,5.58,.35,D-1.76,white)
       for(const side of [-1,1])box(f,side*2.62,3.46,D-.36,.22,3.36,.75,pale)
       box(f,0,3.36,D-.37,4.99,2.64,.14,panes[Math.floor(rand()*5)])
       box(f,0,4.842,D-.29,5.09,.348,.265,steel)
       for(const k of [-1,1])box(f,k*2.48,3.74,D-.265,.083,2.176,.126,steel)
       box(f,0,3.32,D-.26,.116,2.66,.09,steel)
       box(f,0,4.23,D-.24,5.02,.096,.13,steel)
       box(f,0,2.41,D-.16,5.06,.75,.18,rand()>.94?copper:wall)
       box(f,0,2.81,D-.12,5.13,.12,.14,metalTone())
       for(const k of [-1,1])box(f,k*2.11,1.223,D-.925,.167,.461,1.563,dark)
       if(j===count-1){
         const end=group(f,-s*PI/2,0,-s*2.73)
         box(end,s*(D-3.38),3.49,0,3.59,1.85,.16,deep)
         box(end,s*(D-3.38),3.49,.08,.14,1.9,.09,steel)
         box(end,s*(D-3.38),4.56,.27,3.88,.19,.65,pale)
       }
     }
   }
 }
 function metalTone(){return rand()>.5?steel:dark}
 // Allow the modules to branch in a second plane. Alternate levels avoid
 // intersecting the corners of the projecting hoods at neighbouring cores.
 for(let i=0;i<3;i++){
   const g=shaft(i)
   series.push(g)
   for(const [base,n,width] of [[31.5,6,7],[cores[i][2]-46,6,6]]){
     for(let k=0;k<n;k++){
       const count=width-(5-k)
       const y=base+k*step
       const turn=k%2?PI/2:0
       for(const s of [0,1]){
         const limit=i===0&&s===0&&turn>0||i===2&&s===1&&turn>0?6:7
         branch(g,turn+s*PI,y,Math.min(limit,count+(s===1?1:0)),k)
       }
     }
   }
 }
 // An elevated circulation deck runs below the upper crowns. The open
 // X-trusses echo the other configuration preserved at Art Tower Mito.
 for(let j=0;j<2;j++){
   const i=j===0?0:2
   const dx=cores[1][0]-cores[i][0],dz=cores[1][1]-cores[i][1],L=Math.hypot(dx,dz)
   const f=group(series[i],Math.atan2(dx,dz))
   f.position.y=70
   box(f,0,.53,L/2,8.3,1.06,L,concrete)
   box(f,0,1.07,L/2,7.78,.08,L-.13,cap)
   box(f,0,5.73,L/2,8.21,.46,L,pale)
   // Each bridge meets its own doorway on the exact bearing of the
   // span. Sills are flush with the deck and returns die into the shaft.
   for(const end of [0,1]){
     const entrance=group(f,end*PI,end*L)
     glazing(entrance,0,2.52,6.155,3.22,2.82,2,1,steel,deep,.086,.12)
     glazing(entrance,0,4.72,6.155,3.22,1.56,2,1,steel,glass,.086,.12)
     for(const sign of [-1,1]){
       box(entrance,sign*1.69,3.305,5.91,.19,4.39,.78,concrete)
       box(entrance,sign*.16,2.35,6.31,.047,.74,.06,copper)
       for(const h of [2.02,2.68])box(entrance,sign*.16,h,6.23,.047,.056,.161,steel)
     }
   }
   for(const s of [-1,1]){
     const side=group(f,PI/2,L/2,s*3.79)
     rail(side,0,1.1,0,L,1.17,dark)
     for(let k=0;k<13;k++){
       for(const sign of [-1,1]){
         strut(f,[s*(3.845+.087*sign),3.32+sign*2.34,L*k/13],[s*(3.845+.087*sign),3.32-sign*2.34,L*(k+1)/13],.147,copper,4)
       }
       box(f,s*3.91,3.32,L*k/13,.25,4.95,.29,dark)
     }
   }
 }
 return root
}
