// Jointed pavements, cut stone flights and folded copper sheets at Fuji.
// Every step and all of the sheet folds belong to continuous surfaces.
import * as T from 'three'
import {studio} from './visions.js'

function sheet(){
  const p=[],n=[],rgb=[],tris=[]
  function vertex(x,y,z,nx,ny,nz,gain=1){
    const i=p.length/3
    p.push(x,y,z)
    const len=Math.hypot(nx,ny,nz)
    n.push(nx/len,ny/len,nz/len)
    rgb.push(gain,gain,gain)
    return i
  }
  function quad(a,b,c,d){tris.push(a,b,c,a,c,d)}
  function geometry(){
    const geo=new T.BufferGeometry()
    for(const [key,A] of [['position',p],['normal',n],['color',rgb]])
      geo.setAttribute(key,new T.Float32BufferAttribute(A,3))
    geo.setIndex(tris)
    return geo
  }
  return {vertex,quad,geometry}
}

export function fujiDetails(mat){
  const {mesh,box,limestone,panel}=studio(mat,1942)
  function stairs(g,width,z,h,count,run,base=0){
    const dz=run/count,rise=h/count
    const section=[[0,h,1,.216]]
    // Quarter-round nosings and a small cove into the lower tread.
    // Each riser meets the nose directly, with no overhanging cap strip.
    for(let i=1;i<=count;i++){
      const d=dz*i,v=h-rise*(i-1),floor=v-rise
      section.push([d-.041,v,1,.154],[d-.021,v,1,.24],
        [d-.008,v-.004,.901,.45],[d-.002,v-.012,.67,.769],
        [d,v-.024,.472,.89],[d,v-.097,.437,.899],[d,floor+.012,.493,.871])
      if(i<count)section.push([d+.004,floor+.003,.707,.707],[d+.012,floor,.977,.244])
      else section.push([d,floor,.29,.957])
    }
    const surface=sheet(),bays=Math.round(width/2.31),unit=width/bays
    for(let j=0;j<bays;j++){
      const offset=-width*.5+unit*j
      const tint=.986+.012*Math.cos(j*7.41)
      const xs=[[0,-.003,.83],[.009,0,.997],[unit-.009,0,.997],[unit,-.003,.83]]
      for(let i=0;i<section.length;i++){
        const [depth,y,u,v]=section[i]
        for(let a=0;a<xs.length;a++){
          const [x,s,en]=xs[a]
          const t=surface.vertex(offset+x,Math.max(0,y+u*s),depth+v*s,0,u,v,tint*en)
          if(i&&a)surface.quad(t-5,t-1,t,t-4)
        }
      }
    }
    const stone=limestone(0xc7bfae)
    mesh(g,surface.geometry(),stone,0,base,z)
    for(const s of [-1,1]){
      const pts=section.map(([a,b])=>[s*a,b])
      const cap=panel(g,-s*width/2,base,z,[[0,0],...pts],.015,stone,0)
      cap.rotation.y=-s*Math.PI/2
    }
    box(g,0,base+h*.5-.007,z+.002,width,h-.014,.011,stone)
  }

  function pavement(g,x,y,z,w,d,m){
    // Four close-set chamfers meet a flush stone-coloured joint. Black
    // holes at the corners of the old separated slabs are thereby closed.
    const surface=sheet()
    for(const [offset,drop,shade] of [[0,.004,.794],[.012,0,.996]]){
      for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
        surface.vertex(a*(w/2-offset),-drop,b*(d/2-offset),0,1,0,shade)
      }
    }
    for(let j=0;j<4;j++)surface.quad(j,(j+1)%4,4+(j+1)%4,4+j)
    surface.quad(4,5,6,7)
    mesh(g,surface.geometry(),m,x,y,z)
  }

  function copperRoof(plane,length,metal){
    const folds=sheet(),half=length*.5,bays=160,step=98/bays
    const joint=[[0,.532,0],[.009,.53,.34],[.012,.516,.56],[.019,.498,.245],[.032,.494,.047],
      [step-.032,.494,-.047],[step-.019,.498,-.245],[step-.012,.516,-.56],[step-.009,.53,-.34],[step,.532,0]]
    for(let i=0;i<bays;i++){
      const stations=[[-half,0,0]]
      for(let j=-4;j<=4;j++){
        const z=j*4.53+(i%2?.68:-.68)
        // A modest return lip is pressed into the pan, stopped against
        // the standing seam. No nails or narrow rods protrude through it.
        stations.push([z-.086,0,0],[z-.018,.012,-.103],[z,.011,.127],[z+.013,0,.061])
      }
      stations.push([half-.053,0,0],[half,0,.26],[half+.034,-.031,.67],[half+.077,-.115,.76])
      const tint=.994+.013*Math.sin(i*3.71)
      for(let j=0;j<stations.length;j++){
        const [z,y,nz]=stations[j]
        for(let a=0;a<joint.length;a++){
          const [u,v,nx]=joint[a],onPan=a>2&&a<7
          const q=folds.vertex(-49+i*step+u,v+(onPan||z>=half?y:0),z,nx,1,onPan||z>=half?nz:0,tint)
          const m=joint.length
          if(j&&a)folds.quad(q-m-1,q-1,q,q-m)
        }
      }
    }
    mesh(plane,folds.geometry(),metal,0,0,0)
    for(const k of [-1,1])box(plane,k*48.971,.479,0,.069,.096,length,metal)
  }
  return {stairs,pavement,copperRoof}
}
