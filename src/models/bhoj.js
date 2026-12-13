// Conjectural Bhumija reading of the unbuilt outer temple at Bhojpur.
// Four uninterrupted latas rise between banks of miniature spires.
import {carvings} from './paramara.js'
import {studio,tau} from './visions.js'

export function build({mat}){
  const {root,paint,gilt,ashlar,wood,turn,chamfer,bronze:alloy,mesh,faces,frame,around,stairs,group,box,panel,cylinder,beam,ball,stack,rand}=studio(mat,1050)
  const bands=[0xad7d5e,0xab7656,0xaa7459,0xbb8762,0xb6886a,0xb07d59].map(paint)
  const sandstone=()=>bands[Math.floor(rand()*bands.length)]
  const sun=paint(0xd3a078),light=paint(0xc49370),rust=paint(0x895940),red=ashlar(0x99694e)
  const umber=paint(0x663921),black=paint(0x311c17),ochre=paint(0xab7e58),gold=gilt(0xc48d46),bronze=alloy(0x845937),teak=wood(0x5a392a)
  const square=(g,w,y,h,m)=>box(g,0,y+h/2,0,w,h,w,m)
  function terrace(y,w,h,m,projection){
    square(root,w,y,h,m)
    around(root,4,w/2,(g,face)=>{
      box(g,0,y+h*.5,projection*.29,w*.61,h,projection*.68,m)
      if(face===0&&y<9&&h<2){
        const width=w*.135-3.55
        for(const k of [-1,1])box(g,k*(3.55+width/2),y+h*.5,projection*.77,width,h,projection*.58,m)
      }else box(g,0,y+h*.5,projection*.77,w*.27,h,projection*.58,m)
    })
  }
  square(root,54,0,.65,rust)
  square(root,53,.65,3.12,red)
  square(root,54,3.77,.64,light)
  for(let j=0;j<10;j++){
    const w=52-j*.5
    box(root,0,4.41+.12*j,0,w,.19,w,sandstone())
  }
  stairs(root,13.2,24.7,5.57,28,13.6,light)
  box(root,0,4.81,24.18,15.61,1.52,1.06,ochre)
  for(const k of [-1,1]){
    const h=group(root,0,0,k*7.3)
    panel(h,.61,0,0,[[24.7,0],[38.3,0],[38.3,.63],[24.7,6.21]],1.22,rust,0).rotation.y=-Math.PI/2
    beam(h,[0,6.24,24.7],[0,.65,38.3],1.31,sun,.46)
  }

  const {relief,pier,petals,crest,shaft,tablet,jamb}=carvings(mat)
  // Looping gavaksha and split leaf mouldings. See Hardy, figs. 33–35.
  const paired=lines=>[-1,1].flatMap(k=>lines.map(line=>line.map(([x,y,r])=>[x*k,y,r])))
  const arch=paired([[[.31,.05,.072],[.373,.32,.096],[.324,.617,.096],[.212,.773,.09],[.058,.888,.091],[0,1.09,.041]],
    [[.385,.441,.067],[.617,.747,.084],[.88,.747,.128],[.68,.584,.049],[.619,.394,.087],[.692,.244,.045]]])
  const pipal=paired([[[.04,.02,.058],[.168,.32,.082],[.304,.61,.091],[.273,.789,.074],[.04,.93,.094],[0,1.12,.035]],
    [[.412,.044,.11],[.42,.271,.093],[.68,.553,.13],[.706,.714,.075],[.585,.854,.09],[.475,.749,.057]],
    [[.124,.46,.043],[.084,.607,.061],[.134,.716,.063]]])
  const curl=paired([[[.06,.116,.082],[.374,.18,.081],[.563,.342,.091],[.608,.627,.108],
    [.803,.821,.091],[.897,.693,.083],[.871,.501,.048],[.754,.462,.057]]])
  function lotus(g,x,y,z,r,n=12){
    petals(g,x,y,z,r,n,light)
    if(r>1){
      turn(g,x,y,z,[[.66,0],[.668,.68],[.624,.779],[.625,.89],[.53,.984],[.357,1.03],[.102,1.08],[.001,1.09]],ochre,32).rotation.x=Math.PI/2
      for(let i=0;i<20;i++){
        const a=(i+.5)*tau/20
        const p=group(g,0,z-.021)
        p.position.y=y
        p.rotation.z=a
        relief(p,0,r*.714,-.029,.4,.822,pipal,sun,1.3,1)
      }
      petals(g,x,y,z+1.062,.374,9,sun)
      ball(g,0,y,z+1.089,.083,light,9)
      for(let i=0;i<18;i++)ball(g,.453*Math.sin(i*tau/18),y+.453*Math.cos(i*tau/18),z+1.012,.071,sun,6)
    }
  }
  around(root,4,0,(g,face)=>{
    for(const y of [.52,.84,1.08,2.82,3.31,3.64])
      box(g,0,y,26.53,53.3,.127,.22,sandstone())
    for(let j=-9;j<=9;j++){
      if(!face&&Math.abs(j)<=2)continue
      const x=j*2.73
      box(g,x,1.94,26.52,2.35,1.38,.19,rust)
      frame(g,x,1.94,26.61,2.34,1.39,.11,.21,light)
      lotus(g,x,1.94,26.625,.468,8)
      for(const k of [-1,1]){
        relief(g,x+k*.807,1.362,26.613,.328,1.098,pipal,sun)
        for(const t of [-1,1])beam(g,[x,1.94+.627*t,26.639],[x+k*.765,1.94,26.639],.049,light,.082)
      }
    }
  })

  // Moulded basement and wall with deep offsets, carved pilasters and niches.
  terrace(5.58,38,16.45,red,4.2)
  for(const [y,h,w,m] of [[5.58,.65,40,rust],[6.23,.32,40.5,light],[6.55,1.13,39.45,ochre],
    [7.68,.65,40,sun],[8.33,.43,39.32,rust],[19.22,.61,39,light],[19.83,.32,39.72,rust],
    [20.15,.84,40.53,sun],[20.99,.51,39.83,rust],[21.5,.68,40.8,light]])terrace(y,w,h,m,4.21)
  around(root,4,0,(g,i)=>{
    for(let j=-4;j<=4;j++){
      const x=j*4.1
      const z=Math.abs(j)<2?23.54:Math.abs(j)<3?21.66:19
      if(Math.abs(j)<2)continue
      box(g,x,13.87,z,3.69,10.54,1.05,sandstone())
      box(g,x,13.4,z+.6,2.11,6.25,.16,umber)
      for(const k of [-1,1]){
        box(g,x+k*1.24,13.1,z+.73,.55,7.94,.78,light)
        for(const y of [9.4,10.1,15.91,16.35,17])
          box(g,x+k*1.24,y,z+.81,.79,.29,.91,sandstone())
      }
      panel(g,x,16.63,z+.43,[[-1.86,0],[0,2.48],[1.86,0]],1.16,ochre,0)
      for(let l=0;l<4;l++)box(g,x,16.94+.52*l,z+1.07,3.75-.88*l,.22,1.34,light)
      turn(g,x,10.16,z+.94,[[.63,0],[.68,.38],[.49,.55],[.38,1.14],[.378,1.235]],ochre,28)
      turn(g,x,10.16,z+.94,[[.416,4.149],[.427,4.22],[.54,4.26],[.49,4.63],[.64,4.94],[.76,5.51]],ochre,28)
      for(const k of [-1,1]){
        const px=x+k*1.22
        for(let j=0;j<6;j++)lotus(g,px,10.73+j*.83,z+1.125,.29,6)
        for(const y of [10.37,11.23,15.4,15.65])box(g,px,y,z+1.06,.67,.107,.61,sandstone())
      }
      // A niche front with a carved crest above a projecting drip mould.
      box(g,x,17.645,z+1.518,2.68,1.575,.586,rust)
      relief(g,x,16.99,z+1.81,1.325,1.306,j%2?arch:pipal,sun,1.44)
      for(const k of [-1,1]){
        const p=x+k*.792
        turn(g,p,0,z+1.164,[[.23,10.25],[.199,10.63],[.174,10.79],[.114,11.267],[.128,14.31],[.149,14.68],[.182,14.8],[.155,15.26],[.271,15.59]],light,10)
        box(g,p,15.77,z+1.225,.492,.39,.652,ochre)
      }
      for(const y of [11.31,14.39]){
        turn(g,x,y,z+.94,[[.376,-.19],[.451,-.077],[.454,.051],[.434,.105],[.366,.229]],light,16)
      }
      shaft(g,x,z+.94,light,j%2===0,pipal)
      box(g,x,10.02,z+1,1.84,.62,1.5,rust)
    }
    for(let j=0;j<7;j++){
      const w=8.95-j*.64
      box(g,0,18.67-.48*j,23.61+j*.18,w+2.55,.48,.85,j%2?light:sandstone())
      for(const k of [-1,1])box(g,k*(w/2+1),12.2-.24*j,23.61+j*.18,.57,12.74-.48*j,.85,j%2?light:sandstone())
    }
    if(!i){
      box(g,0,5.71,24.24,7.58,.29,1.54,light)
      box(g,0,10.54,23.51,7.12,9.92,.22,black)
      for(const k of [-1,1]){
        box(g,k*3.38,10.906,24.493,.525,8.662,1.284,ochre)
        for(let i=0;i<8;i++)box(g,k*(.215+i*.408),10.35,23.727,.397,9.52,.188,teak)
        for(let j=0;j<5;j++){
          const y=6.51+j*1.82
          frame(g,k*1.65,y,23.823,3.16,1.72,.102,.16,bronze)
          for(const x of [1.153,2.374]){
            const p=group(g,0,23.818,x*k)
            p.position.y=y
            turn(p,0,0,0,[[.536,-.014],[.534,.032],[.502,.055],[.462,.045],[.448,0]],bronze,24).rotation.x=Math.PI/2
            lotus(p,0,0,.01,.452,8)
            for(const a of [-1,1])for(const b of [-1,1]){
              const off=group(p,0,0,a*.448)
              off.position.y=b*.526
              off.rotation.z=b>0?0:Math.PI
              relief(off,0,-.173,.004,.153,.345,pipal,bronze,1.16,1)
            }
          }
        }
        for(let j=0;j<17;j++)lotus(g,k*3.38,6.83+j*.51,25.14,.245,7)
        for(const y of [8.72,11.96]){
          cylinder(g,k*.395,y,23.925,.214,.24,bronze,20).rotation.x=Math.PI/2
          turn(g,k*.395,y-.153,24.073,[[.117,-.036],[.222,-.042],[.233,.018],[.211,.049],[.113,.024],[.117,-.036]],bronze,18).rotation.x=Math.PI/2
        }
      }
      // The inner order has its own projecting lintel that lands directly
      // on the paired jamb shafts and returns into the stepped surround.
      for(const [y,w,h,d,m] of [[14.877,12.04,.198,2.51,rust],[15.087,12.36,.213,2.87,light],
        [15.361,11.753,.37,2.39,ochre],[15.61,12.077,.141,2.61,sun]])box(g,0,y,24.538,w,h,d,m)
      box(g,0,16.86,24.584,9.48,.669,.477,rust)
      for(let j=-7;j<=7;j++){
        lotus(g,j*.63,16.86,24.83,.314)
        relief(g,j*.731,15.191,25.734,.363,.327,arch,light,1.63)
      }
      for(let j=-5;j<=5;j++){
        box(g,j*.537,15.953,25.312,.297,.552,.437,rust)
        chamfer(g,j*.537,15.977,25.441,.273,.381,[[.0,.81],[.18,1.36],[.33,1.1]],light)
      }
      for(let j=-10;j<=10;j++)box(g,j*.51,19.2,23.99,.27,.31,.79,light)
      for(const k of [-1,1])for(const j of [0,1]){
        const x=k*(4.02+j*1.25)
        for(const y of [6.29,8.5,12.91,13.41,14.32]){
          const r=y<7||y>13?.64:.39
          turn(g,x,y,25.17,[[r-.07,-.13],[r+.061,-.046],[r+.074,.012],[r+.046,.075],[r-.07,.135]],ochre,16)
        }
        jamb(g,x,light,pipal,arch)
        tablet(g,x,13.47,25.985,.568,.817,.512,ochre,'jamb',0)
        turn(g,x,5.55,25.17,[[.65,0],[.65,1.23],[.47,1.63]],light,24)
        turn(g,x,5.55,25.17,[[.47,2.248],[.31,2.67]],light,24)
        turn(g,x,5.55,25.17,[[.38,7.78],[.62,8.15],[.65,8.9],[.83,9.25]],light,24)
      }
    }else{
      // Blind balconies echo those on the three closed faces of the sanctuary.
      for(let j=0;j<5;j++)box(g,0,9.01+j*.43,24.56,5+j*.86,.49,1+j*.52,sandstone())
      box(g,0,12,24.74,8.37,1.86,3.34,rust)
      for(let j=-5;j<=5;j++)box(g,j*.69,12.02,26.44,.31,1.91,.44,light)
      for(const x of [-3.78,-1.26,1.26,3.78])cylinder(g,x,14.09,25.8,.33,3.48,ochre,8,.29)
      box(g,0,15.85,24.87,9.3,.57,4.27,light)
    }
  })

  // Model the seven tiers and the five staggered columns per quadrant
  // of Krishna Deva's description of the Paramara temple at Udayapur.
  const levels=[22.18,35.1,46.96,57.84,67.69,76.45,83.91,90.18]
  const radius=y=>19.71-13.93*((y-levels[0])/68)**1.72
  function shrine(g,w,h,index,level){
    // Each miniature tower rests on a pier. A square foot changes through
    // a clipped octagon into a round neck under the bell of the capital.
    for(const [v,b,m] of [[.024,.94,rust],[.055,.99,light],[.091,.87,sandstone()],[.118,.935,sun],[.455,.801,ochre],[.488,.906,light],[.526,.989,ochre]])
      box(g,0,v*h,0,w*b,h*.039,w*b,m)
    box(g,0,.282*h,0,.72*w,.322*h,.57*w,rust)
    pier(g,w,h,level,sandstone(),light,sun,ochre)
    for(let c=-1;c<=1;c++){
      const z=.492*w
      relief(g,c*.293*w,.508*h,z,.151*w,.031*h,c%2?curl:arch,light,1.37)
      relief(g,c*.27*w,.072*h,w*.433,.115*w,.027*h,c%2?arch:curl,sun,1.44)
    }
    // A succession of shallow overhanging mouldings on a narrowing, lobed
    // plan replaces the earlier stacked cylinders. The profiles overlap
    // at every level, with the front turning out to a small pediment.
    const points=[],sides=[]
    const cut=[[0,.59],[.19,.59],[.19,.485],[.34,.485],[.34,.356],[.476,.356],[.496,-.37],
      [-.496,-.37],[-.476,.356],[-.34,.356],[-.34,.485],[-.19,.485],[-.19,.59]]
    for(let j=0;j<5;j++){
      const a=1-(j/5)**1.57*.778,b=1-((j+1)/5)**1.57*.778
      const yy=.542+j*.079,n=cut.length
      for(const [t,scale] of [[0,a*.917],[.017,a],[.079,b*.917]]){
        const base=points.length
        for(const [x,z] of cut)points.push([x*w*scale,(yy+t)*h,z*w*scale])
        if(base&&t!==0)for(let k=0;k<n;k++){
          const l=base+k,r=base+(k+1)%n
          sides.push([l-n,r-n,r,l])
        }
      }
      if(j<3){
        const f=group(g,0,w*a*.588)
        f.position.y=(yy+.017)*h
        f.rotation.x=-Math.atan((a-b*.917)*w*.59/(.062*h))
        relief(f,0,0,0,w*a*.217,Math.hypot((a-b*.917)*w*.59,.057*h),arch,sun,1.57)
      }
    }
    faces(g,points,sides,sandstone())
    turn(g,0,0,0,[[.158,.935],[.156,.946],[.191,.955],[.177,.967],[.097,.979],[.089,.99],[.026,1.017]]
      .map(([r,y])=>[w*r,y*h]),index%2?sun:ochre,12)
  }
  for(let j=0;j<levels.length-1;j++){
    const y=levels[j],h=levels[j+1]-y,r=radius(y),r2=radius(y+h)
    cylinder(root,0,y+h*.5,0,r*.98,h,red,32,r2*.98)
    around(root,4,0,g=>{
      for(let i=-2;i<=2;i++){
        const a=Math.PI/4+i*.222
        const part=group(g,a,r*Math.cos(a),r*Math.sin(a))
        part.position.y=y
        part.rotation.order='YXZ'
        part.rotation.x=-Math.atan((r-r2)/h)
        shrine(part,r*.233,Math.hypot(h,r-r2),j+i,j)
      }
      // The broad central band rises continuously in front of the corner shrines.
      const count=Math.ceil(h/1.34),layer=h/count
      for(let k=0;k<count;k++){
        const yy=y+k*layer,a=radius(yy),b=.468*a
        box(g,0,yy+layer*.5,a,b,layer*1.02,b*.75,sandstone())
        box(g,0,yy+.09,a+b*.33,b*1.04,.18,b*.17,light)
        for(const side of [-1,1]){
          box(g,b*side*.43,yy+.53*layer,a+.388*b,.103*b,.97*layer,.127*b,ochre)
          box(g,b*side*.331,yy+.53*layer,a+.374*b,.044*b,.95*layer,.101*b,light)
        }
        for(let l=-1;l<=1;l++){
          const x=l*b*.198
          const kind=(k+l)%2===0?arch:pipal
          relief(g,x,yy+.117*layer,a+.374*b,b*.119,layer*.87,kind,light,1.89)
          if(l===0)relief(g,x,yy+layer*.18,a+.374*b,b*.046,layer*.52,arch,sun,2.11)
        }
      }
      if(!j){
        const medallion=group(g,0,23.95)
        for(const [r,z,m] of [[4.16,.21,rust],[3.93,.51,light],[3.906,.74,umber],[3.26,1,ochre]])
          cylinder(medallion,0,27.31,z,r,1.47,m,48).rotation.x=Math.PI/2
        lotus(medallion,0,27.31,1.79,3.05,20)
        turn(medallion,0,27.31,1.451,[[3.29,0],[3.29,.16],[3.27,.29],[3.185,.39],[3.086,.34],[3.07,.21]],light,72).rotation.x=Math.PI/2
        crest(medallion,0,30.31,.386,2.59,3.204,false,light,ochre)
        for(const k of [-1,1])crest(medallion,k*3.272,29.141,.159,.983,2.534,true,sun,ochre)
        for(let a=0;a<36;a++)lotus(medallion,3.62*Math.cos(a*tau/36),27.31+3.62*Math.sin(a*tau/36),1.48,.265,6)
      }
    })
  }

  // Fluted stone disc (amalaka), neck and vessel finial.
  stack(root,0,90.18,0,1,ochre,[[6.8,0],[7.21,.61],[5.82,1.08],[5.55,1.57],[7.64,2.46],[7.63,3.77],[5.62,4.52],[4.16,4.93]],48)
  for(let i=0;i<48;i++){
    const a=tau*i/48
    const piece=ball(root,7.42*Math.sin(a),93.32,7.42*Math.cos(a),.51,light,10,1.17)
    piece.rotation.y=a
    piece.scale.z=2.6
  }
  stack(root,0,95.11,0,1,gold,[[3.73,0],[3.63,.35],[1.76,1.24],[2.15,1.73],[2.29,2.27],[1.78,3.05],[.65,3.71],[.45,4.19],[0,4.89]],24)
  return root
}
