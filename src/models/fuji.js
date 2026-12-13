// Tange's memorial hall and the converging wings of its principal court.
// No motorway, landscape, separate entrance court or outlying buildings.
import {fujiDetails} from './fujiDetail.js'
import {studio} from './visions.js'

export function build({mat}){
  const {root,box,paint,copper,granite,limestone,bronze,chamfer,rand,shine,concrete,ashlar,wood,marble,cylinder,group,panel,frame,beam}=studio(mat,1942)
  const {stairs,pavement,copperRoof}=fujiDetails(mat)
  const ivory=concrete(0xcdc6b7),lime=concrete(0xbcb6a9),warm=ashlar(0xafa695),grey=paint(0x8d897e),tread=marble(0xc0b8a9)
  const roof=copper(0x52605d),ridge=copper(0x343d38),seam=copper(0x72817b)
  const door=wood(0x723c2e),vermilion=wood(0x8b422c),shadow=paint(0x282828),glass=shine(0x374747)
  const brass=bronze(0xc29058)
  function plinth(back,front,lo,h,m,margin){
    const points=[[-back,0],[back,0],[front,146],[-front,146]]
    const slab=panel(root,0,lo+h,-73,points.map(([x,z])=>[x+Math.sign(x)*margin,z]),h,m,0)
    slab.rotation.x=Math.PI/2
  }
  plinth(92,52,0,1.17,grey,.36)
  plinth(92,52,1.17,.34,lime,.51)
  plinth(92,52,1.51,.91,warm,0)
  plinth(92,52,2.42,.28,granite(0x88837a),.18)
  stairs(root,61,73,2.73,16,7.52)
  // Pavement in metres. Stone slabs stop at real expansion joints. The
  // centre walk and side courts meet over a recessed, two-part drain.
  const flags=[0xccc5b6,0xcfc8bb,0xd4cbbc,0xd0c9bc,0xd2cab9].map(limestone)
  const graniteFlags=[0xbab2a3,0xb6af9e,0xbdb4a6,0xb9b0a3].map(granite)
  const flag=course=>course[Math.floor(rand()*course.length)]
  const rows=48,run=81.5/rows
  for(let row=0;row<rows;row++){
    const z=-8.5+run*(row+.5)
    for(let j=0;j<21;j++)pavement(root,(j-10)*1.64,2.733,z,1.64,run,flag(flags))
    for(const s of [-1,1]){
      box(root,s*17.401,2.706,z,.318,.049,run-.018,tread)
      box(root,s*18.113,2.706,z,.313,.049,run-.018,tread)
      // The final half-bay runs under the paving of the two galleries.
      for(let i=0;i<24;i++){
        const x=19.22+1.88*i
        if(x>61.96-z*40/146)break
        pavement(root,s*x,2.728,z,1.88,run,flag(graniteFlags))
      }
    }
  }
  for(const s of [-1,1]){
    const x=17.757*s
    box(root,x,2.694,32.25,.408,.018,81.5,ridge)
    for(const side of [-1,1]){
      box(root,x+side*.179,2.724,32.25,.041,.038,81.5,seam)
      box(root,x+side*.059,2.713,32.25,.013,.027,81.5,ridge)
    }
    for(let i=0;i<764;i++)box(root,x,2.724,-8.446+i*.10666,.325,.027,.037,seam)
  }
  // The colonnades have both an open face towards the court and a screened
  // outer face. Their narrower ends frame the steps to the forecourt.
  for(const k of [-1,1]){
    const a=Math.atan(40/146)
    const gallery=group(root,-k*a,0,k*65.9)
    const L=145.5
    for(const [w,y,h,m] of [[10,3,.6,grey],[10.66,3.5,.39,ivory],[9.8,12.03,.75,grey],
      [10.5,12.79,.86,ivory],[11.79,13.34,.36,ridge],[10.34,13.76,.47,lime]]){
      box(gallery,0,y,0,w,h,L,m)
    }
    for(let i=0;i<27;i++){
      const z=(i-13)*5.53
      for(const s of [-1,1]){
        const x=s*3.96
        chamfer(gallery,x,3.65,z,.968,1.241,[[0,1],[.721,1],[7.28,.926],[7.572,1.145],[7.706,1.163]],ivory,.078)
        box(gallery,x,11.52,z,1.26,.43,1.51,lime)
        box(gallery,x,11.216,z,1.18,.155,1.461,tread)
        for(const side of [-1,1]){
          box(gallery,x,11.443,z+side*.86,.889,.263,.41,grey)
          beam(gallery,[x,10.61,z+side*.48],[x,11.44,z+side*1.592],.41,ivory,.283)
        }
      }
      box(gallery,0,11.63,z,10.1,.75,1.21,warm)
      if(i<26){
        box(gallery,k*4.11,6.87,z+2.76,.31,6.47,4.44,lime)
        box(gallery,k*4.109,10.102,z+2.76,.61,.144,4.487,tread)
        for(let j=1;j<4;j++)box(gallery,k*4.109,3.807+j*1.568,z+2.76,.402,.047,4.49,grey)
        for(let j=1;j<6;j++)box(gallery,k*4.16,10.95,z+j*.91,.35,1.89,.18,grey)
      }
    }
    // The slabs have a recessed fascia, a thin cap and a return at the front.
    for(const s of [-1,1]){
      box(gallery,s*5.16,13.95,0,.24,.41,L,grey)
      box(gallery,s*5.16,14.16,0,.4,.098,L,ridge)
      box(gallery,s*4.56,8.1,0,.21,.31,L,grey)
      box(gallery,s*4.5,11.86,0,.38,.31,L,seam)
      for(let i=0;i<27;i++){
        const z=(i-13)*5.53
        for(const y of [3.97,4.31,11.1])box(gallery,s*3.96,y,z,1.061,.129,1.42,grey)
        for(let j=-1;j<=1;j+=2)box(gallery,s*4.44,7.72,z+j*.48,.1,6.74,.117,grey)
        box(gallery,s*4.89,13.2,z,.74,1.41,.12,grey)
      }
    }
    for(const n of [-1,1]){
      box(gallery,0,8.12,n*(L*.5-.74),9.45,8.95,.71,lime)
      for(let i=-10;i<=10;i++)box(gallery,i*.414,7.81,n*(L*.5-.31),.15,8.29,.25,grey)
      box(gallery,0,7.84,n*(L*.5-.55),8.32,7.94,.36,ridge)
    }
    for(let i=1;i<58;i++)box(gallery,0,14,-L/2+i*2.5,10.27,.049,.078,grey)
    const ret=group(root,0,70.39,k*38)
    for(const [y,w,h,d,m] of [[3.01,15,.62,8,grey],[3.49,15.7,.38,8.4,lime],[11.81,15,.72,8,lime],[12.78,15,1.21,8.5,ivory],[13.44,15.46,.31,9.1,ridge],[13.79,15,.41,8,lime]])
      box(ret,0,y,0,w,h,d,m)
    for(let j=-1;j<=1;j++)for(const q of [-1,1]){
      box(ret,j*5.7,7.61,q*3,1.31,8.22,.99,ivory)
      box(ret,j*5.7,11.41,q*3,1.71,.38,1.58,grey)
    }
  }
  const hall=group(root,0,-40)
  for(const [width,depth,y,h,m] of [[127,63,3.01,.62,warm],[125,62,4.68,2.72,lime],
    [126,62.5,6.32,.56,ivory],[115,56,7.41,1.62,grey],[116,57,8.44,.44,ivory]]){
    box(hall,0,y,0,width,h,depth,m)
  }
  stairs(hall,68,31.25,3.9,21,9.76,2.7)
  stairs(hall,54,28.5,2.06,11,2.75,6.6)
  for(const k of [-1,1]){
    box(hall,k*35,4.91,36.11,2,4.42,9.73,lime)
    box(hall,k*35,7.34,36.11,2.31,.43,9.84,ivory)
  }
  // Front elevation, Kenchiku-zasshi (December 1942). The great roof
  // occupies roughly three quarters of the height of the central building.
  box(hall,0,10.88,0,84.96,4.44,36,glass)
  box(hall,0,13.16,0,95.3,.71,53.42,grey)
  for(const k of [-1,1]){
    const end=group(hall,k*Math.PI/2,0,k*42.5)
    box(end,0,10.89,0,36,4.46,.59,lime)
    panel(end,0,13.34,-.67,[[-26.4,0],[0,30.31],[26.4,0]],1.51,grey,0)
    for(let j=-39;j<=39;j++){
      const h=29.99-Math.abs(j)*.73
      box(end,j*.63,13.36+h*.5,.89,.42,h,.32,lime)
    }
    for(const s of [-1,1]){
      beam(end,[0,43.79,1.3],[s*26.49,13.47,1.3],1.17,ivory,.82)
      beam(end,[0,40.41,1.4],[s*23.13,13.47,1.4],.52,warm,.63)
      box(end,s*15.7,10.9,1.02,1.94,4.48,1.89,ivory)
    }
    box(end,0,13.44,.94,52.44,1.21,1.59,ivory)
    box(end,0,12.91,1.19,47.43,.58,1.28,grey)
    box(end,0,25.96,1.39,2.17,34.61,2.04,ivory)
    for(let j=0;j<5;j++){
      const y=16.96+j*4.91
      box(end,0,y,1.68,(43.7-y)*1.68,.41,1.52,warm)
    }
  }
  for(const k of [-1,1]){
    const face=group(hall,k===1?0:Math.PI)
    for(let i=-8;i<=8;i++){
      const x=i*5
      frame(face,x,10.81,18.16,4.97,4.22,.2,.33,ridge)
      for(let j=-6;j<=6;j++)box(face,x+j*.357,10.89,18.23,.077,4.15,.26,ivory)
      if(Math.abs(i)<=2){
        box(face,x,10.7,18.46,4.94,4.1,.31,shadow)
        for(const q of [-1,1]){
          box(face,x+q*1.18,10.59,18.69,2.25,3.86,.27,door)
          frame(face,x+q*1.18,10.63,18.84,2.12,3.74,.117,.13,vermilion)
          const px=x+q*1.18
          box(face,px,11.813,18.912,1.893,.986,.05,glass)
          for(let l=-3;l<=3;l++)box(face,px+l*.259,10.077,18.912,.245,2.312,.05,l%2?door:vermilion)
          box(face,px,11.24,18.933,2.056,.156,.121,vermilion)
          box(face,px,8.892,18.919,2.161,.211,.135,brass)
          box(face,x+q*.32,10.32,18.945,.167,1.382,.062,brass)
          cylinder(face,x+q*.32,10.32,19.144,.049,1.33,brass,14)
          for(const y of [9.71,10.97])cylinder(face,x+q*.32,y,19.028,.078,.267,brass,12).rotation.x=Math.PI/2
          for(const y of [9.04,10.462,12.223]){
            box(face,x+q*2.151,y,18.943,.326,.126,.107,ridge)
            cylinder(face,x+q*2.257,y,19.035,.042,.283,brass,8)
          }
          for(let c=0;c<7;c++)box(face,x+q*(.39+c*.257),11.81,18.9,.063,.92,.23,vermilion)

        }
      }
    }
    for(let j=-4;j<=4;j++){
      const x=j*9.8
      box(face,x,10.85,20.92,1.24,4.38,1.61,ivory)
      box(face,x,12.59,21.1,1.56,.42,6.48,warm)
      box(face,x,12.23,20.94,1.48,.32,2.07,lime)
      box(face,x,8.84,20.94,1.61,.36,1.96,tread)
      for(const q of [-1,1])box(face,x+q*.55,10.59,21.78,.11,3.23,.19,grey)
    }
    box(face,0,12.81,20.83,94.24,.55,2.39,lime)
    box(face,0,12.59,18.87,86.06,.38,1.7,vermilion)
    for(let i=-44;i<=44;i++)
      box(face,i*1.078,12.88,23.11,.23,.52,7.61,grey)

    const a=Math.atan(30.65/27),l=Math.hypot(27,30.65)
    const plane=group(face,0,13.5)
    plane.rotation.x=a
    plane.position.y=28.655
    box(plane,0,0,0,98,.967,l,roof)
    copperRoof(plane,l,roof)
    box(face,0,13.21,27.096,99,.571,.878,ridge)
    box(face,0,13.031,27.562,99,.077,.157,seam)
    // Copper-clad projecting roof lights with sill and lining, nine per slope.
    for(let i=-4;i<=4;i++){
      const x=i*8.8
      box(face,x,39.82,4.47,3.53,2.8,3.16,grey)
      box(face,x,41.35,4.24,4.12,.31,4.53,seam)
      box(face,x,39.84,6.11,3.14,2.63,.21,glass)
      frame(face,x,39.84,6.36,3.61,2.88,.29,.71,ridge)
      for(let j=-2;j<=2;j++)box(face,x+j*.5,39.85,6.27,.064,2.61,.23,grey)
      box(face,x,38.31,6.31,3.86,.11,1.26,seam)
      box(face,x,38.231,6.897,3.912,.131,.114,ridge)
      box(face,x,41.302,6.572,4.122,.177,.119,ridge)
      for(const q of [-1,1]){
        box(face,x+q*1.809,39.808,6.011,.102,2.849,1.511,roof)
        box(face,x+q*1.759,40.866,4.962,.126,.137,3.578,seam)
        box(face,x+q*1.866,39.952,5.78,.073,2.356,.087,seam)
      }
      for(let j=-3;j<=3;j++)
        box(face,x+j*.602,41.534,4.47,.067,.093,4.081,roof)
      frame(face,x,39.84,6.537,3.094,2.394,.074,.452,seam)
      for(const y of [38.969,40.756])box(face,x,y,6.377,3.171,.057,.209,ridge)
    }
  }
  box(hall,0,44.36,0,99.6,1.28,1.83,ridge)
  for(let i=-44;i<=44;i++)box(hall,i*1.114,44.24,0,.092,1.44,1.91,seam)
  return root
}
