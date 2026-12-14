// Sample the decoded, referenced vertices to guard both packaged Palace meshes.
// +Z is the front of the palace in the longitudinal section. The figure points
// along that axis, with one hand near the face elevation and the other lowered.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'

await decoder.ready
function decode(folder){
  const raw=gunzipSync(readFileSync('public/'+folder+'/soviets.bin'))
  let cursor=raw.indexOf(10)+1
  const {parts,min,size,stride=16}=JSON.parse(raw.subarray(0,cursor))
  let rim=0
  const statue=[],slices=[111,163,234,295].map(y=>({y,r:0}))
  for(const part of parts){
    const [a,b]=part.bytes
    const v=new Uint8Array(part.count*stride),ix=new Uint32Array(3*part.triangles)
    decoder.decodeVertexBuffer(v,part.count,stride,raw.subarray(cursor,cursor+a))
    decoder.decodeIndexBuffer(new Uint8Array(ix.buffer),ix.length,4,raw.subarray(cursor+a,cursor+a+b))
    cursor+=a+b
    const words=new Uint16Array(v.buffer)
    const coord=(i,d)=>min[d]+size[d]*words[i*(stride/2)+d]/65535
    if(part.kind==='monel'){
      for(const i of new Set(ix))statue.push([coord(i,0),coord(i,1),coord(i,2)])
    }else if(folder==='models'){
      for(const i of ix)if(Math.abs(coord(i,1)-316.5)<.02)rim=Math.max(rim,Math.hypot(coord(i,0),coord(i,2)))
      for(let i=0;i<ix.length;i+=3){
        const a=ix[i],b=ix[i+1],c=ix[i+2]
        if(part.kind==='glass')assert.ok(coord(a,1)!==coord(b,1)||coord(a,1)!==coord(c,1),'no horizontal glass covers at drum levels')
        for(const s of slices)for(const [p,q] of [[a,b],[b,c],[c,a]]){
          const yp=coord(p,1),yq=coord(q,1)
          if(yp<=s.y&&yq>s.y){
            const u=(s.y-yp)/(yq-yp)
            const x=coord(p,0)*(1-u)+coord(q,0)*u
            const z=coord(p,2)*(1-u)+coord(q,2)*u
            if(Math.abs(x)<z*.18)s.r=Math.max(s.r,Math.hypot(x,z))
          }
        }
      }
    }
  }
  return {statue,slices,rim}
}
for(const folder of ['models','scale'])test('Moscow '+folder+' mesh retains the 1939 proportions, gesture and cap',()=>{
  const {statue,slices,rim}=decode(folder)
  let crown=-Infinity,feet=Infinity,tip=[0,0,0]
  for(const p of statue){
    crown=Math.max(crown,p[1])
    feet=Math.min(feet,p[1])
    if(p[2]>tip[2])tip=p
  }
  assert.ok(Math.abs(crown-416.5)<.02&&Math.abs(feet-316.5)<.05,[feet,crown])
  assert.ok(tip[2]>54&&Math.abs(tip[0])<6&&tip[1]>400&&tip[1]<414,tip)
  assert.ok(statue.some(([x,y,z])=>z< -17&&y>355&&y<368&&Math.abs(x)<9),'left arm down')
  assert.ok(statue.some(([x,y,z])=>x< -3&&x> -7&&z< -19&&y>351&&y<353.3),'folded cap below the lowered hand')
  assert.ok(statue.every(([,y,z])=>y>=360||z>=-23),'cap stays close to the thigh')
  if(folder==='models'){
    assert.ok(statue.every(([x,y,z])=>y>316.52||Math.hypot(x,z)<rim-.02),'both soles sit on the plinth')
    assert.ok(statue.some(([,y,z])=>z>tip[2]-7&&y<tip[1]-3),'other fingers folded')
    const finger=statue.filter(p=>p[2]>tip[2]-1.1)
    assert.ok(finger.length>12&&finger.every(([x,y])=>Math.hypot(x-tip[0],y-tip[1])<2.1),'single extended finger')
    // The outer rib line narrows in three stages below the plinth.
    const [a,b,c,d]=slices.map(s=>s.r)
    assert.ok(Math.abs(a-63.5)<1&&Math.abs(b-40.5)<1&&Math.abs(c-27.5)<1&&Math.abs(d-22.5)<1,JSON.stringify(slices))
  }
})
test('The folded cap is centred under the left fist with a broad grip and an attached peak',async()=>{
  const T=await import('three')
  const {studio}=await import('../src/models/monumental.js')
  const {figure}=await import('../src/models/lenin.js')
  const shop=studio((kind,color)=>new T.MeshStandardMaterial({color,side:T.DoubleSide}),1939)
  figure(shop)
  shop.root.updateMatrixWorld(true)
  const hand=shop.root.getObjectByName('Left hand')
  const cap=shop.root.getObjectByName('Cap')
  const visor=cap.getObjectByName('Visor')
  const crown=cap.getObjectByName('Folded crown')
  const at=(o,i)=>new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld)
  function occupied(o,limit=Infinity){
    const box=new T.Box3()
    for(const i of new Set(o.geometry.index.array)){
      const p=at(o,i)
      if(p.y<limit)box.expandByPoint(p)
    }
    return box
  }
  // The old visor touched the hand, but left the cap displaced laterally
  // by more than the width of the fist. Check the silhouette in both axes.
  const fist=occupied(hand,360)
  const cloth=occupied(crown).union(occupied(visor))
  const delta=cloth.getCenter(new T.Vector3()).sub(fist.getCenter(new T.Vector3()))
  assert.ok(Math.hypot(delta.x,delta.z)<2.1,'mass of the cap under the hand')
  const drop=fist.min.y-cloth.min.y
  assert.ok(drop>3&&drop<5.5,'cap projects '+drop+' m below the fingers')
  assert.ok(cloth.max.y-fist.min.y>2.5,'cloth gathered into the fist')

  // Trace closed cross sections of the two pieces. A point contact or
  // a single corner of the bill in the fingers must not count as a grip.
  function contactRows(piece,other){
    const step=piece.geometry.userData.wrap+1
    const n=piece.geometry.attributes.position.count
    const ray=new T.Raycaster()
    let touched=0
    for(let row=0;row<n;row+=step*2){
      let hits=0
      for(let i=row;i<row+step-1;i++){
        const a=at(piece,i),d=at(piece,i+1).sub(a)
        ray.far=d.length()
        if(!ray.far)continue
        ray.set(a,d.normalize())
        if(ray.intersectObject(other,false).length&&++hits>=2){touched++;break}
      }
    }
    return touched
  }
  assert.ok(contactRows(crown,hand)>=10,'fingers wrap the gathered crown')
  assert.ok(contactRows(visor,crown)>=4,'peak is set into the band')
})
