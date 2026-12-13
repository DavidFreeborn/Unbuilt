import * as T from 'three'
import {sprigs,undergrowth} from './sprigs.js'
import {grove} from './grove.js'

// The main trunk is in the baked building. These lightweight instances
// carry the scaffold boughs, ascending leaders and folded terminal sprays.
// The same branches are visible from the first frame to the closest view.
function crown(shape){
 let seed=3749+shape*103
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const fine=sprigs(shape)
 const pts=[],normals=[],uv=[],colour=[],index=[],wood=[],tri=[],bast=[]
 const lean=(rand()-.5)*.23, fullness=.62+rand()*.21
 const V=T.Vector3
 function bough(base,end,r,side){
   const dir=new V().subVectors(end,base).normalize()
   const cross=dir.clone().cross(side).normalize()
   const w=dir.clone().cross(cross).normalize()
   const start=wood.length/3,n=r>.015?6:4
   for(let i=0;i<n;i++){
     const a=i*Math.PI*2/n
     const v=w.clone().multiplyScalar(r*Math.cos(a)).addScaledVector(cross,r*Math.sin(a))
     const brightness=.68+.46*Math.abs(Math.sin(a*4.43+base.y*7.81))
     wood.push(...base.clone().add(v).toArray(),...end.clone().addScaledVector(v,.046).toArray())
     bast.push(brightness,brightness*.93,brightness*.887,.65,.61,.42)
     const j=start+i*2,k=start+(i+1)%n*2
     tri.push(j,j+1,k,j+1,k+1,k)
   }
 }
 function fan(base,side,radial,rise,rake,span,tone,outer){
   const o=pts.length/3,twist=rand()*1.82-.91
   const variant=Math.floor(rand()*4)
   const right=side.clone().multiplyScalar(Math.cos(twist)).addScaledVector(radial,Math.sin(twist))
   const face=radial.clone().multiplyScalar(Math.cos(twist)).addScaledVector(side,-Math.sin(twist))
   const up=new V(0,rise,0).addScaledVector(radial,rake).addScaledVector(side,(rand()-.5)*span*.84)
   if(outer)fine.shoot(base,up,right,face,tone,span)
   if(outer||tone<.45)bough(base,base.clone().addScaledVector(up,.63),.0087,right)
   const bow=span*(rand()*.25+.17)
   for(const x of [-.5,0,.5])for(const y of [0,1]){
     const p=base.clone().addScaledVector(right,span*x).addScaledVector(up,y)
       .addScaledVector(face,-Math.abs(x)*bow*(1+y))
     const n=radial.clone().addScaledVector(right,1.04*x).addScaledVector(face,.23)
     n.y=.29+y*.46
     pts.push(...p.toArray());normals.push(...n.normalize().toArray())
     uv.push((variant%2+x+.5)*.5,(Math.floor(variant/2)+y)*.5)
     const g=tone*(.41+.76*y)
     colour.push(g*.647,g*.699,g*1.13)
   }
   index.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5)
 }
 for(let j=0;j<52;j++){
   const a=j*2.399963+.41*rand(),t=(j+.32)/52,h=.81+8.04*t
   const radius=Math.pow(1-t**2.21,fullness)*Math.min(1,.5+8*t)
   const R=radius*(.724+.29*rand()),H=1.36+rand()*.74
   const side=new V(Math.cos(a),0,-Math.sin(a)),radial=new V(Math.sin(a),0,Math.cos(a))
   const base=new V(lean*t*t,h,0)
   const end=base.clone().addScaledVector(radial,R)
   end.y+=H*.68
   bough(base,end,.033*(1-.52*t),side)
   for(let i=0;i<7;i++){
     const f=(i+.81)/7.013
     const tip=base.clone().lerp(end,f)
     const s=(i%2?1:-1)*(.11+.26*rand())*(.21+.79*radius)
     const l=.73+rand()*.65
     const lateral=side.clone().addScaledVector(radial,-s*.7).normalize()
     const outward=radial.clone().addScaledVector(side,s*1.53).normalize()
     const v=(.37+.63*radius)*(.7+.39*rand())
     fan(tip,lateral,outward,l*(.99+.32*f),(.201+.27*rand())*R,Math.min(l*1.05,v*1.16),(.54+f*.54)*(.77+.41*t)*(.73+.61*rand()),i>=4)
   }
 }
 const g=new T.BufferGeometry(),b=new T.BufferGeometry()
 for(const [name,data,k] of [['position',pts,3],['normal',normals,3],['uv',uv,2],['color',colour,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,k))
 g.setIndex(index)
 b.setAttribute('position',new T.Float32BufferAttribute(wood,3))
 b.setAttribute('color',new T.Float32BufferAttribute(bast,3))
 b.setIndex(tri);b.computeVertexNormals()
 return [g,b,fine.finish()]
}
export function plant({lib}){
 // Keep the five small templates and their placement buffers with the
 // prepared materials. The mesh handles have only one parent at a time.
 return lib.cypresses??=buildGrove(lib).catch(e=>{delete lib.cypresses;throw e})
}
async function buildGrove(res){
 const trees=grove(),mat=await res.finish('cypress'),list=[],templates=[]
 const bark=res.own(new T.MeshLambertMaterial({color:0x534432,vertexColors:true}))
 const dummy=new T.Object3D()
 // Split the rings into compact sectors so a close-up does not submit
 // hundreds of crowns behind the viewer to the rasterizer.
 for(let k=0;k<5;k++){
   const parts=crown(k).map(res.own)
   templates.push(parts.pop())
   for(let sector=0;sector<8;sector++){
     const row=trees.filter(t=>t.shape===k&&Math.floor((Math.atan2(t.x,t.z)+Math.PI)*4/Math.PI)===sector)
     if(!row.length)continue
     for(const [part,geom] of parts.entries()){
       const mesh=res.own(new T.InstancedMesh(geom,part?bark:mat,row.length))
       row.forEach(({x,y,z,h,r,angle},i)=>{
         dummy.position.set(x,y,z);dummy.rotation.y=angle
         dummy.scale.set(r,h/10.4,r);dummy.updateMatrix()
         mesh.setMatrixAt(i,dummy.matrix)
         const lum=.86+.2*Math.cos(i*1.673+angle)
         mesh.setColorAt(i,new T.Color(lum,lum,lum*(.87+.26*Math.sin(angle))))
       })
       mesh.raycast=()=>{}
       mesh.castShadow=!part;mesh.receiveShadow=true
       list.push(mesh)
     }
   }
 }
 undergrowth(trees,res,templates,list)
 return list
}