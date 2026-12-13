// A conjectural court fountain. Local x/z coordinates are relative to the
// court centre. Water and jets remain separate from the open marble basin.
import * as T from 'three'
import {casting} from './ornament.js'
import {tau,studio} from './visions.js'

export function fountain(mat){
  const {root,mesh,group,marble,bronze,limestone,around,rand}=studio(mat,1199)
  const white=marble(0xe3d6bb),honey=marble(0xd6bd96),lip=limestone(0xc6ab85)
  const stone=limestone(0xb39570),brass=bronze(0xbf8f4c),dark=bronze(0x604734)
  const liquid=mat('water',0x358287,1),spray=mat('jet',0xa6d4d3,1)
  const glaze=marble(0xffffff)
  const waterY=2.08

  const {wrap,sweep,egg}=casting({mesh,group})
  const {cos,sin,PI}=Math
  const gold=mat('gold',0xe2bb6b,1),jade=mat('bronze',0x236658,1)

  // A continuous radial section. The last row of one material is also
  // the first row of the next, with the same number of angular samples.
  // Rows give radius, elevation, radial and vertical relief. At every
  // change of lobe count the common row is perfectly circular.
  function course(parent,n,start){
    let previous=start
    return (material,rows,lobes=0)=>{
      const profile=[previous,...rows]
      previous=rows.at(-1)
      wrap(parent,material,n,rows.length,(a,t,i)=>{
        const [r,y,dr=0,dy=0]=profile[i]
        const u=a*lobes
        const f=.59+.45*cos(u)-.09*cos(2*u)+.05*cos(3*u)
        return [sin(a)*(r+f*dr),y+f*dy,cos(a)*(r+f*dr)]
      })
    }
  }

  // Conical closing face with a single apex. A separate cap avoids
  // degenerate triangles where a turned section reaches the axis.
  function cap(parent,n,r,y,apex,m,up=true){
    const v=[0,apex,0],ix=[]
    for(let j=0;j<n;j++){
      v.push(sin(j*tau/n)*r,y,cos(j*tau/n)*r)
      if(up)ix.push(0,j+1,(j+1)%n+1)
      else ix.push(0,(j+1)%n+1,j+1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    mesh(parent,geo,m,0,0,0)
  }

  // Each tessera occupies its own part of the surface. All seams belong
  // to adjacent pieces of the same plane. No separate base colour shows
  // through the star, and there is no second plane beneath the mosaic.
  const xyz=[],colours=[],normals=[]
  function tile(corners,colour,y){
    const c=new T.Color(colour).multiplyScalar(colour===0xe3d6bb?1:.982+rand()*.036)
    for(let i=1;i<corners.length-1;i++){
      let [a,b,d]=[corners[0],corners[i],corners[i+1]]
      const cross=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
      if(Math.abs(cross)<1e-10)continue
      if(cross>0)[b,d]=[d,b]
      for(const [x,z] of [a,b,d]){
        xyz.push(x,y,z)
        colours.push(c.r,c.g,c.b)
        normals.push(0,1,0)
      }
    }
  }
  const blue=0x366b76,green=0x337966,cream=0xd5c995,umber=0xae744c
  const point=(a,r)=>[sin(a)*r,cos(a)*r]
  const boundary=[[.5,0],[.5,.5],[0,.5],[-.5,.5],[-.5,0],[-.5,-.5],[0,-.5],[.5,-.5]]
  const verge=Array.from({length:16},(_,i)=>{
    const a=i*PI/8,q=2/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
    return [Math.round(q*cos(a))*.25,Math.round(q*sin(a))*.25]
  })
  const star=(tip,root)=>verge.map((_,i)=>{
    const d=i%2?root:tip
    return [d*cos(i*PI/8),d*sin(i*PI/8)]
  })
  function mosaic(count,lo,hi,y,design){
    for(let j=0;j<count;j++){
      const a=(j+.5)*tau/count
      const centre=point(a,(lo+hi)/2)
      const polar=([u,v])=>point(a+tau*u/count,(lo+hi)*.5+v*(hi-lo))
      let outside=verge.map(polar)
      for(const [outline,tint] of design(j)){
        const inner=outline.map(polar)
        for(let i=0;i<outside.length;i++){
          const k=(i+1)%outside.length
          tile([outside[i],outside[k],inner[k]],tint,y)
          tile([outside[i],inner[k],inner[i]],tint,y)
        }
        outside=inner
      }
      for(let i=0;i<outside.length;i++)tile([centre,outside[i],outside[(i+1)%outside.length]],y>2?umber:cream,y)
    }
  }
  const diamond=(a,b)=>boundary.flatMap(([x,y],i)=>{
    const [u,v]=boundary[(i+1)%8],r=i%2?b:a,s=i%2?a:b
    return [[x*r,y*r],[(x*r+u*s)/2,(y*r+v*s)/2]]
  })
  const radii=[.656,1.076,1.52,2.004,2.523,3.018,3.198,3.4]
  for(let j=0;j<radii.length-1;j++){
    mosaic(80,radii[j],radii[j+1],1.73,i=>j<5?[
      [diamond(.903,.452),(i+j)%2?green:blue],
      [diamond(.774,.387),cream],[diamond(.32,.16),[0x8ab0a3,0x527f7f,0x78a494,0x709991][(j+i)%4]]
    ]:[[diamond(.904,.885),0x776341],[diamond(.61,.327),[cream,green,blue,cream][(i+j)%4]]])
  }
  // The broad marble coping contains a continuous star frieze. Adjacent
  // cells meet the rims at 320 identical angular stations.
  mosaic(80,3.528,3.844,2.237,i=>[
    [star(.447,.251),0xe3d6bb],[star(.419,.217),0xbc9466],
    [star(.163,.126),i%2?blue:green],[star(.102,.083),cream]
  ])
  const floor=new T.BufferGeometry()
  for(const [key,values] of [['position',xyz],['normal',normals],['color',colours]])
    floor.setAttribute(key,new T.Float32BufferAttribute(values,3))
  mesh(root,floor,glaze,0,0,0)
  const rim=course(root,320,[.656,1.583])
  rim(stone,[[4.112,1.583],[4.116,1.625],[4.105,1.662],[4.078,1.693],[3.988,1.721],[3.94,1.769]])
  rim(lip,[[3.861,1.776],[3.859,1.793],[3.883,1.814],[3.873,1.845]])
  rim(white,[[3.859,1.857],[3.859,2.011],[3.879,2.048],[3.873,2.073],
    [3.945,2.122],[3.966,2.159],[3.967,2.194],[3.935,2.226],[3.884,2.237],[3.876,2.237]])
  rim(honey,[[3.844,2.237]])
  const lining=course(root,320,[3.528,2.237])
  lining(honey,[[3.496,2.237]])
  lining(white,[[3.462,2.237],[3.418,2.228],[3.4,2.2],[3.4,1.788],[3.4,1.73]])
  const surface=new T.RingGeometry(.411,3.407,128,1)
  mesh(root,surface,liquid,0,waterY,0).rotation.x=-Math.PI/2

  // Each panel of the cloisonné band is a small turned section. A single
  // gold lozenge surrounds a green cell, with a raised boss at the centre.
  // All adjacent polygons, including the two boundary rings, share their
  // 3D positions. There is no drum hidden directly behind the enamel.
  function cloisonne(count,r,y0,y1,field,inset){
    const batches=new Map()
    const batch=m=>{
      if(!batches.has(m))batches.set(m,{coords:[],idx:[]})
      return batches.get(m)
    }
    const ring=[[.5,0],[.5,.5],[.25,.5],[0,.5],[-.25,.5],[-.5,.5],
      [-.5,0],[-.5,-.5],[-.25,-.5],[0,-.5],[.25,-.5],[.5,-.5]]
    const figure=[[.47,0],[.254,.266],[.112,.403],[0,.428],[-.112,.403],[-.254,.266],
      [-.47,0],[-.254,-.266],[-.112,-.403],[0,-.428],[.112,-.403],[.254,-.266]]
    for(let j=0;j<count;j++){
      const a=(j+.5)*tau/count
      const pt=(u,v,h)=>{
        const t=a+u*tau/count
        return [sin(t)*(r+h),.5*(y0+y1)+v*(y1-y0),cos(t)*(r+h)]
      }
      let last=ring.map(([u,v])=>pt(u,v,0))
      const annulus=(m,points)=>{
        const {coords,idx}=batch(m)
        const n=coords.length/3
        for(let i=0;i<12;i++)coords.push(...last[i],...points[i])
        for(let i=0;i<12;i++){
          const l=n+2*i,k=n+2*((i+1)%12)
          idx.push(l,k,k+1,l,k+1,l+1)
        }
        last=points
      }
      const fillet=(m,s,d)=>annulus(m,figure.map(([u,v])=>pt(s*u,s*v,d)))
      fillet(field,1,0)
      fillet(gold,.889,.006)
      fillet(gold,.763,.005)
      fillet(gold,.663,-.002)
      const knob=(m,s,d)=>annulus(m,figure.map((_,i)=>pt(s*cos(PI*i/6),s*sin(PI*i/6),d)))
      knob(inset,.176,-.003)
      const accent=j%2?honey:gold
      knob(accent,.131,.004)
      knob(accent,.084,.007)
      const {coords,idx}=batch(accent),b=coords.length/3
      coords.push(...pt(0,0,.009))
      for(const p of last)coords.push(...p)
      for(let i=0;i<12;i++)idx.push(b,b+1+i,b+1+(i+1)%12)
    }
    for(const [material,{coords,idx}] of batches){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
      geo.setIndex(idx)
      geo.computeVertexNormals()
      geo.name='set lozenge'
      mesh(root,geo,material,0,0,0)
    }
  }
  // The shaft, flutes and bowl form one continuous skin. Fine rings at
  // changes of material are cut into that profile.
  cap(root,320,.656,1.583,1.583,honey,false)
  const foot=course(root,320,[.656,1.73])
  foot(honey,[[.673,1.796],[.665,1.821],[.571,1.862],[.546,1.893],
    [.565,1.936],[.557,1.962],[.485,1.985],[.446,2.061],[.422,2.134],
    [.427,2.148],[.444,2.156],[.463,2.165],[.466,2.178]])
  foot(white,[[.462,2.193],[.446,2.2],[.415,2.203],[.398,2.211,.008],[.376,2.234,.024],
    [.364,2.28,.031],[.371,2.34,.029],[.403,2.378,.021],[.429,2.39],[.462,2.392],
    [.48,2.408],[.481,2.421],[.46,2.435],[.439,2.439]],16)
  foot(honey,[[.44,2.45],[.5,2.453],[.527,2.468],[.528,2.486],[.502,2.505],[.479,2.51]])
  const bowl=foot
  bowl(white,[[.552,2.519,.012],[.618,2.534,.023],
    [.731,2.593,.038],[.811,2.641,.038],[.863,2.695,.03],[.905,2.743,.018],
    [.934,2.778,.005],[.943,2.784],[.963,2.794],[.971,2.808],[.96,2.82],[.951,2.823]],20)
  bowl(gold,[[.948,2.83]])
  cloisonne(80,.948,2.83,2.903,jade,jade)
  const lipCourse=course(root,320,[.948,2.903])
  lipCourse(gold,[[.959,2.91]])
  lipCourse(white,[[.975,2.913],[.981,2.921],[.978,2.944],[.971,2.951],[.949,2.963],[.932,2.964]])
  lipCourse(honey,[[.911,2.954,.002,.009],[.829,2.943,.008,.022],[.684,2.951,.009,.031],
    [.55,2.982,.01,.044],[.464,3.027,.007,.039],[.421,3.058,.003,.019],[.397,3.079],[.349,3.105]],32)

  const crown=course(root,96,[.367,3.045])
  crown(brass,[[.415,3.056],[.44,3.069],[.442,3.085],[.426,3.1],[.391,3.105],
    [.375,3.142],[.362,3.15],[.347,3.153],[.346,3.162]])
  cloisonne(24,.346,3.162,3.238,dark,jade)
  const finial=course(root,96,[.346,3.238])
  finial(gold,[[.342,3.249],[.33,3.257],[.315,3.261,.006],[.305,3.274,.012,.008],
    [.255,3.32,.015,.011],[.179,3.342,.009,.004],[.119,3.347]],16)
  finial(brass,[[.15,3.354],[.154,3.363],[.143,3.371],[.112,3.378],[.1,3.391],[.091,3.414],
    [.118,3.419],[.123,3.436],[.118,3.449],[.072,3.459]])
  finial(brass,[[.108,3.464,.008],[.117,3.483,.012],[.113,3.519,.013],
    [.085,3.552,.012],[.04,3.599,.007],[.014,3.639]],12)
  cap(root,96,.014,3.639,3.659,brass)
  around(root,8,0,(g,i)=>{
    const a=group(g,0,.731)
    a.position.y=3.023
    a.rotation.x=PI/2-.31
    const spout=course(a,60,[.138,-.346])
    spout(brass,[[.142,-.316],[.154,-.277],[.154,-.263]])
    spout(gold,[[.163,-.259],[.164,-.247],[.159,-.241]])
    spout(brass,[[.136,-.231],[.119,-.222],[.119,-.217]])
    spout(jade,[[.126,-.21],[.126,-.181],[.119,-.174]])
    spout(brass,[[.11,-.169],[.106,-.164]])
    spout(gold,[[.112,-.16],[.112,-.147],[.108,-.143]])
    spout(brass,[[.098,-.138],[.087,-.112,.01],[.08,-.084,.014],
      [.074,-.044,.012],[.066,.017,.01],[.062,.053,.005],[.062,.063]],10)
    spout(gold,[[.071,.066],[.074,.071],[.074,.078],[.069,.084]])
    spout(brass,[[.062,.09]])
    spout(dark,[[.062,.123]])
    spout(gold,[[.07,.126],[.072,.131],[.071,.136],[.065,.142]])
    spout(brass,[[.077,.171]])
    spout(gold,[[.082,.175],[.084,.181],[.082,.19],[.076,.194]])
    spout(brass,[[.063,.202],[.06,.216],[.055,.22],[.041,.22],[.04,.215]])
    spout(dark,[[.039,.18]])
    cap(a,60,.039,.18,.18,dark)
    // A cusped palmette is chased in the crown of each rib. Its two
    // tapering leaves return to the stem just below the throat.
    around(a,10,0,p=>{
      for(const k of [-1,1])sweep(p,gold,[[0,-.119,.095,.003],[k*.015,-.09,.092,.005],
        [k*.013,-.062,.087,.005],[k*.004,-.023,.084,.004],[0,.03,.073,.002]],7,3)
      sweep(p,dark,[[0,-.104,.096,.002],[0,-.077,.094,.006],[0,-.036,.084,.002]],7,3)
    })
    around(a,12,.062,p=>egg(p,gold,0,.105,0,.007,.009,.005,8))

    // Head is lost as the water falls. Preserve approximate volume flux
    // along the arc, growing the boundary ripples downstream. The falling
    // sheet breaks into offset filaments and small satellites at impact.
    const phase=i*2.132
    const arc=t=>{
      const y=3.084+.344*t-1.354*t*t,z=.92+.94*t
      const v=(.344-2.708*t)/.94,dy=1/Math.sqrt(1+v*v)
      const r=.037*Math.sqrt(dy)*(.99+.025*sin(61*t+phase))
      return [t*t*.007*sin(31*t+phase),y,z,r,dy,v]
    }
    wrap(g,spray,16,69,(a,t)=>{
      const [x,y,z,r,d,v]=arc(t)
      const u=phase+40*t
      const R=r*(1+(.026+.19*t*t)*(cos(4*a+u)+.58*sin(7*a-1.63*u)+.66*cos(2*a-3*u)))
      return [x+R*sin(a),y+R*cos(a)*d,z-R*cos(a)*d*v]
    },true)
    const drop=(p,x,y,z,r,h,tilt)=>{egg(p,spray,x,y,z,r,h,r,6).rotation.x=tilt}
    for(let j=0;j<3;j++){
      const a=phase+2*j,lo=.48+rand()*.31
      wrap(g,spray,6,17,(b,s)=>{
        const t=lo+s*(1-lo),[x,y,z,r,d,v]=arc(t)
        const u=(r*.81+.028*s*s),w=.0065*(1+.43*sin(s*44+a))*(1-.7*s)
        return [x+u*sin(a)+w*sin(b),y+w*d*cos(b),z+u*cos(a)+w*cos(b)]
      },true)
      for(let k=0;k<9;k++){
        const t=.53+.468*rand(),[x,y,z,r]=arc(t),b=a+rand()*.8,s=r+t*t*(.011+rand()*.04)
        drop(g,x+s*sin(b),y,z+s*cos(b),.0022+.0027*rand(),.005+.008*rand(),-.45)
      }
    }
    const base=group(g,0,1.86)
    base.position.y=waterY
    wrap(base,spray,68,8,(a,t)=>{
      const f=sin(t*PI),wave=.5*sin(a*7+phase)+.37*cos(a*13+phase*1.61)+.2*sin(21*a)
      const r=.145-.123*t+.029*wave*f,h=.041+.047*wave
      return [r*sin(a),-.007+h*f*f+.037*t+.011*sin(11*a)*f,r*cos(a)]
    })
    around(base,23,0,p=>{
      const h=.034+.128*rand()**2,r=.078+.12*rand()
      if(rand()>.31)sweep(p,spray,[[0,.007,.052,.013],[.008,.29*h,.064,.008],[.013,.74*h,r*.65,.0037],[.015,.87*h,r*.73,.001]],5,2)
      for(let n=0;n<3;n++){
        const t=.55+rand()*.54
        drop(p,.023*rand(),h*4*t*(1-t)+.01,.074+r*t,.003+.004*rand(),.005+rand()*.007,PI*t)
      }
    })
  })
  return root
}
