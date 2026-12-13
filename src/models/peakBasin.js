// A suspended pool with a clear opening of 31.5 by 7.5 m. All wet surfaces,
// ladder returns and the underside tray are separate from the water mesh.
import * as T from 'three'
import {studio} from './visions.js'

export function fitPool(g,mat){
  const {mesh,box,cylinder,metal,marble,concrete,rand,group}=studio(mat,1984)
  const zinc=metal(0x9caaaf),silver=metal(0xbcc8ce),dark=metal(0x364451)
  const grout=concrete(0x889a9c),glaze=marble(0xffffff)
  const water=mat('water',0x4d9caa,1)
  const L=31.5,D=7.5,Y=24,B=22.49,H=1.588
  box(g,0,22.252,0,33,.324,8.42,zinc)
  box(g,0,B-.048,0,L+.112,.081,D+.112,grout)
  for(const k of [-1,1]){
    box(g,0,23.205,k*3.984,33,1.697,.452,zinc)
    box(g,k*16.129,23.205,0,.742,1.697,7.519,zinc)
  }
  // A small bevel catches the light at each tile joint. Keep continuous
  // planar normals across the centre of each piece and a dark grout bed
  // below the cut edges. The 150 mm module fills the width exactly.
  const positions=[],normals=[],colours=[],index=[]
  const styles=[0x8ab8bb,0x9dc1be,0xbcd8cf,0x98bbbd,0xb9d6d3,0x8ab1ba,
    0x244f68,0x306c7f,0x558991,0xd2decf].map(h=>new T.Color(h))
  function slab(c,u,v,halfU,halfV,j){
    const b=positions.length/3
    const U=u.clone().multiplyScalar(halfU),V=v.clone().multiplyScalar(halfV)
    const outward=new T.Vector3().crossVectors(u,v).normalize()
    const tint=styles[j].clone().multiplyScalar(.941+rand()*.106)
    const normal=outward.toArray()
    for(let layer=0;layer<2;layer++){
      const light=layer?.721:1
      for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const p=c.clone().addScaledVector(U,s).addScaledVector(V,t)
        if(layer)p.addScaledVector(u,s*.00281).addScaledVector(v,t*.00281).addScaledVector(outward,-.0088)
        positions.push(...p.toArray())
        normals.push(...normal)
        colours.push(tint.r*light,tint.g*light,tint.b*light)
      }
    }
    index.push(b,b+1,b+2,b,b+2,b+3)
    for(let k=0;k<4;k++){
      const a=b+k,e=b+(k+1)%4
      index.push(a,a+4,e+4,a,e+4,e)
    }
  }
  const X=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,-1)
  const randomTile=()=>Math.floor(rand()*6)
  const cols=210,rows=50,lanes=[8,24,41]
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const p=Math.min(i,cols-i-1),q=Math.min(j,rows-j-1)
    let colour=randomTile()
    if(q===0||p===0)colour=9
    else if(q===1||p===1)colour=7
    else if(q===2||p===2)colour=8
    if(lanes.includes(j)&&p>=10||p===10&&lanes.some(c=>Math.abs(c-j)<4))colour=6
    slab(new T.Vector3((i+.5)*.15-L/2,B,D/2-(j+.5)*.15),X,Z,.071,.071,colour)
  }
  // The vertical mosaics turn the corner and carry a blue band just
  // below the waterline. The end-wall targets align with the lane tiles.
  for(const k of [-1,1]){
    for(const end of [false,true]){
      const n=end?rows:cols
      const u=end?new T.Vector3(0,0,k):new T.Vector3(-k,0,0)
      for(let i=0;i<n;i++)for(let j=0;j<11;j++){
        const h=H/11
        const c=new T.Vector3(end?k*L/2:(i+.5)*.15-L/2,B+h*(j+.5),end?D/2-(i+.5)*.15:k*D/2)
        let colour=randomTile()
        if(j===0||j===10)colour=9
        else if(j===9)colour=7
        else if(j===8)colour=8
        if(end&&j<8&&(lanes.includes(i)||j===5&&lanes.some(x=>Math.abs(x-i)<3)))colour=6
        slab(c,u,up,.071,h/2-.004,colour)
      }
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,values] of [['normal',normals],['position',positions],['color',colours]])
    geo.setAttribute(name,new T.Float32BufferAttribute(values,3))
  geo.setIndex(index)
  mesh(g,geo,glaze,0,0,0)
  mesh(g,new T.PlaneGeometry(L,D),water,0,Y,0).rotation.x=-Math.PI/2

  for(const k of [-1,1]){
    // A continuous tubular rail bends into a submerged wall socket. Each
    // stair tread has its own rolled nosing and three non-slip strips.
    const ladder=group(g,k<0?Math.PI:0,k*D/2,k*11.839)
    for(const x of [-.302,.302]){
      const path=new T.CurvePath()
      const p=(y,z)=>new T.Vector3(x,y,z)
      const line=(a,b)=>path.add(new T.LineCurve3(p(...a),p(...b)))
      const bend=(a,b,c,d)=>path.add(new T.CubicBezierCurve3(p(...a),p(...b),p(...c),p(...d)))
      line([24.119,.411],[24.614,.411])
      bend([24.614,.411],[25.057,.411],[25.02,-.305],[24.594,-.305])
      line([24.594,-.305],[22.851,-.305])
      bend([22.851,-.305],[22.716,-.305],[22.697,-.248],[22.697,-.129])
      line([22.697,-.129],[22.697,.012])
      mesh(ladder,new T.TubeGeometry(path,84,.031,12,false),silver,0,0,0)
      cylinder(ladder,x,24.143,.411,.092,.031,silver,24,.062)
      cylinder(ladder,x,24.169,.411,.048,.031,dark,16)
      cylinder(ladder,x,22.697,-.023,.096,.066,silver,24).rotation.x=Math.PI/2
    }
    for(let j=0;j<5;j++){
      const h=23.906-.259*j
      box(ladder,0,h,-.291,.571,.051,.143,silver)
      cylinder(ladder,0,h,-.365,.024,.562,silver,12).rotation.z=Math.PI/2
      for(let t=-1;t<=1;t++)box(ladder,0,h+.027,-.291+t*.037,.493,.009,.019,dark)
      for(const x of [-.302,.302])cylinder(ladder,x,h,-.305,.041,.075,silver,14)
    }
    for(let i=-2;i<=2;i++){
      const x=i*5.191
      cylinder(g,x,23.362,k*3.732,.109,.044,silver,20).rotation.x=Math.PI/2
      cylinder(g,x,23.362,k*3.706,.069,.022,dark,16).rotation.x=Math.PI/2
    }
  }
}
