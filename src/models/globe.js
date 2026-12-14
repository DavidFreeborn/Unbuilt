// Reclus's reduced Great Globe for Paris, after Bonnier's 1898 section.
// Re-use the atlas's Natural Earth chart to colour the globe at bake time.
import * as T from 'three'
import {geoEqualEarth} from 'd3-geo'
import sharp from 'sharp'
import {studio,polar,tau} from './visions.js'

const {data,info:{width,height}}=await sharp('public/chart-large.webp').removeAlpha().raw().toBuffer({resolveWithObject:true})
const project=geoEqualEarth().fitWidth(width,{type:'Sphere'})
function earth(){
  const sphere=new T.SphereGeometry(13,364,182)
  const {position:p}=sphere.attributes
  const colours=new Float32Array(3*p.count)
  const v=new T.Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).normalize()
    const lon=Math.atan2(v.x,v.z)*360/tau
    const lat=Math.asin(Math.min(1,Math.max(-1,v.y)))*360/tau
    const [u,w]=project([lon,lat])
    // A single pixel can belong to the map's pale graticule, even at sea.
    const sample=[]
    for(const dy of [-4,0,4])for(const dx of [-4,0,4]){
      const y=Math.max(0,Math.min(height-1,Math.floor(w)+dy))
      const x=Math.max(0,Math.min(width-1,Math.floor(u)+dx))
      sample.push(data[3*(y*width+x)])
    }
    const red=sample.sort((a,b)=>a-b)[4],land=red>80
    const colour=new T.Color(land?0xc8b480:0x346c7b)
    colour.multiplyScalar(land?.41+red/202:.8+red/170).toArray(colours,i*3)
  }
  sphere.setAttribute('color',new T.BufferAttribute(colours,3))
  return sphere
}

