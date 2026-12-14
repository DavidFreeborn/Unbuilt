// A possible completion of the Almohad mosque in Rabat. The north end is +Z.
// Dimensions and the three courts follow Archnet's account of the plan.
import * as T from 'three'
import {fountain} from './rabatFountain.js'
import {studio} from './visions.js'

export function build({mat}){
  const {root,turn,mesh,paint,bronze,gilt,ashlar,wood,ceramic,stairs,around,group,box,cylinder,beam,panel,frame,stack,ball,rand,faces}=studio(mat,1195)
  const stone=ashlar(0xb68c66),trim=paint(0xdcb993),wall=ashlar(0xd2b088),pave=ashlar(0xc7b39c)
  const red=paint(0xac7654),rose=ashlar(0xc48e67),earth=paint(0x895836),ivory=paint(0xead3b4)
  const shade=paint(0x4d362c),recess=paint(0x301f1a),gold=gilt(0xdfbd70),cedar=wood(0x673e25),strap=bronze(0x805c31)
  const tiles=[0x316559,0x437664,0x427769,0x396557,0x477865].map(ceramic)
  const tileFinish=()=>tiles[Math.floor(rand()*tiles.length)]
  // The walls remain 140 by 180 m. Carry the paving outside the projecting
  // jambs so a visitor can walk between any door and the nearest flight.
  const side=74,north=98.2,level=1.59
  box(root,0,.702,0,side*2,1.404,north*2,stone)
  box(root,0,1.497,0,side*2,.186,north*2,pave)

  // Archnet describes a platform level with the high ground to the south.
  // Show a narrow section of this grade, with an inferred 1:30 rise from
  // the last stair. Return the sloping stone apron to the model's datum.
  const grade=ashlar(0xb79d7e)
  const bank=[
    [side,-38,0],[side,-87,level],[side,-north,level],
    [-side,-north,level],[-side,-87,level],[-side,-38,0]
  ]
  const points=[]
  for(const [x,z,y] of bank){
    const dx=2.4*Math.sign(x),dz=z===-north?-2.4:0
    points.push([x,y,z],[x+dx,y,z+dz],[x+2*dx,0,z+2*dz])
  }
  const strips=[]
  for(let j=0;j<bank.length-1;j++){
    const i=j*3
    strips.push([i,i+1,i+4,i+3])
    if(j===0)strips.push([i+1,i+5,i+4])
    else if(j===bank.length-2)strips.push([i+1,i+2,i+4])
    else strips.push([i+1,i+2,i+5,i+4])
  }
  faces(root,points,strips,grade)
  function flight(g,x,z){
    const stair=group(g,0,z,x)
    stairs(stair,8,0,level,9,3.6,trim)
    // Solid cheeks carry a sloping coping. Stop the coping at the top
    // riser to keep the transverse path along the wall unobstructed.
    for(const k of [-1,1]){
      const cheek=group(stair,-Math.PI/2,0,k*4.25+.25)
      panel(cheek,0,0,0,[[0,0],[3.74,0],[3.74,.27],[.28,1.84],[0,1.84]],.50,stone,0)
      panel(cheek,0,0,-.041,[[0,1.84],[.28,1.84],[3.74,.27],[3.74,.41],[.31,1.98],[0,1.98]],.582,ivory,0)
    }
  }

  // Two concentric sweeps of a pointed horseshoe arch, with a recessed leaf.
  function arch(g,x,y,z,w,h,m,border){
    const r=w*.5, spring=h-1.29*r
    const pts=[[r*.9,0],[r*.9,spring-r*.42]]
    for(let i=0;i<=14;i++){
      const a=-.44+(Math.PI+.88)*i/14
      pts.push([r*Math.cos(a),spring+r*(Math.sin(a)+.29*Math.sin(a)**6)])
    }
    pts.push([-r*.9,spring-r*.42],[-r*.9,0])
    panel(g,x,y,z,pts,.06,m,0)
    if(border){
      const outer=pts.map(([u,v])=>[u*1.15,Math.max(0,spring+(v-spring)*1.15)])
      panel(g,x,y,z+.08,[...outer,...pts.reverse()],.15,border,0)
    }
  }
  function portal(g,x,z,w){
    box(g,x,6.22,z,w+3,9.28,1.56,stone)
    frame(g,x,6.48,z+.82,w+2.15,8.24,.26,.28,ivory)
    arch(g,x,1.59,z+.81,w,7.94,recess,trim)
    arch(g,x,1.59,z+.91,w*.83,7.44,shade)
    for(const k of [-1,1]){
      cylinder(g,x+k*w*.49,3.4,z+1.01,.17,3.62,ivory,10)
      box(g,x+k*w*.49,5.22,z+1.01,.44,.33,.44,ivory)
    }
    const leaf=group(g,0,z+.981,x)
    // Split cedar leaves with a brass nail pattern, straps and door rings.
    for(let j=0;j<18;j++){
      const u=(j-8.5)/18
      const high=5.38+1.76*Math.sqrt(Math.max(0,1-4*u*u))
      box(leaf,u*3.15,1.6+high/2,0,.165,high,.103,cedar)
      for(const y of [2.03,3.21,5.87,6.64])
        cylinder(leaf,u*3.15,y,.122,.039,.055,strap,6).rotation.x=Math.PI/2
    }
    for(const k of [-1,1]){
      for(const y of [2.03,3.21,5.87,6.64])box(leaf,k*.8,y,.08,1.49,.121,.05,strap)
      box(leaf,k*.043,4.61,.09,.058,6,.09,strap)
      box(leaf,k*.35,3.38,.122,.19,.28,.11,gold)
      const knob=group(leaf,0,.19,k*.35)
      knob.position.y=3.27
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6
        box(knob,.115*Math.cos(a),.115*Math.sin(a),0,.069,.024,.033,strap).rotation.z=a+Math.PI/2
      }
    }
    for(let k=-8;k<=8;k++)
      box(g,x+k*.368,10.41,z+.85,.18,.43,.66,cedar)
    box(g,x,10.77,z,w+3.46,.48,2,trim)
    box(g,x,11.17,z,w+3.84,.34,2.25,tiles[1])
  }
  function outer(g,w,z,positions){
    box(g,0,6.1,z-.6,w,9.1,1.2,wall)
    for(let x=-w/2+2;x<w/2;x+=11.2){
      if(positions.some(p=>Math.abs(x-p)<6))continue
      box(g,x,5.6,z,1.7,8.2,1.32,stone)
      box(g,x,9.72,z,1.86,.31,1.48,trim)
    }
    box(g,0,10.71,z-.45,w+.45,.48,1.78,trim)
    for(let i=0;i<w/1.6;i++){
      const x=-w/2+.7+i*1.6
      for(let j=0;j<4;j++)box(g,x,11.08+j*.226,z-.43,1.08-j*.195,.23,.93,wall)
    }
    for(const x of positions)portal(g,x,z,4.4)
  }
  const entrances=[-51,-22,22,51]
  outer(root,140,83,entrances)
  outer(group(root,Math.PI),140,97,[])
  for(const x of entrances)flight(root,x,north)
  // Four flights flank the minaret. The western four cluster towards
  // the north. Three more rise along the east. The centres are inferred.
  for(const k of [-1,1]){
    const g=group(root,k*Math.PI/2,-7)
    outer(g,180,70,[-67,-23,23,67])
    for(const z of k===1?[60,38,16,-6]:[60,16,-30])flight(g,-k*(z+7),side)
  }

  // The crown of each glazed cover tile follows the fall of the roof.
  // The alternating pans and caps share edges. UV.y counts overlaps from
  // ridge to eaves while UV.x runs across the channels along the nave.
  function halfRoof(g,x,y,z,length,run,a,side){
    const plane=group(g,side>0?0:Math.PI,z,x)
    plane.rotation.order='YXZ'
    plane.rotation.z=-a
    plane.position.y=y
    const extent=length+.36,channels=Math.round(extent/.281)
    const pitch=extent/channels,rows=Math.round(run/.376)
    box(plane,run*.5,-.085,0,run,.16,extent-.033,tiles[0])
    const coords=[],uv=[],rgb=[],index=[],normals=[]
    // Positions and normals on the pan and on the convex cover half-pipe.
    const section=[[0,.0,0],[.212,.033,-.68],[.256,.092,-.9],
      [.5,.144,0],[.744,.092,.9],[.788,.033,.68]]
    for(let i=0;i<=channels;i++){
      const tint=tileFinish().color.clone()
      for(const [u,h,nz] of section){
        if(i===channels&&u!==0)break
        const v=coords.length/3-2
        const tone=tint.clone().multiplyScalar(u===0?.69:u<.23||u>.77?.86:1)
        for(const t of [0,1]){
          coords.push(run*t,h,(u+i)*pitch-extent*.5)
          normals.push(0,Math.sqrt(1-nz*nz),nz)
          uv.push(i+u,rows*t)
          rgb.push(tone.r,tone.g,tone.b)
        }
        if(i||u)index.push(v,v+2,v+1,v+2,v+3,v+1)
      }
    }
    const geo=new T.BufferGeometry()
    for(const [key,array] of [['normal',normals],['position',coords],['uv',uv],['color',rgb]])
      geo.setAttribute(key,new T.Float32BufferAttribute(array,key==='uv'?2:3))
    geo.setIndex(index)
    mesh(plane,geo,ceramic(0xffffff),0,0,0)
    for(const k of [-1,1]){
      const lip=k*(extent*.5-.025)
      box(plane,run*.5,-.089,lip,run,.199,.106,tiles[3])
      box(plane,run*.5,-.214,lip,run,.067,.066,trim)
    }
    box(plane,run-.072,-.011,0,.135,.117,extent,tiles[0])
  }
  // The wider, overlapping ridge pieces have a shallow taper. Open ends
  // are stopped against a shaped ceramic terminal over each gable.
  function ridge(g,x,y,z,length){
    const n=Math.round(length/.61),step=length/n
    const coords=[],rgb=[],index=[],normals=[]
    for(let i=0;i<n;i++){
      const tint=tileFinish().color.clone().multiplyScalar(.94+rand()*.19)
      for(let j=0;j<=6;j++){
        const a=Math.PI*j/6,dx=Math.cos(a),dy=Math.sin(a),b=coords.length/3
        for(const k of [0,1]){
          const r=.223+k*.032
          coords.push(r*dx,r*dy,(i+k)*step-.5*length+k*.096)
          normals.push(dx,dy,-.049)
          rgb.push(tint.r,tint.g,tint.b)
        }
        if(j)index.push(b-2,b,b-1,b,b+1,b-1)
      }
    }
    const geo=new T.BufferGeometry()
    for(const [key,array] of [['normal',normals],['position',coords],['color',rgb]])
      geo.setAttribute(key,new T.Float32BufferAttribute(array,3))
    // The overlap is already physical at the ridge. Centre the material
    // between its painted joint bands so they cannot cut across the caps.
    geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(coords.length/3*2).fill(.5),2))
    geo.setIndex(index)
    mesh(g,geo,ceramic(0xffffff),x,y,z)
    box(g,x,y-.093,z,.445,.249,length+.04,tiles[0])
    for(const k of [-1,1]){
      const end=z+k*(length/2+.02)
      cylinder(g,x,y,end,.269,.167,tiles[1],16).rotation.x=Math.PI/2
      cylinder(g,x,y,end+k*.107,.186,.089,tiles[3],16).rotation.x=Math.PI/2
      cylinder(g,x,y,end+k*.155,.131,.044,tiles[4],16).rotation.x=Math.PI/2
    }
  }
  // A pitched roof over each nave, except where a court interrupts it.
  function roof(g,x,lo,hi,w,eaves=11.25){
    const l=hi-lo,z=(hi+lo)*.5,h=w*.34
    box(g,x,(eaves+1.6)/2,z,w-.04,eaves-1.6,l-3.79,stone)
    box(g,x,eaves-.16,z,w,.32,l+.31,cedar)
    if(eaves>11.25)box(g,x,(eaves+10.42)*.5,z,w,eaves-10.42,l,stone)
    box(g,x,eaves-.49,z,w,.16,l+.23,trim)
    panel(g,x,eaves-.03,lo,[[-w/2,0],[0,h],[w/2,0]],l,wall,0)
    const a=Math.atan(2*h/w),run=Math.hypot(w*.5,h)
    for(const k of [-1,1])halfRoof(g,x,eaves+h+.203,z,l,run,a,k)
    ridge(g,x,eaves+h+.309,z,l+.59)
  }
  roof(root,0,-66,36,10,13.1)
  for(const k of [-1,1]){
    for(let j=0;j<9;j++){
      const x=k*(8+j*6)
      roof(root,x,j<3?-66:0,j<5?36:82,6)
    }
    roof(root,k*64,-66,82,10)
  }
  const rear=group(root,Math.PI/2)
  for(const z of [71,81,91])roof(rear,z,-69,69,10,12.4)

  function arcade(g,w,z,count){
    const step=w/count
    // A cut-through arcade with a recessed second plane and projecting imposts.
    box(g,0,6.07,z-1.59,w,8.94,.19,shade)
    for(let i=0;i<count;i++){
      const x=-w/2+step*(i+.5),r=step*.416
      arch(g,x,1.61,z-1.48,step*.73,8.02,recess,red)
      const y=9.94-r*1.29
      for(const sign of [-1,1]){
        const arc=Array.from({length:14},(_,j)=>{
          const a=-.41+(Math.PI/2+.41)*j/13
          return [sign*r*Math.cos(a),y+r*(Math.sin(a)+.29*Math.sin(a)**6)]
        })
        panel(g,x,0,z-.32,[[0,10.69],[sign*step*.5,10.69],[sign*step*.5,arc[0][1]],...arc],.95,wall,0)
        for(let j=0;j<arc.length-1;j++)
          beam(g,[x+arc[j][0],arc[j][1],z+.656],[x+arc[j+1][0],arc[j+1][1],z+.656],.122,trim,.117)
      }
      const spring=y-r*Math.sin(.41)
      cylinder(g,x-step/2,(spring+1.59)/2,z+.28,.57,spring-1.59,ivory,12,.43)
      turn(g,x-step/2,0,z+.28,[[.634,1.59],[.631,1.77],[.599,1.81],[.629,1.89],[.621,1.96],[.55,2]],trim,14)
      turn(g,x-step/2,0,z+.28,[[.418,spring-.812],[.49,spring-.768],[.491,spring-.671],
        [.442,spring-.63],[.506,spring-.449],[.644,spring-.313],[.64,spring-.149]],trim,14)
      box(g,x-step/2,spring-.023,z+.28,1.56,.28,1.31,trim)
    }
    box(g,0,10.69,z+.24,w,.63,1,wall)
  }
  const basin=fountain(mat)
  function court(x,z,w,d,nx,nz){
    const g=group(root,0,z,x)
    for(const a of [0,Math.PI]){
      arcade(group(g,a),w,-d/2,nx)
      arcade(group(g,a+Math.PI/2),d,-w/2,nz)
    }
    for(const k of [-1,1]){
      box(g,0,1.6,k*(d/2-3),w-5,.04,.5,stone)
      box(g,k*(w/2-3),1.6,0,.5,.04,d-5,stone)
    }
    g.add(basin.clone())
  }
  court(0,57,70,42,11,7)
  for(const k of [-1,1])court(k*41,-33,36,66,6,11)
  // The completed outline follows the elevation and four views published
  // by the Rabat heritage foundation, p. 85. Its 85 m starts at court level.
  const tower=group(root,0,87.83)
  tower.position.y=1.59
  box(tower,0,31.95,0,16,63.9,16,rose)
  box(tower,0,70.11,0,7.9,12.44,7.9,stone)
  around(tower,4,0,(g,side)=>{
    arch(g,0,.02,8.013,1.83,3.02,recess,stone)
    for(let j=0;j<8;j++)box(g,(j-3.5)*.18,1.15,8.085,.172,2.26,.078,cedar)
    for(const y of [14.22,27.35,55.6,62,63.25])box(g,0,y,7.96,16.25,.21,.48,trim)
    // Lower recess. The central openings vary with the level of the ramp.
    const w=side===2?5.32:8.43
    frame(g,0,20.82,8.019,11.32,11.11,.28,.36,stone)
    arch(g,0,15.11,8.027,w,9.73,red,stone)
    for(let j=0;j<=16;j++){
      const a=Math.PI*j/16
      box(g,w*.611*Math.cos(a),24.62-w*.665+w*.75*Math.sin(a),8.108,.22,.81,.35,stone).rotation.z=a-Math.PI/2
    }
    const n=[2,3,1,2][side]
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*2.16
      arch(g,x,15.12,8.199,1.72,4.85,earth,stone)
      if(j===(side%2?n-1:0))arch(g,x,15.4,8.284,.91,3.33,recess)
      cylinder(g,x-.97,16.4,8.366,.147,2.74,ivory,12)
    }
    // Three springing arches, then a single screen of interwoven sebka.
    box(g,0,40.97,8.018,10.11,25.24,.083,red)
    for(let j=-1;j<=1;j++){
      const x=j*3.36
      arch(g,x,28.43,8.1,2.98,5.66,rose,trim)
      if(!j)arch(g,x,28.51,8.211,1.09,3.47,recess)
      for(const k of [-1,1])cylinder(g,x+k*1.42,29.57,8.35,.168,2.6,ivory,12)
      arch(g,x,56.12,8.034,2.87,4.76,earth,stone)
    }
    const points=[],faces=[]
    for(let j=0;j<26;j++){
      const y=33.63+j*.768
      for(let i=0;i<8;i++){
        for(const k of [-1,1]){
          const arc=(t)=>[-5.04+(i+.5)*1.26+k*(.63*t+.062*Math.sin(t*Math.PI*2)),
            y+.768*(j%2?1-t:t),8.203+.068*k]
          for(let u=0;u<=5;u++){
            const [x,y,z]=arc((j%2?5-u:u)*.2)
            const b=points.length/3
            points.push(x-.086,y,8.051,x-.085,y,z+.061,x+.085,y,z+.061,x+.086,y,8.051)
            if(u)for(let t=b;t<b+3;t++)faces.push(t-4,t-3,t,t,t-3,t+1)
          }
        }
      }
    }
    const relief=new T.BufferGeometry()
    relief.setAttribute('position',new T.Float32BufferAttribute(points,3))
    relief.setIndex(faces)
    relief.computeVertexNormals()
    mesh(g,relief,stone,0,0,0)
    for(let j=0;j<4;j++){
      for(let i=-6;i<=6;i++)box(g,i*1.22,64.02+j*.351,7.57,1.049-j*.211,.355,.77,rose)
      for(let i=-3;i<=3;i++)box(g,i*1.09,76.58+j*.235,3.6,.881-j*.19,.24,.62,stone)
    }
    for(const j of [-1,0,1])arch(g,j*2.15,66.89,4,1.61,6.58,earth,stone)
    for(const y of [65.74,74.29,75.95])box(g,0,y,4.03,8.4,.52,.57,trim)
    for(let j=-18;j<=18;j++)box(g,j*.42,62.72,8.134,.28,.64,.51,stone)
  })
  stack(tower,0,76.31,0,1,tiles[1],[[3.63,0],[3.53,1.27],[3.04,2.21],[1.89,3.05],[.12,3.42]],32)
  cylinder(tower,0,82.19,0,.105,5.62,gold,14)
  for(const [y,r] of [[80.26,.98],[81.99,.68],[83.47,.42]])ball(tower,0,y,0,r,gold,20)
  return root
}
