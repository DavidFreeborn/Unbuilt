import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {resources} from '../src/mesh.js'

async function inspect(id,t,small=false){
 t.mock.method(globalThis,'fetch',async p=>new Response(readFileSync('public/'+p)))
 globalThis.createImageBitmap=async()=>({close(){}})
 const res=resources()
 t.after(()=>{res.dispose();delete globalThis.createImageBitmap})
 const model=await res.model(id,small)
 model.updateMatrixWorld(true)
 return model.children
}
// Test the geometry shipped to the browser, not just one aperture in
// isolation. The three satellite towers and their entrances repeat at
// different bearings, diameters and floor spacings.
const satellites=[[0,15.4,117],[Math.PI/2,10.1,94],[-Math.PI/2,10.1,94]]
const radial=(a,x,y,z)=>new T.Vector3(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a))
const down=new T.Vector3(0,-1,0)
function first(list,origin,dir,far){
 return new T.Raycaster(origin,dir,0,far).intersectObjects(list)[0]
}
test('New York satellite entrances face open landings with continuous access',async t=>{
 const list=await inspect('attraction',t)
 for(const [a,r] of satellites){
   const front=66.7+.48*r-.62
   for(const x of [-.49,.49]){
     const door=first(list,radial(a,x,5.14,front+5),radial(a,0,0,-1),5)
     assert.equal(door?.object.userData.kind,'glass','door concealed at '+a)
     let last=3.5
     for(let i=0;i<155;i++){
       const z=front+5-.024*i
       const hit=first(list,radial(a,x,6.2,z),down,3)
       assert.ok(hit,'open gap in landing')
       assert.ok(hit.point.y-last<.18&&hit.point.y-last>-.01,'interrupted route at '+z)
       last=hit.point.y
     }
     assert.ok(Math.abs(last-4.3)<.008)
   }
 }
})
test('All 24 New York balconies return at the outer facets, short of adjacent windows',async t=>{
 const list=await inspect('attraction',t)
 for(const [a,R,h] of satellites)for(let j=0;j<=7;j++){
   const y=19+(Math.floor(.8*h)-19)*j/7
   const r=R*Math.acosh(1+(1-y/h)*(Math.cosh(3.3)-1))/3.3
   const axis=66.7-4.15*y/h
   for(const side of [-1,1]){
     for(const degree of [22,55,91,100,110,122,135]){
       const angle=side*degree*Math.PI/180
       const origin=radial(a,(r+1.04)*Math.sin(angle),y+3.5+.86,axis+(r+1.04)*Math.cos(angle))
       const surface=first(list,origin,down,.23)
       if(degree<=100)assert.ok(surface&&Math.abs(surface.distance-.21)<.006,'missing deck at '+[a,j,degree])
       else assert.equal(surface?.object.userData.kind==='marble',false,'deck crossing at '+[a,j,degree])
     }
     const end=side*4*Math.PI/7
     const rail=first(list,radial(a,(r+1)*Math.sin(end),y+3.5+2,axis+(r+1)*Math.cos(end)),down,.6)
     assert.equal(rail?.object.userData.kind,'bronze','missing rail return')
   }
 }
})
test('New York comparison retains all 18 marble ribs without long chords',async t=>{
 const list=await inspect('attraction',t,true)
 const {index,attributes:{position}}=list.find(m=>m.userData.kind==='marble').geometry
 const a=new T.Vector3(),b=new T.Vector3(),ribs=new Set()
 // The first triangle can be sound even when another rib has collapsed.
 // Check all three edges of every face, including those in the upper dome.
 for(let i=0;i<index.count;i+=3)for(let j=0;j<3;j++){
   a.fromBufferAttribute(position,index.getX(i+j))
   b.fromBufferAttribute(position,index.getX(i+(j+1)%3))
   const length=a.distanceTo(b)
   assert.ok(length<20,'marble chord spans '+length+' m')
   // At 190 m the central tower has a solid course, clear of window trim.
   if(a.y<190&&b.y>=190)ribs.add(Math.round(Math.atan2(a.x,a.z)*9/Math.PI+18)%18)
 }
 assert.equal(ribs.size,18)
})
test('All four Baghdad arch chords enter collared openings clear of the glass',async t=>{
 const list=await inspect('crescent',t)
 const glass=list.filter(m=>m.userData.kind==='glass')
 for(const sign of [-1,1])for(const [angle,x,y,z] of [[110,32.5713,32.1658,-1.24755],[120,31.6580,32.4751,-3.12677]]){
   const centre=new T.Vector3(sign*x,y,z)
   // Sample a cross-section perpendicular to the chord itself. A
   // wall-normal ray can start inside the oblique tube at this scale.
   const axis=new T.Vector3(sign,-78*x/86**2,-.006*(x-40)).normalize()
   const across=new T.Vector3(0,1,0).cross(axis).normalize()
   const up=axis.clone().cross(across)

   for(let i=0;i<36;i++){
     const d=i*Math.PI/18
     for(const r of [.05,.28,.4]){
       const pt=centre.clone().addScaledVector(across,r*Math.cos(d)).addScaledVector(up,r*Math.sin(d)).addScaledVector(axis,.7)
       const dir=axis.clone().negate()
       assert.ok(!first(glass,pt,dir,1.4),'glass obstructs the arch')
       if(r===.4)assert.equal(first(list,pt,dir,1.4)?.object.userData.kind,'bronze','gap around the chord '+[angle,sign,i])
     }
   }
 }
})
