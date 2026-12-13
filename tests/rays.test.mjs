import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {resources} from '../src/mesh.js'
import {sites} from '../src/sites.js'
import {grove} from '../src/grove.js'

// Independent reference: do not invoke our traversal for the control ray.
// Include axial, grazing, off-axis, inside-out and finite collision probes.
test('Fast picking agrees with Three.js on all full models and a transformed visitor',async t=>{
 t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public/'+path)))
 globalThis.createImageBitmap=async()=>({close(){}})
 t.after(()=>{delete globalThis.createImageBitmap})
 for(const id of [...sites.map(s=>s.id),'person-accra']){
   const res=resources()
   const model=await res.model(id)
   if(id.startsWith('person-')){
      model.position.set(1,.2,3)
      model.rotation.y=.71
      model.scale.set(1.08,1.25,.93)
   }
   model.updateMatrixWorld(true)
   const standard=model.clone()
   standard.updateMatrixWorld(true)
   const bounds=new T.Box3().setFromObject(model),mid=bounds.getCenter(new T.Vector3())
   const size=bounds.getSize(new T.Vector3()),extent=size.length()
   let hits=0
   for(const [x,y,z] of [[0,0,1],[0,.3,-1],[1,0,0],[-.54,.7,.92],[0,1,0],[.76,.10,-.67],[.4,-.37,.6],[.02,.12,1]]){
     const dir=new T.Vector3(x,y,z).normalize()
     const origin=mid.clone().addScaledVector(dir,extent)
     const r=new T.Raycaster(origin,dir.negate())
     const ref=r.intersectObject(standard)[0],hit=r.intersectObject(model)[0]
     assert.equal(!!hit,!!ref,id)
     if(hit){
       hits++
       assert.ok(hit.point.distanceTo(ref.point)<1e-5,id)
       r.far=ref.distance-.0001
       assert.equal(r.intersectObject(model).length,0,id+' shortened ray')
       r.far+=.0002
       assert.ok(r.intersectObject(model).length>0,id+' collision range')
     }
   }
   assert.ok(hits>0,id)
   res.dispose()
 }
})
test('Live cypress crowns are instanced separately from the plate silhouettes',async t=>{
 t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public/'+path)))
 globalThis.createImageBitmap=async()=>({close(){}})
 t.after(()=>{delete globalThis.createImageBitmap})
 const res=resources(),{plant}=await import('../src/trees.js')
 const trees=await plant(res)
 const sprays=trees.filter(m=>m.material.alphaTest>0),branches=trees.filter(m=>!m.material.alphaTest)
 assert.equal(new Set(sprays.map(m=>m.geometry)).size,5)
 const tips=trees.filter(t=>t.name==='sprigs')
 assert.equal(tips.length,5)
 const {x,y,z}=grove()[0]
 trees.update({position:new T.Vector3(x,y+5,z)})
 assert.ok(tips.some(m=>m.count>0&&m.geometry.index.count>60000))
 trees.update({position:new T.Vector3(0,0,301)})
 assert.ok(tips.every(m=>m.count===0))
 for(const set of [sprays,branches]){
   assert.equal(set.reduce((n,m)=>n+m.count,0),grove().length)
   assert.ok(set.every(m=>m.isInstancedMesh))
 }
 res.dispose()
})
