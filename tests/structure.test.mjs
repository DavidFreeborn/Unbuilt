import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {resources} from '../src/mesh.js'

async function inspect(id,t){
 t.mock.method(globalThis,'fetch',async p=>new Response(readFileSync('public/'+p)))
 globalThis.createImageBitmap=async()=>({close(){}})
 const res=resources()
 t.after(()=>{res.dispose();delete globalThis.createImageBitmap})
 const model=await res.model(id)
 model.updateMatrixWorld(true)
 return model.children
}
const down=new T.Vector3(0,-1,0)
const trace=(list,x,z,height)=>new T.Raycaster(new T.Vector3(x,height,z),down).intersectObjects(list)
test('Ouagadougou has a clear garden through every storey and a continuous edge',async t=>{
 const list=await inspect('ouaga',t)
 // Test the projected triangles as well as their vertices. An overhanging
 // beam can have both ends outside the disk and still cut through it.
 const centre=new T.Vector3(22,0,9),tri=new T.Triangle(),q=new T.Vector3()
 for(const {geometry} of list){
   const p=geometry.attributes.position,idx=geometry.index
   for(let i=0;i<idx.count;i+=3){
     for(const [offset,v] of [tri.a,tri.b,tri.c].entries()){
       v.fromBufferAttribute(p,idx.getX(i+offset));v.y=0
     }
     tri.closestPointToPoint(centre,q)
     assert.ok(q.distanceTo(centre)>8.7,'intrusion at '+q.toArray())
   }
 }
 for(let i=0;i<160;i++){
   const a=(i+.5)*Math.PI/80
   const x=22+9.06*Math.sin(a),z=9+9.06*Math.cos(a)
   const hit=trace(list,x,z,34)[0]
   assert.ok(hit&&Math.abs(hit.point.y-((1+(55.1-z)/.47)*29.58/170+.24))<.008)
 }
})
for(const [id,level,bed,centres] of [['hassan',2.08,1.73,[[0,57],[-41,-33],[41,-33]]],['peak',24,22.49,[[-17,15.6]]]]){
 test(id+' has an open water surface and a separate tiled bed',async t=>{
   const list=await inspect(id,t),water=list.filter(x=>x.userData.kind==='water')
   assert.equal(water.length,1)
   assert.equal(water[0].castShadow,false)
   const pos=water[0].geometry.attributes.position
   for(let i=0;i<pos.count;i++)assert.ok(Math.abs(level-pos.getY(i))<.001)
   for(const [x,z] of centres)for(let i=0;i<24;i++){
      const a=(i+.19)*Math.PI/12
      const xx=x+2.44*Math.sin(a),zz=z+2.44*Math.cos(a)
      const top=trace(water,xx,zz,level+.083)[0]
      assert.ok(top&&Math.abs(top.point.y-level)<.001)
      const bottom=trace(list,xx,zz,level-.023)[0]
      assert.ok(bottom&&Math.abs(bottom.point.y-bed)<.04,[x,z,i,bottom?.point.y].join(' '))
   }
 })
}
test('All palace glazing is vertical or inclined, with no horizontal glass roofs',async t=>{
 const list=await inspect('soviets',t)
 const glass=list.filter(o=>['glass','curtain'].includes(o.userData.kind))
 let seen=0
 for(const {geometry:g} of glass){
   const v=g.attributes.position,ix=g.index.array
   for(let k=0;k<ix.length;k+=3){
     const y=v.getY(ix[k]),b=v.getY(ix[k+1]),c=v.getY(ix[k+2])
     assert.ok(Math.max(y,b,c)-Math.min(y,b,c)>.001,'horizontal glass '+y)
     seen++
   }
 }
 assert.ok(seen>100)
})
test('The lighthouse ramp wall closes across transverse and vertical panel joints',async t=>{
 const list=await inspect('melnikov',t)
 // Aim across the joint at three heights above and below its nominal bed.
 // The outer folded seam is 48 mm proud of the datum. The core is recessed.
 for(const row of [1,5,10,18,22]){
   for(let i=0;i<132;i++)for(const dt of [.002,.491,.998]){
     const angle=(i+dt)*Math.PI/66
     const v=new T.Vector3(Math.sin(angle),0,Math.cos(angle))
     for(const dy of [-.013,.009]){
       const y=36+row*137/24+dy,r=43.7-(y-36)*.181
       const origin=v.clone().multiplyScalar(r+.62);origin.y=y
       const ray=new T.Raycaster(origin,v.clone().negate(),0,.64)
       assert.ok(ray.intersectObjects(list).length,'open panel at '+i+' / '+row+' / '+dy)
     }
   }
 }
})
test('The visible face of the Rabat bowl band has an unbroken outer surface',async t=>{
 const list=(await inspect('hassan',t)).filter(m=>!['water','jet'].includes(m.userData.kind))
 for(let i=0;i<720;i++){
   const a=(i+.263)*Math.PI/360,v=new T.Vector3(Math.sin(a),0,Math.cos(a))
   for(const y of [2.835,2.852,2.866,2.881,2.898]){
     const p=new T.Vector3(0,y,57).addScaledVector(v,1.029)
     const hit=new T.Raycaster(p,v.clone().negate(),0,.09).intersectObjects(list)
     assert.ok(hit.length,'missing inlay at '+i+' / '+y)
   }
 }
})

test('The hotel casement has four corners and one reflection normal across the pane',async t=>{
 const list=await inspect('attraction',t)
 const normals=new Set(),corners=[]
 for(const mesh of list.filter(m=>m.userData.kind==='glass')){
   const {position,normal}=mesh.geometry.attributes
   for(let i=0;i<position.count;i++){
     if(Math.abs(position.getX(i)-1.77)>1.8||Math.abs(position.getY(i)-131.4)>2||Math.abs(position.getZ(i)-51.8)>3)continue
     normals.add(new T.Vector3().fromBufferAttribute(normal,i).toArray().join('/'))
     corners.push(new T.Vector3().fromBufferAttribute(position,i))
   }
 }
 assert.equal(corners.length,4)
 assert.equal(normals.size,1)
 const plane=new T.Plane().setFromCoplanarPoints(...corners)
 assert.ok(Math.abs(plane.distanceToPoint(corners[3]))<.008)
})
