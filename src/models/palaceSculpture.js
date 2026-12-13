import {gardet} from './gardetEagle.js'
import {bronzeLion} from './gardet.js'
import {casting} from './ornament.js'
import {tau,cos,sin,arc,PI} from './modernism.js'

// An Ionic order, following Díaz, p. 203. All dimensions local to the
// radius of the foot of a shaft. Volute, backing roll and eye are separate
// surfaces so the shadows inside the spiral stay clear at small scales.
export function stoneOrder(w,materials){
 const {group,box,mesh,cylinder,strut,panel}=w
 const {buff,limestone,ivory,soffit,bronze,gold}=materials
 const {lathe,wrap,sweep,egg,loft}=casting(w)
 function column(g,x,z,y,h,R,N=18){
   const main=N>=20,satellite=N<16
   const n=main?24:satellite?16:20,H=h/R
   const f=group(g,0,z,x)
   f.position.y=y
   f.scale.setScalar(R)
   box(f,0,.16,0,2.69,.32,2.69,buff)
   const simplified=(profile)=>main?profile:profile.filter((_,i)=>i===0||i===profile.length-1||i%2===1)
   lathe(f,limestone,simplified([[.31,0],[.31,1.314],[.35,1.327],[.4,1.308],[.44,1.231],[.46,1.194],[.51,1.235],[.63,1.25],[.71,1.213],[.77,1.11],[.86,1.053],[1,1.09],[1.05,1.147],[1.18,1.123],[1.21,1.056],[1.29,1.016],[1.32,1]]),n,0,0)
   // Flutes stop short of the moulding at both ends. The narrow fillets
   // remain full radius, with a shallow entasis along the shaft.
   const stops=main?[0,.009,.19,.35,.66,.988,1]:[0,.43,1]
   const samples=main?7:4
   wrap(f,limestone,n*samples,stops.length-1,(a,_,j,k)=>{
     const u=stops[j],v=(k%samples)/(samples-1)
     const flute=main&&(j===0||j===stops.length-1)?0:.081*Math.pow(sin(PI*v),.75)
     const r=1-.173*u+.029*sin(PI*u)-flute
     return [r*sin(a),1.32+(H-3.11)*u,r*cos(a)]
   })
   const top=group(f)
   top.position.y=H
   lathe(top,ivory,simplified([[-1.81,.821],[-1.76,.874],[-1.74,.914],[-1.69,.941],[-1.637,.914],[-1.624,.88],[-1.57,.89],[-1.54,.918],[-1.43,.918],[-1.398,1.014],[-1.35,1.045],[-1.316,1.014],[-1.133,1.101],[-.967,1.095],[-.929,1.168],[-.862,1.174],[-.697,1.09],[-.473,1.197],[-.331,1.29]]),n)
   for(const [b,t,w,d,m] of [[-.412,.21,2.666,2.449,limestone],[-.255,.068,2.75,2.57,ivory],[-.187,.187,2.865,2.731,limestone]])box(top,0,b+t/2,0,w,t,d,m)
   for(const s of [-1,1]){
     const scroll=group(top,0,0,s*.994)
     scroll.position.y=-.824
     const drum=lathe(scroll,buff,simplified([[-1.142,0],[-1.142,.481],[-1.06,.492],[-.917,.437],[-.772,.427],[-.42,.325],[-.14,.285],[-.08,.348],[.08,.348],[.14,.285],[.42,.325],[.772,.427],[.917,.437],[1.06,.492],[1.142,.481],[1.142,0]]),main?36:10)
     drum.rotation.x=PI/2
     for(const dir of [1,-1]){
       if(dir===-1&&(!main||z<57))continue
       const cut=group(scroll,dir===1?0:PI)
       if(main){
         // A fully modelled ramp rather than a tube drawn on the eye.
         // The broad concavity of the scroll runs up to a narrow raised
         // fillet. The diminishing radius meets the circular oculus.
         const spiral=(u,rise=0,front=0)=>{
           const theta=u*4.18*PI
           const r=.452*(1-u)**1.071+.061+rise*(1-.39*u)
           return [dir*s*r*sin(theta),.012+r*cos(theta),1.15+front*(1-.43*u)]
         }
         const relief=[[-.11,-.01],[-.092,.005],[-.066,.026],[-.045,.051],[-.031,.081],
           [.008,.083],[.018,.073],[.029,-.014]]
         wrap(cut,ivory,relief.length,68,(_,u,j,i)=>spiral(u,...relief[i]),s*dir===1)
         lathe(cut,ivory,[[1.142,.089],[1.153,.094],[1.174,.089],[1.179,.074],[1.174,.064],
           [1.192,.057],[1.201,.039],[1.208,.001]],21).rotation.x=PI/2
       }else{
         const path=arc(24,q=>{
           const t=q*3.81*PI,r=.474*(1-q)**1.15+.045
           return [dir*s*r*sin(t),.01+r*cos(t),1.136,.038+.028*(1-q)]
         })
         sweep(cut,ivory,path,5,1)
         cylinder(cut,0,0,1.144,.084,.13,ivory,9,.066).rotation.x=PI/2
       }
     }
   }
   if(main){
     // Leaves cup each oval in the echinus. The narrow dart opens into
     // two shoulders and tapers to a point just above the lower roll.
     for(let j=0;j<18;j++){
       const bay=group(top,j*tau/18)
       loft(bay,limestone,[[-1.308,0,1.077,.008,.019],[-1.257,0,1.093,.066,.045],
        [-1.176,0,1.106,.102,.072],[-1.073,0,1.114,.109,.073],[-1.011,0,1.117,.084,.053],
        [-.991,0,1.113,.021,.017]],10,2)
       for(const k of [-1,1]){
         sweep(bay,ivory,[[0,-1.32,1.072,.009],[k*.074,-1.279,1.081,.019],
          [k*.128,-1.18,1.094,.022],[k*.147,-1.055,1.111,.025],
          [k*.159,-.966,1.109,.01]],6,2)
       }
       const dart=group(bay,PI/18)
       loft(dart,ivory,[[-1.311,0,1.066,.004,.003],[-1.185,0,1.086,.043,.027],
         [-1.114,0,1.096,.021,.026],[-.991,0,1.106,.023,.023],
         [-.951,0,1.099,.039,.036]],6,1)
     }
     for(const dir of [0,PI]){
       const side=group(top,dir)
       // Continuous canalis. Its downturned lip lands tangentially at
       // the start of each spiral. The back is socketed into the roll.
       const profile=[[-.29,1.08],[-.307,1.203],[-.317,1.227],[-.329,1.232],
         [-.366,1.23],[-.405,1.197],[-.428,1.185],[-.533,1.173],
         [-.572,1.193],[-.61,1.186],[-.621,1.151],[-.82,1.13],[-.852,1.079],[-.861,.966],[-.341,.955]]
       wrap(side,ivory,profile.length,32,(_,t,j,i)=>{
          const [y,z]=profile[i],drop=sin(PI*t)**2
          return [(t*2-1)*.994,y-.091*drop,z]
       })
       for(const k of [-1,1]){
         // Fan-shaped leaf at the springing of the volute.
         for(let j=0;j<6;j++){
           const t=j/5,a=.124+1.241*t
           const r=.203+.063*sin(t*PI)
           const x=.534+r*sin(a),y=-.539+r*cos(a)
           sweep(side,limestone,[[k*.555,-.562,1.173,.011],[k*(.524+.079*t),-.502+.014*cos(a),1.203,.022],
             [k*(x-.025),y-.051,1.209,.028],[k*x,y,1.21,.008]],6,2)
         }
       }
       for(let j=-4;j<=4;j++){
         const p=group(side,0,1.135,.121*j)
         p.position.y=-.805+.051*(j/4)**2
         // Carved spindles set obliquely across the channel.
         egg(p,limestone,0,0,0,.054,.09,.063,8).rotation.z=.29
       }
     }
     for(let j=0;j<32;j++){
       const p=group(top,j*tau/32)
       egg(p,limestone,0,-1.476,.927,.055,.056,.033,6)
       for(const k of [-1,1])egg(p,ivory,.072*k,-1.476,.924,.013,.044,.02,5)
     }
   }
 }
 // Inferred pedimental carving in low relief. The photographed model
 // gives the spread of ornament but does not resolve individual scenes.
 function pediment(g,z){
   const f=group(g,0,z)
   f.position.y=26.49
   const medallion=lathe(f,ivory,[[-.04,0],[-.04,1.44],[.1,1.48],[.22,1.33],[.25,1.21],[.18,1.16],[.18,0]],48)
   medallion.rotation.x=PI/2
   const crest=lathe(f,buff,[[.172,0],[.172,1.15],[.31,.991],[.43,.731],[.49,.33],[.5,0]],32)
   crest.rotation.x=PI/2
   for(let j=0;j<16;j++){
     const h=group(f)
     h.rotation.z=j*PI/8
     panel(h,0,0,.44,[[-.014,.167],[.118,.45],[.078,.574],[0,j%2?.796:1.012],[-.092,.611],[-.118,.429]],.081,limestone,.016)
   }
   egg(f,ivory,0,0,.52,.312,.312,.22,20)
   for(const s of [-1,1]){
     const b=group(f)
     b.scale.x=s
     // Twining foliate scrolls climb from the lower corners.
     sweep(b,limestone,[[.29,-1.58,.16,.09],[1.34,-1.49,.17,.109],[2.59,-.795,.15,.13],[3.83,-.672,.18,.116],[6.14,-.998,.11,.091],[8.8,-1.35,.12,.06],[11.45,-1.53,.103,.019]],8,4)
     for(let j=0;j<10;j++){
       const x=1.4+.881*j,y=-.665-.092*(x-2)-.588*Math.max(0,3-x)
       const t=1-.092*j
       for(const dir of [-1,1]){
         const h=dir<0?Math.min(.52*t,(y+1.51)*.8):1.21*t
         const line=(a,w)=>[x+.043+.912*t*a+.24*sin(PI*a),y+dir*h*a+w*sin(PI*a),.192+.12*t*sin(PI*a)]
         for(const side of [1,-1]){
           const v=w.shell(b)
           for(let k=0;k<7;k++){
             const p=(i,d)=>{const t=(k+i)/7,p=line(t,d*.31*side);p[2]-=d*.26;return p}
             const [a,c]=side===1?[0,1]:[1,0]
             v.face(limestone,p(a,0),p(c,0),p(c,1),p(a,1))
           }
           v.close()
         }
       }
     }
     for(let k=0;k<24;k++){
       const x=.53+k*.565
       box(b,x,2.863-.353*x,.078,.263,.28,.223,ivory).rotation.z=-.341
     }
   }
 }
 function anthemion(g,x,y,z,scale,m){
   const a=group(g,0,z,x)
   a.position.y=y
   a.scale.setScalar(scale)
   lathe(a,m,[[0,0],[0,.74],[.14,.75],[.17,.61],[.43,.424],[.51,.511],[.67,.49],[.69,0]],20)
   for(let j=-3;j<=3;j++){
     const r=group(a)
     r.position.y=.51
     r.rotation.z=.354*j
     const d=1.21-.163*Math.abs(j)
     panel(r,0,0,-.078,[[-.03,0],[-.13,d*.71],[-.066,d*.97],[0,d],[.066,d*.97],[.13,d*.71],[.03,0]],.166,m,.021)
   }
 }
 function urn(g,x,y,z,R){
   const a=group(g,0,z,x)
   a.position.y=y
   a.scale.setScalar(R)
   lathe(a,bronze,[[0,0],[0,.66],[.105,.671],[.136,.57],[.45,.313],[.52,.385],[.625,.384],[.691,.573],[.87,.795],[1.13,.904],[1.35,.889],[1.534,.712],[1.682,.614],[1.754,.711],[1.84,.72],[1.875,.611],[1.987,.46],[2.01,.14],[2.09,.081],[2.19,.14],[2.37,0]],24)
   for(const s of [-1,1])sweep(a,bronze,[[s*.651,1.66,0,.074],[s*.914,1.802,0,.086],[s*1.07,1.66,0,.082],[s*1.05,1.411,0,.072],[s*.841,1.17,0,.071]],7,2)
 }
 const outer=w.paint(0x605740,'bronze'),shadow=w.paint(0x37372c,'bronze'),polished=w.paint(0x877251,'bronze')
 const eagle=g=>gardet(w,g)
 // Small bronze lions crouch at the foot of the steps. Gardet's actual
 // sculptures now guard Chapultepec. These original forms are schematic.
 const lion=bronzeLion(w)
 return {column,pediment,anthemion,lion,eagle,urn}
}
