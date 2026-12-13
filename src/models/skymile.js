// Malott, Hiei, Werner and Robertson. NEXT Tokyo 2045, figs. 7–8.
// Every 320 m, a second set of three legs enters on the opposite faces of
// the hexagon. The clear spans between successive lobbies are open to sky.
import {studio,tau} from './visions.js'

export function build({mat}){
  const {root,around,beam,box,cylinder,metal,concrete,shine,group,frame,rand,bronze,iron}=studio(mat,2045)
  const skin=[0x617e8d,0x446070,0x7d9399,0x66818b,0x9aadb0,0x586f79].map(shine)
  const seal=metal(0x262f34),polished=metal(0xb4babc)
  // Let the shader place recesses and shade rollers inside the actual
  // window bays. UV units are bays and floors, including the hopper lights.
  function curtain(g,x,y,z,w,h,d,u,v,s,t,tint){
    const part=box(g,x,y,z,w,h,d,mat('curtain',tint.color.getHex(),1))
    const geom=part.geometry=part.geometry.clone()
    geom.userData.metric=true
    const uv=geom.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,u+s*uv.getX(j),v+t*uv.getY(j))
  }
  const alloy=metal(0xafb7b7),steel=metal(0x74858d),frameMetal=metal(0x5a686b)
  const white=concrete(0xc8cac5),slab=concrete(0x8a9397),cement=concrete(0xb1b3ad)
  const crown=metal(0xd4d6d2),shadow=iron(0x353e42),copper=bronze(0x97836c)
  const step=320
  const radius=[65,56,46,36,26]
  const widths=[45,37,32,25,17],depths=[24,22,19,16,12]
  const top=[[405,382,366],[691,736,712],[1034,1002,1060],[1357,1316,1332],[1600,1631,1700]]
  const foot=[[0,0,0],[273,246,285],[589,575,607],[898,925,913],[1242,1210,1234]]
  // A structural connection through each overlap, with transfer floor glazing
  // set back between edge beams. The floors represent whole multi-storey lobbies.
  function lobby(y,r,depth,n){
    const floor=depth/n
    cylinder(root,0,y,0,r,depth,skin[1],6).rotation.y=Math.PI/6
    for(let i=0;i<=n;i++)cylinder(root,0,y-depth*.5+i*floor,0,r+.41,.61,i%3?steel:white,6).rotation.y=Math.PI/6
    around(root,6,r*Math.cos(Math.PI/6),g=>{
      const count=Math.ceil(r/3.8)
      for(let i=0;i<=count;i++){
        const x=r*(i/count-.5)
        box(g,x,y,.19,.35,depth,.44,i%3===0?white:alloy)
        if(i<count)box(g,x+.5*r/count,y,.084,.113,depth,.185,frameMetal)
        if(i%3===0&&i+3<=count){
          for(const k of [-1,1]){
            beam(g,[x,y+k*depth*.49,.44],[x+r*3/count,y-k*depth*.49,.44],.59,steel)
            beam(g,[x,y+k*depth*.49,.763],[x+r*3/count,y-k*depth*.49,.763],.353,crown,.097)
          }
          const u=x+r*1.5/count
          box(g,u,y,.714,1.351,1.351,.416,frameMetal).rotation.z=Math.PI/4
          box(g,u,y,.943,.839,.839,.199,alloy).rotation.z=Math.PI/4
          cylinder(g,u,y,1.082,.287,.253,copper,10).rotation.x=Math.PI/2
        }
      }
      box(g,0,y-depth*.5+.97,.09,r,.78,.63,copper)
      for(let i=0;i<n;i++)box(g,0,y-depth*.5+floor*(i+.78),.171,r,.135,.352,alloy)
      for(const k of [-1,1]){
        box(g,0,y+k*(depth*.5-.34),.382,r,.149,.267,shadow)
        box(g,0,y+k*(depth*.5-.63),.361,r,.247,.356,alloy)
      }
    })
  }
  lobby(10.8,71,20.95,4)
  for(let i=1;i<5;i++)lobby(step*i,(radius[i]+radius[i-1])*.57,38,8)
  lobby(1588,28.4,22,5)
  function ground(g,w,d){
    const z=d*.5
    box(g,0,5.38,z+.3,26,10.76,1.98,shadow)
    for(const k of [-1,1]){
      for(let j=0;j<5;j++){
        const x=k*(1.17+2.45*j)
        box(g,x,4.88,z+1.35,2.33,9.67,.19,skin[j])
        frame(g,x,4.85,z+1.52,2.42,9.59,.14,.16,alloy)
        frame(g,x,1.66,z+1.67,2.36,3.32,.11,.24,steel)
        box(g,x,1.69,z+1.54,.09,3.25,.22,crown)
        box(g,x,.212,z+1.515,2.304,.211,.132,frameMetal)
        for(const t of [1.337,1.474])box(g,x,t,z+1.482,2.19,.058,.107,alloy)
        box(g,x,3.462,z+1.674,2.289,.315,.271,shadow)
        box(g,x,3.488,z+1.838,1.592,.082,.044,alloy)
        for(const q of [-1,1]){
          for(const h of [.514,2.69])cylinder(g,x+q*1.045,h,z+1.648,.041,.279,copper,10)
          cylinder(g,x+q*.21,1.49,z+1.72,.036,.82,alloy,10)
          for(const y of [1.19,1.79])
            cylinder(g,x+q*.21,y,z+1.58,.028,.291,steel,10).rotation.x=Math.PI/2
        }
      }
      for(let j=0;j<3;j++)box(g,k*(13+j*3.88),5.72,z+.76,.76,11.44,1.61,white)
      for(let j=0;j<2;j++){
        const x=k*(13.81+j*4.16)
        box(g,x,3.68,z+3.9,.73,7.36,.79,slab)
        beam(g,[x,4.71,z+3.9],[x,7.27,z+7.37],.44,alloy)
      }
    }
    box(g,0,7.61,z+3.95,w-.98,.79,8.64,alloy)
    box(g,0,7.39,z+4.21,w-.57,.23,8.52,shadow)
    box(g,0,7.647,z+8.258,w-.84,.439,.189,frameMetal)
    box(g,0,7.49,z+8.369,w-.791,.076,.116,copper)
    box(g,0,8.065,z+8.259,w-.537,.103,.424,crown)
    box(g,0,7.135,z+8.356,w-.553,.237,.276,alloy)
    for(let i=-18;i<=18;i++){
      box(g,i*1.22,7.17,z+4.17,.27,.26,8.52,crown)
      box(g,i*1.22,7.731,z+8.388,.081,.537,.131,steel)
      if(i%2===0)for(let j=0;j<3;j++){
        const t=z+2.14+j*2.448
        cylinder(g,i*1.22+.487,7.192,t,.178,.222,frameMetal,12)
        cylinder(g,i*1.22+.487,7.071,t,.137,.065,crown,12)
      }
    }
    for(let i=-12;i<=12;i++){
      if(Math.abs(i)<2)continue
      const x=i*1.81
      cylinder(g,x,.045,z+7.37,.19,.09,frameMetal,16)
      cylinder(g,x,.386,z+7.37,.122,.62,steel,16,.106)
      cylinder(g,x,.695,z+7.37,.11,.06,alloy,16)
      cylinder(g,x,.75,z+7.37,.11,.05,frameMetal,16)
      cylinder(g,x,.79,z+7.37,.104,.033,crown,16,.066)
    }
  }
  for(let zone=0;zone<5;zone++){
    const r=radius[zone],w=widths[zone],d=depths[zone],half=d*.5
    around(root,3,r,(g,leg)=>{
      const lo=foot[zone][leg],hi=top[zone][leg]
      const high=hi-lo,mid=(lo+hi)*.5
      const count=Math.min(90,Math.ceil(high/(4.61+leg*.1)))
      const span=high/count,across=Math.max(6,Math.round(w/3.38))
      // A central service spine leaves the inner-face bracing exposed.
      box(g,0,mid-.64,0,w-2,high-1.28,d-2.4,slab)
      for(const sign of [-1,1]){
        const face=group(g,sign>0?0:Math.PI)
        curtain(face,0,mid,half-.67,w-.91,high,1.16,across*.455/w,0,across*(w-.91)/w,count,skin[(zone+leg+(sign<0?1:0))%4])
        for(let j=0;j<count;j++){
          const y=lo+span*j
          const transfer=j%9===0
          box(face,0,y+.36,half+.038,w-.62,.72,transfer?.72:.29,transfer?alloy:steel)
          // Slab cover and wedge gasket project beyond the vision panel.
          box(face,0,y+.713,half+.206,w-.797,.139,.171,alloy)
          if(transfer){
            box(face,0,y+1,half+.085,w-.89,.41,.53,shadow)
            for(let i=0;i<across;i+=2){
              const x=w*((i+.53)/across-.5)
              box(face,x,y+1.822,half+.396,.152,2.375,.362,frameMetal)
              box(face,x,y+.936,half+.49,.36,.245,.326,steel)
              for(const h of [1.61,2.11,2.61]){
                box(face,x,y+h,half+.53,.21,.259,.125,seal)
                cylinder(face,x,y+h,half+.616,.061,.065,polished,12).rotation.x=Math.PI/2
              }
              beam(face,[x,y+.88,half+.647],[x,y+2.742,half+.173],.151,alloy)
            }
            for(const q of [1.61,2.11,2.61]){
              box(face,0,y+q,half+.19,w-.95,.19,.46,alloy)
              box(face,0,y+q+.102,half+.20,w-.93,.045,.501,polished)
              box(face,0,y+q-.108,half+.371,w-.936,.031,.096,seal)
            }
          }
          // A matrix of alternating recessed bays across the outward façade.
          if(sign>0&&!transfer){
            const module=w/across
            for(let k=j%3;k<across;k+=3){
              const x=-w*.5+(k+.5)*module
              curtain(face,x,y+span*.56,half+.051,module-.11,span*.79,.13,k+.055/module,j+.165,1-.11/module,.79,skin[Math.floor(rand()*6)])
              for(const s of [-1,1])box(face,x+s*(module/2-.131),y+span*.56,half+.129,.062,span*.791,.101,seal)
              // Upper hopper lights within the secondary division.
              box(face,x,y+span*.786,half+.12,module-.172,.096,.184,steel)
              if((j+k)%5===0)box(face,x,y+span*.876,half+.156,module-.293,span*.153,.138,skin[2]).rotation.x=-.151
            }
          }
        }
        for(let i=1;i<across;i++){
          const x=w*(i/across-.5)
          box(face,x,mid,half+.13,.19,high,.47,i%3===0?alloy:frameMetal)
          box(face,x,mid,half+.369,.123,high,.045,polished)
          for(const s of [-1,1])box(face,x+s*.113,mid,half+.112,.059,high,.212,seal)
          if(sign>0)box(face,x+w/across*.5,mid,half+.19,.103,high,.19,steel)
          if(i%3===0)box(face,x,mid,half+.434,.082,high,.158,crown)
        }
        for(const k of [-1,1]){
          box(face,k*(w/2-.495),mid,half+.156,.631,high,.441,crown)
          box(face,k*(w/2-.833),mid,half+.237,.067,high,.537,steel)
          box(face,k*(w/2-.341),mid,half+.396,.107,high,.091,frameMetal)
        }
        if(sign<0){
          const n=Math.round(high/32)
          for(let i=0;i<n;i++){
            const y0=lo+high*i/n,y1=y0+high/n
            for(const k of [-1,1]){
              beam(face,[k*(w/2-1.95),y0+1,half+.94],[-k*(w/2-1.95),y1-1,half+.94],1.73,cement,1.32)
              box(face,k*(w/2-1.95),y0+1.66,half+.92,2.72,3.31,2.49,alloy)
            }
            box(face,0,y0+1,half+.98,w-.74,1.26,1.97,cement)
            box(face,0,(y0+y1)*.5,half+1.677,2.611,2.674,.755,alloy).rotation.z=Math.PI/4
            cylinder(face,0,(y0+y1)*.5,half+2.108,.751,.234,frameMetal,12).rotation.x=Math.PI/2
          }
        }
        const side=group(g,sign*Math.PI/2,0,sign*w/2)
        box(side,0,mid,-.59,d,high,1.33,white)
        box(side,-sign*d*.15,mid,.169,d*.43,high,.38,skin[1])
        const sideBays=Math.max(3,Math.round(d*.43/1.793))
        for(let j=0;j<=sideBays;j++){
          const x=-sign*d*.15+d*.43*(j/sideBays-.5)
          box(side,x,mid,.415,.124,high,.243,j%sideBays?steel:crown)
        }
        for(const k of [-1,1]){
          box(side,sign*d*.267+k*d*.086,mid,.163,.196,high,.264,crown)
          box(side,sign*d*.267+k*d*.086,mid,.31,.072,high,.086,alloy)
        }
        for(const k of [-1,1]){
          box(side,k*(half-.59),mid,.16,1.22,high,.43,crown)
          box(side,k*(half-.59),mid,.51,.21,high,.37,steel)
        }
        for(let j=0;j<count;j++){
          const y=lo+(j+.5)*span
          box(side,-sign*d*.15,y,.39,d*.46,.53,.37,alloy)
          if(j%3===0){
            const x=sign*d*.267
            box(side,x,y,.108,d*.16,span*.72,.24,skin[0])
            box(side,x,y,.285,.091,span*.72,.119,steel)
            for(const k of [-1,1])box(side,x,y+k*span*.36,.237,d*.165,.124,.327,frameMetal)
          }
        }
      }
      // Open truss end at each hand-off and the staggered top screens.
      // The coping takes the full architectural height. Inset maintenance
      // decks and louvred shafts leave an open parapet around the roof.
      box(g,0,hi-1.09,0,w+.98,.51,d+1.21,steel)
      box(g,0,hi-.73,0,w-.31,.33,d-.56,frameMetal)
      for(const sign of [-1,1]){
        box(g,0,hi-.55,sign*(d*.5+.31),w+1.05,1.1,.47,crown)
        box(g,sign*(w*.5+.32),hi-.55,0,.41,1.1,d+.93,crown)
        box(g,sign*w*.241,hi-.48,0,w*.28,.29,d*.62,shadow)
        for(let j=-6;j<=6;j++)
          box(g,sign*w*.241,hi-.23,j*d*.044,w*.28,.18,d*.019,alloy)
      }
      for(const k of [-1,1])box(g,k*(w*.5-2.1),hi-.11,0,.2,.16,d-.33,alloy)
      for(let i=0;i<7;i++)box(g,0,hi-.47,-d*.34+i*d*.11,w*.12,.58,d*.08,cement)
      if(zone>0){
        box(g,0,lo+.44,0,w+.39,.88,d+.38,slab)
        box(g,0,lo+.164,0,w+.694,.378,d+.57,frameMetal)
        for(let j=-4;j<=4;j++){
          box(g,j*w*.11,lo+.062,0,.198,.38,d-.29,alloy)
          for(const side of [-1,1])box(g,j*w*.11,lo-.035,side*d*.361,.78,.263,.834,steel)
        }
        const link=step*zone
        beam(g,[0,lo+1,-half+.5],[0,link-1,-half-7],2.83,crown,2.11)
      }else ground(g,w,d)
      for(const k of [-1,1]){
        box(g,k*(w*.5-1.74),hi-2.11,0,.6,4.22,d-.27,crown)
        for(let i=0;i<7;i++)box(g,k*(w*.5-1.74),hi-4.5-i*.47,0,.87,.21,d-.59,alloy)
      }
    },zone%2?tau/6:0)
  }
  return root
}