export function build({mat}){
  const {root,group,mesh,paint,copper,iron:cast,bronze:alloy,limestone,turn,shine,ashlar,marble,gilt,frame,around,stairs,cylinder,box,ball,beam,ring,stack}=studio(mat,1898)
  const ivory=marble(0xd9c9ad),sand=ashlar(0xb5a283),pave=ashlar(0xc4b297),ochre=paint(0x9b7054)
  const verdigris=copper(0x46756f),iron=cast(0x274747),bronze=alloy(0x98734b),gold=gilt(0xd7b46e)
  const column=limestone(0xc4b297)
  const glass=shine(0x244450),ink=paint(0x261f1b)
  stack(root,0,0,0,1,sand,[
    [23,0],[23,.55],[22.69,.58],[22.69,1.46,pave],[23,1.61],[23,1.82,ivory],[19.55,1.82],
    [19.55,2.12,glass],[19.55,7.3],[21.65,7.3,ochre],[21.65,7.67,ivory],[22.4,7.93,verdigris],
    [22.4,8.29],[21.2,8.29],[21.2,9.29,ivory],[21.6,9.57,bronze],[21.6,9.87,verdigris],
    [18.72,10.73],[18.72,11.05,ivory],[19.12,11.32],[19.12,11.6]
  ],96)
  // A straight top tread cannot follow the curvature of the cornice.
  // Bed each landing across the full chord and keep its nosing clear.
  around(root,4,0,g=>{
    box(g,0,.915,22.785,8,1.83,.47,ivory)
    stairs(g,8,23.02,1.82,11,4.22,ivory)
  })
  around(root,32,20.37,(g,i)=>{
    // The back and front of each pier belong to adjacent bays. A single
    // column on their bisector avoids the earlier doubled, intersecting shafts.
    const pillar=group(g,-Math.PI/32,.39,-20.76*Math.tan(Math.PI/32))
    cylinder(pillar,0,4.43,0,.265,4.55,column,18,.215)
    box(pillar,0,1.924,0,.88,.206,.88,column)
    turn(pillar,0,0,0,[[.43,2],[.43,2.07],[.397,2.11],[.326,2.13],[.367,2.19],[.339,2.23],[.279,2.28],[.261,2.41]],ivory,18)
    turn(pillar,0,0,0,[[.218,6.22],[.276,6.24],[.277,6.35],[.248,6.39],[.251,6.48],[.421,6.84],[.412,6.96]],column,18)
    for(const y of [2.38,6.32,6.84])
      cylinder(pillar,0,y,0,y>6.8?.431:.279,.054,bronze,16)
    box(pillar,0,6.975,0,.869,.128,.869,ivory)
    box(pillar,0,7.153,0,1.018,.229,1.018,column)
    around(pillar,12,.282,l=>{
      beam(l,[0,6.51,-.04],[0,6.79,.144],.083,bronze,.072)
      box(l,0,6.78,.143,.09,.09,.074,gold).rotation.z=Math.PI/4
    })
    // Fanlights and spandrels in the entrance colonnade.
    for(let j=0;j<15;j++){
      const point=t=>[Math.cos(t*Math.PI)*1.86,5.33+1.77*Math.sin(Math.PI*t),.47]
      beam(g,point(j/15),point((j+1)/15),.173,iron,.24)
      if(j%3===0)beam(g,[0,5.33,.47],point((j+1.5)/15),.056,bronze)
    }
    for(let j=-2;j<=2;j++){
      const x=j*.75
      frame(g,x,3.7,-.46,.746,3.59,.053,.12,iron)
      box(g,x,3.19,-.39,.719,.044,.092,bronze)
      box(g,x,4.71,-.39,.719,.044,.092,bronze)
    }
    if(i%8===0){
      box(g,0,4.57,-.88,4.14,5.49,.5,ink)
      box(g,0,7.37,1.22,5.1,.56,3.37,verdigris)
      for(let c=-2;c<=2;c++){
        const x=c*.79
        box(g,x,3.43,-.42,.73,3.12,.22,glass)
        frame(g,x,3.43,-.26,.784,3.17,.069,.15,bronze)
        box(g,x-.29,3.22,-.11,.045,.61,.087,gold)
      }
      for(const x of [-2.23,2.23]){
        cylinder(g,x,4.57,2.54,.179,5.49,iron,18,.133)
        turn(g,x,0,2.54,[[.294,1.81],[.29,2.09],[.229,2.14],[.225,2.56],[.18,2.65]],iron,20)
        turn(g,x,0,2.54,[[.133,6.55],[.181,6.61],[.166,6.72],[.286,7.13]],bronze,20)
        for(const y of [2.07,2.62,6.55,6.8])cylinder(g,x,y,2.54,y<2.1?.309:.201,.064,bronze,20)
        beam(g,[x,5.77,2.54],[x*.46,7.18,2.54],.091,iron)
        beam(g,[x,5.77,2.54],[x,7.18,1.18],.091,iron)
      }
      box(g,0,7.09,2.68,5.16,.106,.188,bronze)
      for(let k=-4;k<=4;k++)box(g,k*.55,7.07,1.23,.076,.146,3.22,iron)
    }else{
      for(const x of [-1.24,0,1.24])box(g,x,4.57,-.68,.088,5.49,.29,bronze)
      box(g,0,5.73,-.65,4.07,.13,.33,bronze)
    }
    box(g,0,8.84,.89,3.34,.67,.32,ochre)
    box(g,0,8.84,1.08,2.97,.49,.08,pave)
    ball(g,0,8.84,1.24,.35,gold,10)
    if(i%2===0){
      cylinder(g,0,10.84,-2.47,.78,2.13,verdigris,16)
      ball(g,0,12.14,-2.47,.64,gold,12)
    }
  })

  // A globe inside an open ovoid. Keep the gaps between ribs clear so the
  // surface and the changes of height along the gallery remain visible.
  const cy=30.75
  mesh(root,earth(),mat('earth',0xffffff,1),0,cy,0).rotation.y=-.71
  stack(root,0,11.6,0,1,iron,[[5.67,0],[4.76,.81],[2.83,1.76],[2.83,5.76,bronze],[4.77,6.94]],48)
  cylinder(root,0,46.12,0,.57,5.49,iron,18)
  // The historical elevation narrows above the spiral into an arched
  // lantern. Carry the meridians through to the tip, leaving glass omitted.
  const radius=y=>y<=26?19.14-.0128*(y-26)**2:19.14*(1-((y-26)/31.65)**1.82)**.87
  const finialY=57.49
  const N=16
  around(root,N,0,g=>{
    for(let j=0;j<44;j++){
      const y=11.6+(finialY-11.6)*j/44
      const t=11.6+(finialY-11.6)*(j+1)/44
      const point=(u,r=0)=>[0,u,radius(u)+r]
      beam(g,point(y,.56),point(t,.56),.26,verdigris,.26)
      beam(g,point(y,-.45),point(t,-.45),.21,iron,.21)
      beam(g,point(y,j%2?-.45:.56),point(t,j%2?.56:-.45),.121,bronze,.14)
      if(j%4===0)beam(g,point(y,-.53),point(y,.76),.19,bronze)
      if(j%2===0&&j<38)ball(g,0,y,radius(y)+.713,.095,gold,6)
      if(j===0)beam(g,[0,10.38,17.41],point(t,.46),.77,iron)
    }
  },Math.PI/N)
  for(const y of [11.79,21.69,25.43,43.2,47.2,48.8,53.3,56.1]){
    ring(root,0,y,0,radius(y)+.62,1.07,.17,iron,96)
    ring(root,0,y+.17,0,radius(y)+.72,.3,.15,bronze,96)
  }

  // Openwork frieze at the widest latitude and cresting over the column heads.
  for(const [r,y] of [[19.84,21.63],[19.87,25.43],[18.08,11.44],[19.49,43.18]]){
    const rad=y>40?radius(y)+.57:r
    ring(root,0,y,0,rad,.88,.31,verdigris,128)
    ring(root,0,y+.14,0,rad+.09,.13,.09,gold,128)
  }
  around(root,96,19.66,(g,i)=>{
    for(const k of [-1,1]){
      beam(g,[0,22.08,.09],[k*.58,23.49,.09],.067,bronze)
      beam(g,[k*.58,23.49,.09],[0,24.92,.09],.067,bronze)
    }
    box(g,0,23.44,0,.09,3.81,.24,iron)
    if(i%6===0){
      box(g,0,23.54,.33,1.74,2.42,.29,verdigris)
      frame(g,0,23.54,.53,1.69,2.38,.104,.16,gold)
      for(let j=0;j<8;j++){
        const a=tau*j/8
        box(g,.29*Math.cos(a),23.54+.29*Math.sin(a),.68,.143,.72,.12,bronze).rotation.z=a
      }
      ball(g,0,23.54,.75,.26,gold,8)
    }
  })
  around(root,N,0,g=>{
    for(let j=0;j<16;j++){
      const arch=t=>polar((t-.5)*tau/N,10.76+2.83*Math.sin(Math.PI*t),17.04)
      beam(g,arch(j/16),arch((j+1)/16),.19,iron)
      if(j%2)beam(g,polar((j/16-.5)*tau/N,10.62,17.12),arch(j/16),.079,bronze)
      const roof=t=>polar((t-.5)*tau/N,42.82+3.96*Math.sin(Math.PI*t),radius(42.82+3.96*Math.sin(Math.PI*t))+.39)
      beam(g,roof(j/16),roof((j+1)/16),.17,verdigris)
    }
    for(let j=-2;j<=2;j++){
      const angle=j*tau/(N*6)
      beam(g,polar(angle,43.27,radius(43.27)),polar(angle,47.22,radius(47.22)),.092,bronze)
    }
  })

  // The section indicates a spiral, stairs and lifts but does not locate
  // a terminal connection in this open model. Finish with a level lookout
  // inside the narrowing ribs, clear of the foot of the lantern.
  const start=11.61,end=47.82,turns=10,segments=turns*80,climb=segments-4
  const walk=Array.from({length:segments+1},(_,j)=>{
    const y=start+(end-start)*Math.min(1,j/climb)
    const outer=radius(y)-1-.53*T.MathUtils.smoothstep(y,45.4,end)
    const sphere=Math.sqrt(Math.max(0,169-(y-cy)**2))
    const inner=Math.max(outer-2.8,sphere+.96,y>46?7.08:0)
    const at=(r,h=0)=>polar(tau*(j/80+.5/16),y+h,r)
    return {inner,outer,y,at}
  })
  // Separate normal fields for the two fascias, soffit and walking
  // surface. The edges stay sharp while the deck rolls into the landing.
  const vertices=[],index=[]
  for(let j=0;j<=segments;j++){
    const {inner,outer,y,at}=walk[j]
    const corners=[at(inner),at(outer),at(outer,-.31),at(inner,-.31)]
    for(let k=0;k<4;k++){
      const a=vertices.length/3
      vertices.push(...corners[k],...corners[(k+1)%4])
      if(j<segments)index.push(a,a+1,a+9,a,a+9,a+8)
    }
    if(j===0||j===segments){
      const cap=new T.BufferGeometry()
      cap.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3))
      cap.setIndex(j?[0,1,2,0,2,3]:[0,2,1,0,3,2])
      cap.computeVertexNormals()
      mesh(root,cap,ivory,0,0,0)
    }
    if(j<segments){
      const next=walk[j+1]
      beam(root,at(outer,1.04),next.at(next.outer,1.04),.079,bronze)
      beam(root,at(outer,.54),next.at(next.outer,.54),.043,iron)
      beam(root,at(inner,1),next.at(next.inner,1),.074,bronze)
      beam(root,at(outer,-.23),next.at(next.outer,-.23),.111,iron)
    }
    if(j%2===0){
      beam(root,at(outer,-.14),at(outer,1.06),.079,iron)
      beam(root,at(inner,-.14),at(inner,1.01),.063,iron)
    }
    if(j%5===0)beam(root,at(inner+.12,-.28),at(radius(y-1.18)-.45,-1.18),.17,iron)
    if(j===segments){
      // Return both handrails across the end. A riveted edge beam and
      // iron balusters match the diamond work on the pavilion frieze.
      for(const [h,b,m] of [[-.22,.14,iron],[.13,.06,iron],[.54,.045,iron],[1.02,.083,bronze]])
        beam(root,at(inner,h),at(outer,h),b,m)
      const span=(outer-inner)/4
      for(let i=0;i<=4;i++){
        const r=inner+i*span
        if(i&&i<4)beam(root,at(r,-.16),at(r,1.05),.047,iron)
        for(const h of [.13,.54,.94])ball(root,...at(r,h),.044,bronze,12)
        ball(root,...at(r,1.095),.065,bronze,16)
        if(i<4)for(const s of [-1,1]){
          const edge=r+span*(1+s)/2
          beam(root,at(r+span*.5,.13),at(edge,.54),.032,bronze)
          beam(root,at(edge,.54),at(r+span*.5,.98),.032,bronze)
        }
      }
    }
  }
  const deck=new T.BufferGeometry()
  deck.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  deck.setIndex(index)
  deck.computeVertexNormals()
  mesh(root,deck,ivory,0,0,0)

  stack(root,0,47.81,0,1,verdigris,[
    [6.74,0],[6.96,.41],[6.93,.59,gold],[6.52,.93,iron],[5.22,1.11],[4.68,1.19,glass],
    [4.68,3.73],[5.29,4.07,bronze],[4.09,4.32,verdigris],[3.42,5.86],[2.18,7.49],[.19,8.98]
  ],64)
  around(root,32,4.82,g=>cylinder(g,0,50.14,0,.11,2.67,bronze,8))
  cylinder(root,0,57.39,0,.119,5.22,gold,16)
  ball(root,0,57.47,0,.88,gold,24)
  around(root,4,0,g=>{
    beam(g,[0,57.54,0],[0,58.51,.88],.111,bronze)
    beam(g,[0,58.51,.88],[0,59.92,0],.111,gold)
  })
  return root
}
