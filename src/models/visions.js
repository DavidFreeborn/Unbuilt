import * as T from 'three'
import {workshop} from './workshop.js'

export const tau=Math.PI*2
export const polar=(angle,y,r)=>[Math.sin(angle)*r,y,Math.cos(angle)*r]
export function studio(mat,seed){
  const shop=workshop(mat,seed)
  const {group,box,cylinder,mesh,root}=shop
  const type=kind=>colour=>mat(kind,colour,1)
  const paint=type('stone'),metal=type('metal'),shine=type('glass')
  const ashlar=type('ashlar'),wood=type('wood'),concrete=type('concrete')
  const marble=type('marble'),gilt=type('gold'),tile=type('roof'),plain=type('plain')
  const bronze=type('bronze'),copper=type('copper'),iron=type('iron')
  const granite=type('granite'),limestone=type('limestone'),ceramic=type('tile')
  // Revolved mouldings. Open profiles terminate inside the adjoining blocks.
  function turn(g,x,y,z,profile,m,n=24){
    const geo=new T.LatheGeometry(profile.map(pt=>new T.Vector2(...pt)),n)
    return mesh(g,geo,m,x,y,z)
  }
  // A tapering square pier assembled from mitred courses. The diagonal faces
  // are cut back at the corners. The same section may flare at the capital.
  function chamfer(g,x,y,z,w,d,profile,m,cut=.12){
    const points=[],sides=[]
    const edge=1-2*cut
    const cross=[[-edge,1],[edge,1],[1,edge],[1,-edge],[edge,-1],[-edge,-1],[-1,-edge],[-1,edge]]
    for(const [height,sw,sd=sw] of profile){
      const b=points.length
      for(const [dx,dz] of cross)points.push([x+dx*w*sw*.5,y+height,z+dz*d*sd*.5])
      if(!b)continue
      for(let j=0;j<8;j++){
        const a=b+j,c=b+(j+1)%8
        sides.push([a-8,c-8,c,a])
      }
    }
    sides.push(cross.map((_,i)=>7-i),cross.map((_,i)=>points.length-8+i))
    return faces(g,points,sides,m)
  }
  // An extruded section in the horizontal plane, specified in model coordinates.
  function plan(g,points,y,depth,m){
    const v=shop.panel(g,0,y+depth,0,points,depth,m,0)
    v.rotation.x=Math.PI/2
    return v
  }
  // A flat-shaded solid with a separate quadrilateral at each face.
  function faces(g,points,sides,m){
    const geo=new T.BufferGeometry(),coords=[]
    for(const s of sides)for(let i=2;i<s.length;i++)coords.push(...points[s[0]],...points[s[i-1]],...points[s[i]])
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    geo.computeVertexNormals()
    return mesh(g,geo,m,0,0,0)
  }
  function beam(g,a,b,width,finish,depth=width){
    const from=new T.Vector3(...a),to=new T.Vector3(...b)
    const delta=to.clone().sub(from)
    const p=from.lerp(to,.5)
    const bar=box(g,p.x,p.y,p.z,width,delta.length(),depth,finish)
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
    return bar
  }
  function around(g,count,r,f,offset=0){
    for(let i=0;i<count;i++){
      const a=offset+tau*i/count
      const h=group(g,a)
      h.position.set(...polar(a,0,r))
      f(h,i,a)
    }
  }
  function ball(g,x,y,z,r,m,n=16,v=r){
    const globe=mesh(g,new T.SphereGeometry(r,n,Math.round(n*.6)),m,x,y,z)
    globe.scale.y=v/r
    return globe
  }
  function stairs(g,width,z,height,n,run,stone,base=0){
    // Separate treads with staggered butt joints and a projecting nosing.
    const going=run/n,cap=height/n*.31,bays=Math.max(2,Math.round(width/1.67))
    for(let j=0;j<n;j++){
      const h=height*(1-j/n),centre=z+(j+.5)*going
      box(g,0,base+(h-cap)/2,centre,width,h-cap,going,stone)
      const blocks=bays+j%2
      for(let k=0;k<blocks;k++){
        const x=width*((k+.5)/blocks-.5)
        box(g,x,base+h-cap*.5,centre+.017,width/blocks-.009,cap,going+.034,stone)
      }
    }
  }
  function ring(g,x,y,z,r,w,h,m,n=48){
    const profile=[[r-w,-h/2],[r,-h/2],[r,h/2],[r-w,h/2],[r-w,-h/2]]
    mesh(g,new T.LatheGeometry(profile.map(pt=>new T.Vector2(...pt)),n),m,x,y,z)
  }
  function stack(g,x,y,z,r,m,profile,n=16){
    for(let i=0;i<profile.length-1;i++){
      const [a,lo,tint]=profile[i], [b,hi]=profile[i+1]
      if(hi>lo)cylinder(g,x,y+(lo+hi)*.5,z,r*a,hi-lo,tint||m,n,r*b)
    }
  }
  return {...shop,paint,metal,shine,beam,around,ball,stairs,ring,stack,root,
    type,ashlar,wood,concrete,marble,gilt,tile,plain,faces,plan,
    turn,chamfer,bronze,copper,iron,granite,limestone,ceramic}
}
