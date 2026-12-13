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
        for(let p=0;p<n;p++){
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
        box(side,0,yy+room*.86,-.15,run,.082,.22,silver)
        box(side,0,yy+.61,-.23,run,.147,.49,indigo)
      }
    }
    const roofY=y+h-.019
    if(!top){
      for(const k of [-1,1]){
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
  bar(32,4,156,15,-4,2,.141,23,1,silver)
  bar(36,4,139,14,3,-1,-.062,14,1,cream,true)

  // The stair meets paired doors under a folded canopy cantilevered from
  // the first beam. Set the frame ahead of the recessed curtain wall.
  const lobby=group(base,0,10.05,-4.95)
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
  plan(lobby,[[-6.34,.07],[5.3,.07],[3.48,3.1],[-7.93,5.7]],7.88,.18,silver)
  beam(lobby,[-5.28,7.99,4.73],[-4,10.46,.08],.091,indigo)
  beam(lobby,[2.87,7.99,3],[3.5,10.46,.08],.091,indigo)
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
    for(let k=0;k<5;k++)box(core,0,20.68+k*2.57,3.93,5.88,.116,.16,zinc)
  }
  for(const [x,z,b,v] of [[-56,1,-49,12],[-22,-4,-15,-1],[10,6,21,3],[41,11,35,4],[53,4,48,-5]]){
    beam(root,[x,18.74,z],[b,32.22,v],.72,indigo,.67)
    beam(root,[x+.89,18.74,z],[b+.89,32.22,v],.177,vermilion)
  }
  // Club deck and suspended pool. The pool sits on steel cross-girders
  // with narrow hangers picked up at the next beam.
  plan(root,[[-59,6],[31,-6],[57,17],[33,20],[12,15],[-29,24]],18.41,.61,cream)
  const pool=group(root,.138,15.6,-17)
  stairs(group(pool,-Math.PI/2,0,-17.84),2.16,0,5.04,28,6.87,cream,19.02)
  for(const k of [-1,1]){
    beam(pool,[-24.6,20.21,k],[-17.84,25.07,k],.085,zinc)
    for(let i=0;i<14;i++)box(pool,-24.5+i*.509,19.57+i*.362,k,.053,1.09,.067,silver)
  }
  fitPool(pool,mat)
  for(const k of [-1,1]){
    box(pool,0,23.911,5.148*k,33.21,.329,2.16,cream)
    box(pool,16.861*k,23.911,0,2.196,.329,12.401,cream)
    balustrade(pool,0,24.066,6.088*k,35.76)
    const end=group(pool,k*Math.PI*.5,0,k*17.892)
    for(const q of [-1,1])balustrade(end,q*3.551,24.066,0,4.967)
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
  const lounge=group(root,-.27,7.92,11.5)
  cylinder(lounge,0,26.61,0,5.12,3.34,glass[2],32).scale.x=1.84
  for(const y of [24.76,28.45])cylinder(lounge,0,y,0,5.62,.38,y<27?indigo:vermilion,36).scale.x=1.93
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16
    box(lounge,9.44*Math.cos(a),26.59,5.11*Math.sin(a),.13,3.75,.16,indigo)
    if(j%8===0)beam(lounge,[9.11*Math.cos(a),28.22,5.05*Math.sin(a)],[8*Math.cos(a),32.21,-6],.15,zinc)
  }
  // A slender bridge reaches the circular lounge from the pool terrace.
  const point=(t,s,y=0)=>[.673+2.771*t+.939*s,24.079+.864*t+y,13.311-7.589*t+.343*s]
  const q=[point(0,1),point(1,1),point(1,-1),point(0,-1)]
  faces(root,[...q,...q.map(([x,y,z])=>[x,y-.267,z])],
    [[0,1,2,3],[4,7,6,5],[0,4,5,1],[2,6,7,3],[0,3,7,4],[1,5,6,2]],cream)
  for(const k of [-1,1])beam(root,point(0,k,-.192),point(1,k,-.192),.115,indigo,.198)
  for(const k of [-1,1]){
    for(const y of [.368,.721,1.047])beam(root,point(0,k,y),point(1,k,y),.059,silver)
    for(let j=0;j<=7;j++)beam(root,point(j/7,k),point(j/7,k,1.086),.067,indigo)
  }
  // A continuous swept car ramp in the gap curves into the upper floors.
  const R=(t,k,offset=0)=>{
    const a=t*Math.PI*1.215-.94
    return [35+(19.6+k)*Math.cos(a),19.18+t*13.17+offset,4.5+(19.6+k)*Math.sin(a)-5*Math.max(0,(t-.76)/.24)**2]
  }
  for(let i=0;i<72;i++){
    const a=i/72,b=(i+1)/72
    const v=[R(a,-2.57),R(a,2.57),R(b,2.57),R(b,-2.57),R(a,-2.57,-.54),R(a,2.57,-.54),R(b,2.57,-.54),R(b,-2.57,-.54)]
    faces(root,v,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]],cement)
    for(const side of [-1,1]){
      const off=side*2.57
      beam(root,R(a,off*.737,-.697),R(b,off*.737,-.697),.291,indigo,.277)
      beam(root,R(a,off*.795,.014),R(b,off*.795,.014),.057,silver,.053)
      beam(root,R(a,off,.13),R(b,off,.13),.29,cream)
      for(const h of [.52,.82,1.12])beam(root,R(a,off,h),R(b,off,h),.066,side===1?vermilion:zinc)
      beam(root,R(a,off,.04),R(a,off,1.15),.081,indigo)
    }
    if(i%9===0){
      const [x,y,z]=R(a,0,-.54)
      cylinder(root,x,(y+1.46)*.5,z,.43,y-1.46,indigo,12)
      cylinder(root,x,.73,z,.72,1.46,cement,12)
      turn(root,x,y,z,[[.433,-1.457],[.474,-.912],[.871,-.346],[.914,-.093],[.9,.113]],zinc,18)
      beam(root,R(a,-2.014,-.81),R(a,2.014,-.81),.623,indigo,.388)
    }
  }
  // Both runs of handrail finish at the landing posts. Keep the stair
  // within the edge of the front terrace so the projecting flank is clear.
  stairs(lobby,7.31,3.98,4.194,24,6.83,cream)
  for(const k of [-1,1]){
    const x=k*3.51
    for(const y of [0,.493])beam(lobby,[x,5.239-y,3.808],[x,1.081-y,10.764],.091,y?zinc:indigo)
    for(let j=1;j<=12;j++)box(lobby,x,4.71-j*.342,3.808+j*.578,.068,1.14,.071,zinc)
  }
  return root
}
