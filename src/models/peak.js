// Hadid, The Peak. The four beams occupy different plan directions, preserving
// the large void between beams two and three. Units in metres.
import {fitPool} from './peakBasin.js'
import {studio} from './visions.js'

export function build({mat}){
  const {root,box,plan,beam,group,turn,metal,granite:rock,concrete,shine,frame,faces,cylinder,stairs,rand}=studio(mat,1983)
  const indigo=metal(0x233846),zinc=metal(0x9caaaf),silver=metal(0xc0c9c7)
  const granite=rock(0x635f60),slate=rock(0x555861),basalt=rock(0x3d4247)
  const vermilion=metal(0xbb3525),cream=concrete(0xd2d2c8),cement=concrete(0x9ca6ac)
  const glass=[0x46616d,0x395867,0x4b6572,0x374d57,0x446578,0x597781].map(shine)
  const pane=()=>glass[Math.floor(rand()*glass.length)]
  function balustrade(g,x,y,z,len){
    for(const top of [.33,.81,1.145])box(g,x,y+top,z,len,.056,.066,zinc)
    const n=Math.max(1,Math.round(len/1.62))
    for(let j=0;j<=n;j++)box(g,x+(j/n-.5)*len,y+.58,z,.061,1.16,.088,silver)
  }
  // A pair of glazed leaves also marks the way back into the club
  // from the promenade. The threshold has no rail across the opening.
  function doors(g,y,h,w){
    for(const k of [-1,1]){
      box(g,k*w/4,y+1.2,0,w/2-.08,2.4,.094,glass[5])
      box(g,k*w/4,y+.13,.065,w/2-.08,.176,.061,zinc)
      box(g,k*.039,y+1.2,.045,.072,2.4,.114,indigo)
      box(g,k*(w/2-.038),y+1.2,0,.088,2.4,.17,zinc)
      cylinder(g,k*.162,y+1.18,.188,.023,.743,vermilion,12)
      for(const rise of [.89,1.47])box(g,k*.162,y+rise,.126,.035,.035,.135,silver)
    }
    box(g,0,y+2.44,0,w,.089,.16,zinc)
    box(g,0,y+(2.47+h)*.5,0,w,h-2.47,.112,glass[1])
  }
  const garageCell=(156-23*.45-1.98)/76
  const garageX=78-23*.45-.99-22*garageCell
  function garage(g,y,w,h){
    box(g,0,y+h*.5,-.23,w,h,.4,indigo)
    for(const s of [-1,1]){
      box(g,s*(w*.5-.132),y+h*.5,.012,.264,h,.3,zinc)
      box(g,s*2.93,y+.559,.15,.192,1.118,.155,vermilion)
    }
    box(g,0,y+h-.259,.05,w-.51,.52,.294,indigo)
    for(let j=0;j<16;j++){
      const rise=(h-.52)/16
      box(g,0,y+(j+.5)*rise,.022,5.52,rise-.014,.084,j===5?glass[1]:zinc)
    }
  }
  // The artificial cliff is part of the building's load path. Sloping faces
  // are cut between irregular granite footprints rather than a flat podium.
  function cliff(planPts,lo,hi,shift,tints){
    const n=planPts.length
    const bottom=planPts.map(([x,z])=>[x,lo,z])
    const top=planPts.map(([x,z],i)=>[x+shift[i][0],hi,z+shift[i][1]])
    for(let i=0;i<n;i++){
      const k=(i+1)%n
      const a=[bottom[i],bottom[k],top[k],top[i]]
      faces(root,a,[[0,2,1],[0,3,2]],tints[i%tints.length])
      beam(root,top[i],top[k],.118,zinc)
      const point=t=>bottom[i].map((v,c)=>v+(top[i][c]-v)*t)
      const next=t=>bottom[k].map((v,c)=>v+(top[k][c]-v)*t)
      for(let j=1;j<(hi-lo)/1.8;j++)beam(root,point(j*1.8/(hi-lo)),next(j*1.8/(hi-lo)),.055,basalt)
    }
    plan(root,top.map(p=>[p[0],p[2]]),hi-.21,.21,tints[0])
  }
  cliff([[-64,-9],[59,-22],[67,-8],[62,14],[-46,20]],0,4,[[3,2],[-1,1],[1,1],[-2,0],[1,-1]],[slate,basalt,granite])
  cliff([[26,-19],[65,-26],[75,-8],[62,4],[42,2]],0,35.73,[[8,-6],[-1,6],[1,-7],[4,-6],[7,-4]],[granite,slate,basalt])
  cliff([[-32,-17],[2,-26],[27,-19],[8,-5],[-25,-4]],0,16.32,[[3,-3],[-7,2],[-4,1],[-2,-2],[-8,3]],[slate,granite,basalt])
  // Each beam ends in a sharp diagonal cut. Frames are recessed from the
  // cantilevered slab noses, with mullions returning around both end faces.
  function bar(y,h,len,d,x,z,angle,slant,levels,m,top=false){
    const g=group(root,angle,z,x),l=len/2,w=d/2
    const footprint=(u=0)=>[[-l+slant+u,-w+u],[l-u,-w+u],[l-slant*.45-u,w-u],[-l+u,w-u]]
    const deck=footprint()
    plan(g,footprint(1.47),y+.21,h-.56,indigo)
    for(let j=0;j<=levels;j++){
      const yy=y+(h-.55)*j/levels
      plan(g,deck,yy,.46,m)
      plan(g,footprint(.14),yy+.46,.071,indigo)
      if(j===levels)continue
      const room=(h-.55)/levels-.44
      const inner=footprint(.99)
      for(let k=0;k<4;k++){
        const [ax,az]=inner[k],[bx,bz]=inner[(k+1)%4]
        const run=Math.hypot(bx-ax,bz-az)
        const side=group(g,Math.atan2(az-bz,bx-ax),(az+bz)*.5,(ax+bx)*.5)
        const n=Math.ceil(run/1.91),cell=run/n
        const entrance=y===32&&k===2
        if(entrance)garage(group(g,0,w-.99,garageX),y+.531,4*cell,room-.071)
        for(let p=0;p<n;p++){
          if(entrance&&p>=20&&p<24)continue
          const u=(p+.5)*cell-run/2
          const infill=(p+3*j+2*k)%17
          box(side,u,yy+.46+room/2,0,cell-.036,room,.18,infill===0?cement:pane())
          box(side,u-cell/2,yy+.46+room/2,-.11,.097,room,.34,infill%7?zinc:silver)
          box(side,u-cell/2,yy+.46+room/2,-.293,.056,room,.051,indigo)
          if(infill!==0){
            box(side,u,yy+.718,-.121,cell-.088,.131,.085,zinc)
            box(side,u,yy+.51+room*.73,-.103,cell-.098,.072,.124,indigo)
            if((p+2*j)%5===0){
              box(side,u,yy+.456+room*.862,-.14,cell-.151,.67,.235,glass[3]).rotation.x=-.167
              box(side,u,yy+.463+room*.762,-.301,cell-.104,.053,.081,silver)
            }
          }
          if(!infill||infill===1){
            for(let b=0;b<8;b++)box(side,u,yy+.81+b*room*.108,-.28,cell,.061,.22,zinc)
          }
          if(k===2&&p%9===2){
            box(side,u+.7,yy+.46+room/2,-.49,.176,room,.94,cream)
            box(side,u+.7,yy+.46+room/2,-.96,.14,room,.16,vermilion)
          }
        }
        if(entrance)continue
        box(side,0,yy+room*.86,-.15,run,.082,.22,silver)
        box(side,0,yy+.61,-.23,run,.147,.49,indigo)
      }
    }
    const roofY=y+h-.019
    if(!top){
      for(const k of [-1,1]){
        if(y===11.5&&k===1)continue
        const len0=len-slant-4.5
        box(g,0,roofY+.11,k*(w-.43),len0,.29,.31,zinc)
        if(y>5&&y<20)balustrade(g,0,roofY,k*(w-.52),len0)
      }
    }else{
      for(const k of [-1,1])balustrade(g,0,40,k*(w-.61),len-slant*2.1)
      const band=len-slant*1.7
      for(let j=0;j<15;j++){
        const x=(j-7)*band/15
        box(g,x,40.09,-w*.45,band/15-.11,.23,3.99,zinc)
        for(let l=-3;l<=3;l++)box(g,x+l*band/120,40.36,-w*.45,band/122,.21,3.74,glass[(j+1)%5]).rotation.z=.19
        box(g,x,40.13,w*.42,.05,.15,w*.91,silver)
      }
      box(g,21,40.6,0,17,1.2,3.16,silver)
      for(let i=0;i<36;i++)box(g,12.8+i*.46,40.57,1.65,.28,.87,.23,indigo)
    }
    for(const k of [-1,1]){
      const L=len-slant*1.22
      const zz=k*(w-.05)
      for(let i=0;i<L/6;i++){
        box(g,i*6-L*.49,y+.23,zz,.046,.43,.14,zinc)
        box(g,i*6-L*.49,y+h-.31,zz,.046,.42,.14,zinc)
      }
    }
    return g
  }
  const base=bar(4,7.5,152,21,-3,4,.089,29,2,cement)
  bar(11.5,7.5,146,17,1,3,-.083,17,2,cream)
  const upper=bar(32,4,156,15,-4,2,.141,23,1,silver)
  bar(36,4,139,14,3,-1,-.062,14,1,cream,true)

  // The stair meets paired doors under a folded canopy cantilevered from
  // the first beam. Set the frame ahead of the recessed curtain wall.
  const lobby=group(base,0,10.62,-4.95)
  box(lobby,0,3.98,1.51,8.46,.44,4.94,cream)
  box(lobby,0,5.88,.11,8.41,3.42,.37,indigo)
  for(let j=-2;j<=2;j++){
    const x=j*1.51
    box(lobby,x,5.79,.31,1.43,3.15,.24,glass[5])
    frame(lobby,x,5.79,.52,1.52,3.23,.092,.17,silver)
    cylinder(lobby,x+.53,5.69,.71,.035,1.12,vermilion,12)
    for(const y of [5.33,6.047])cylinder(lobby,x+.53,y,.561,.047,.294,indigo,12).rotation.x=Math.PI/2
    box(lobby,x,4.384,.499,1.417,.187,.111,zinc)
    for(const y of [5.291,5.371])box(lobby,x,y,.448,1.412,.026,.058,silver)
    for(const y of [4.509,6.989])cylinder(lobby,x-.632,y,.581,.033,.215,indigo,10)
  }
  plan(lobby,[[-6.34,-1.29],[5.3,-1.29],[3.48,3.1],[-7.93,5.7]],7.88,.18,silver)
  beam(lobby,[-5.28,7.99,4.73],[-4,10.46,-1.21],.091,indigo)
  beam(lobby,[2.87,7.99,3],[3.5,10.46,-1.21],.091,indigo)
  for(const k of [-1,1]){
    box(lobby,k*3.78,3.827,1.64,.226,.314,4.39,indigo)
    box(lobby,k*3.78,3.663,1.64,.422,.109,4.39,zinc)
    beam(lobby,[k*3.78,2.557,-.411],[k*3.78,3.723,3.329],.23,indigo,.143)
    box(lobby,k*3.51,4.765,2.05,.091,.069,3.717,silver)
    box(lobby,k*3.51,5.248,2.03,.106,.08,3.726,indigo)
    for(const z of [.32,1.45,2.62,3.808])box(lobby,k*3.51,4.734,z,.069,1.114,.079,zinc)
  }
  for(let j=-5;j<=4;j++)box(lobby,j*1.021,7.794,1.456,.057,.123,2.737,indigo)
  // Two cores and angled supports keep the gap legible in elevation.
  for(const [x,z,a] of [[-37,4,.115],[28,2,-.25]]){
    const core=group(root,a,z,x)
    box(core,0,25.5,0,6,13.3,6.87,slate)
    for(let j=0;j<3;j++){
      box(core,1.9*(j-1),25.5,3.62,1.71,13.1,.42,glass[j])
      box(core,1.9*(j-1)-.89,25.5,3.94,.18,13.12,.33,indigo)
    }
    doors(group(core,0,4.182),19.02,2.75,2.61)
    for(let k=0;k<5;k++)box(core,0,20.68+k*2.57,3.93,5.88,.116,.16,zinc)
  }
  for(const [x,z,b,v] of [[-56,1,-49,12],[-22,-4,-15,-1],[10,2,21,1],[36,1,35,4]]){
    beam(root,[x,18.74,z],[b,32.22,v],.72,indigo,.67)
    beam(root,[x+.89,18.74,z],[b+.89,32.22,v],.177,vermilion)
  }
  // Extend the club terrace past the entire flight. Its old diagonal
  // edge passed under the middle risers, leaving the foot over open air.
  const terrace=19.02,waterDeck=24.0755,edge=17.959,run=6.87,count=28
  const onUpper=(u,v)=>[-4+u*Math.cos(.141)+v*Math.sin(.141),2-u*Math.sin(.141)+v*Math.cos(.141)]
  const end=onUpper(44.5,8.2),corner=onUpper(44.5,22)
  const front=[corner,[33,20],[12,15],[-29,24],[-48,22.5],[-59,6]]
  plan(root,[[31,-6],end,...front],18.41,.61,cream)
  const guard=[onUpper(44.5,15.8),...front]
  for(let j=1;j<guard.length;j++){
    const [ax,az]=guard[j-1],[bx,bz]=guard[j]
    const path=group(root,Math.atan2(az-bz,bx-ax),(az+bz)/2,(ax+bx)/2)
    balustrade(path,0,terrace,-.082,Math.hypot(bx-ax,bz-az))
  }
  // Suspended pool. The stair and both railings share its exact edge,
  // and a full-width landing at the foot leads to the western core.
  const pool=group(root,.138,15.6,-17)
  const step=run/count,rise=(waterDeck-terrace)/count
  stairs(group(pool,-Math.PI/2,0,-edge),2.16,0,waterDeck-terrace,count,run,cream,terrace)
  for(const k of [-1,1]){
    for(const h of [.561,1.145]){
      beam(pool,[-edge,waterDeck+h,k],[-edge-run,terrace+h,k],.066,zinc)
      beam(pool,[-edge-run,terrace+h,k],[-edge-run-.328,terrace+h,k],.066,zinc)
    }
    for(let j=1;j<count;j+=2){
      const y=waterDeck-j*rise,height=1.145-.5*rise
      box(pool,-edge-(j+.5)*step,y+height/2,k,.058,height,.066,silver)
    }
    box(pool,-edge-run-.328,terrace+.5725,k,.066,1.145,.066,silver)
  }
  fitPool(pool,mat)
  for(const k of [-1,1]){
    box(pool,0,23.911,5.148*k,31.526,.329,2.16,cream)
    box(pool,16.861*k,23.911,0,2.196,.329,12.401,cream)
    balustrade(pool,0,waterDeck,6.088*k,35.918)
    const end=group(pool,k*Math.PI*.5,0,k*edge)
    for(const q of [-1,1])balustrade(end,q*3.539,waterDeck,0,5.078)
    for(let i=-19;i<=19;i++){
      box(pool,i*.836,24.071,k*4.008,.829,.118,.497,cream)
      box(pool,i*.836,24.083,k*4.449,.781,.019,.088,indigo)
      box(pool,i*.836,23.218,k*4.219,.038,1.102,.066,silver)
    }
    for(let i=-9;i<=9;i++)box(pool,16.021*k,24.068,i*.395,.526,.115,.389,cream)
    for(let i=-17;i<=17;i++)box(pool,i*.982,24.092,k*5.133,.027,.029,2.095,zinc)
  }
  for(let j=-3;j<=3;j++){
    const x=j*5.33
    // Pick up both sides outside the pool. Vertical hangers meet a
    // triangulated outrigger beneath the next inhabited beam.
    box(pool,x,21.93,0,.294,.481,13.265,indigo)
    box(pool,x,21.669,0,.513,.103,13.265,zinc)
    box(pool,x,30.169,-2.498,.276,.432,18.366,indigo)
    beam(pool,[x,32.21,-9.66],[x,30.207,6.532],.126,indigo)
    for(const k of [-1,1]){
      const z=k*6.464
      cylinder(pool,x,26.039,z,.061,8.188,indigo,10)
      for(const y of [22.067,30.144]){
        box(pool,x,y,z,.349,.435,.334,silver)
        cylinder(pool,x+.191,y,z,.087,.062,vermilion,10).rotation.z=Math.PI/2
        cylinder(pool,x-.191,y,z,.087,.062,vermilion,10).rotation.z=Math.PI/2
      }
      beam(pool,[x,22.113,k*4.209],[x,23.835,k*5.852],.171,zinc)
    }
  }
  // The pool bridge follows the centreline of the gap in the end rail.
  // Cut a matching chord in the lounge, so the two decks meet exactly
  // and the doors replace a bay of glazing rather than hiding inside it.
  const reach=8.4,landing=24.95,doorWidth=2.6,rz=5.5,rx=8.57
  const cut=Math.asin(doorWidth/(2*rz))
  const lounge=group(pool,0,0,edge+reach+rx*Math.cos(cut))
  const shell=Array.from({length:39},(_,j)=>{
    const a=(j/19-1)*(Math.PI-cut)
    return [rx*Math.cos(a),rz*Math.sin(a)]
  })
  plan(lounge,shell,landing-.38,.38,indigo)
  plan(lounge,shell,28.26,.38,vermilion)
  for(let j=0;j<shell.length;j++){
    const [x,z]=shell[j]
    box(lounge,x,26.605,z,.131,3.31,.151,indigo)
    if(!shell[j+1])break
    const [xx,zz]=shell[j+1],len=Math.hypot(xx-x,zz-z)
    const bay=group(lounge,Math.atan2(z-zz,xx-x),(z+zz)/2,(x+xx)/2)
    box(bay,0,26.605,0,len,3.31,.079,pane())
    for(const h of [25.136,27.66])box(bay,0,h,-.035,len,.073,.097,zinc)
  }
  doors(group(lounge,-Math.PI/2,0,shell[0][0]),landing,28.26-landing,doorWidth)
  for(const k of [-1,1]){
    box(lounge,k*3.0,28.816,0,.256,.352,9.46,indigo)
    beam(lounge,[k*3.0,28.86,4.632],[k*3.0,32.19,-5.953],.184,zinc)
    beam(lounge,[k*3.0,28.86,-4.632],[k*3.0,32.19,-6.661],.184,zinc)
  }
  const point=(t,s,y=0)=>[edge+t*reach,waterDeck+(landing-waterDeck)*t+y,s]
  const q=[point(0,1),point(1,1),point(1,-1),point(0,-1)]
  faces(pool,[...q,...q.map(([x,y,z])=>[x,y-.267,z])],
    [[0,1,2,3],[4,7,6,5],[0,4,5,1],[2,6,7,3],[0,3,7,4],[1,5,6,2]],cream)
  for(const k of [-1,1]){
    beam(pool,point(0,k,-.192),point(1,k,-.192),.115,indigo,.198)
    for(const y of [.368,.721,1.145])beam(pool,point(0,k,y),point(1,k,y),.059,silver)
    for(let j=1;j<=6;j++)beam(pool,point(j/6,k),point(j/6,k,1.158),.067,indigo)
  }
  // The car ramp has a tangent at each portal. Both heads use the
  // finished levels of their floors, including the upper topping.
  box(upper,40.4,20.893,12,7.38,3.746,7.6,indigo)
  box(upper,40.39,22.942,12,8.34,.352,7.6,silver)
  garage(group(upper,Math.PI/2,12,44.5),terrace,7.6,3.746)
  const bend=8.35,sweep=11.6,entry=12+2*bend-sweep,throat=garageX+sweep
  const arc=13+Math.PI*bend,turnAt=arc+57.5-throat
  const straight=turnAt+Math.PI*sweep*.5,total=straight+entry-7.5
  const R=(t,k,offset=0)=>{
    const d=t*total,easing=5
    const grade=u=>u<easing?u*u/(2*easing):u-.5*easing
    const gained=d<total/2?grade(d):total-easing-grade(total-d)
    const y=terrace+(32.531-terrace)*gained/(total-easing)+offset
    if(d<13)return [44.5+d,y,12-k]
    if(d<arc){
      const a=(d-13)/bend-Math.PI/2
      return [57.5+(bend+k)*Math.cos(a),y,12+bend+(bend+k)*Math.sin(a)]
    }
    if(d<turnAt)return [57.5-(d-arc),y,12+2*bend+k]
    if(d<straight){
      const a=(d-turnAt)/sweep+Math.PI/2
      return [throat+(sweep+k)*Math.cos(a),y,entry+(sweep+k)*Math.sin(a)]
    }
    return [garageX-k,y,7.5+total-d]
  }
  for(let i=0;i<72;i++){
    const a=i/72,b=(i+1)/72
    const v=[R(a,-2.57),R(a,2.57),R(b,2.57),R(b,-2.57),R(a,-2.57,-.54),R(a,2.57,-.54),R(b,2.57,-.54),R(b,-2.57,-.54)]
    faces(upper,v,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]],cement)
    for(const side of [-1,1]){
      const off=side*2.57
      beam(upper,R(a,off*.737,-.697),R(b,off*.737,-.697),.291,indigo,.277)
      beam(upper,R(a,off*.795,.014),R(b,off*.795,.014),.057,silver,.053)
      beam(upper,R(a,off,.13),R(b,off,.13),.29,cream)
      for(const h of [.52,.82,1.12])beam(upper,R(a,off,h),R(b,off,h),.066,side===1?vermilion:zinc)
      beam(upper,R(a,off,.04),R(a,off,1.15),.081,indigo)
    }
    if(i%9===0&&i>0){
      const [x,y,z]=R(a,0,-.54)
      const foot=i===63?terrace:i===9?18.981:0
      const plinth=i===9?.19:1.46
      cylinder(upper,x,(y+foot+plinth)*.5,z,.43,y-foot-plinth,indigo,16)
      cylinder(upper,x,foot+plinth*.5,z,.72,plinth,cement,16)
      turn(upper,x,y,z,[[.433,-1.457],[.474,-.912],[.871,-.346],[.914,-.093],[.9,.113]],zinc,18)
      beam(upper,R(a,-2.014,-.81),R(a,2.014,-.81),.623,indigo,.388)
    }
  }
  // Continue the recessed metal topping across the 140 mm slab nose.
  box(upper,garageX,32.4955,7.43,5.45,.071,.14,indigo)
  for(const k of [-1,1]){
    beam(upper,R(1,k*2.57),R(1,k*2.57,1.15),.081,indigo)
    for(const h of [.52,.82,1.12])beam(upper,R(1,k*2.57,h),[garageX-k*2.57,32.531+h,6.58],.066,k===1?vermilion:zinc)
  }
  // Both runs of handrail finish at the landing posts. Keep the stair
  // within the edge of the front terrace so the projecting flank is clear.
  stairs(lobby,7.31,3.98,4.2,24,6.83,cream)
  for(const k of [-1,1]){
    const x=k*3.51
    for(const y of [0,.493])beam(lobby,[x,5.239-y,3.808],[x,1.081-y,10.764],.091,y?zinc:indigo)
    for(let j=1;j<=12;j++)box(lobby,x,4.71-j*.342,3.808+j*.578,.068,1.14,.071,zinc)
  }
  return root
}
