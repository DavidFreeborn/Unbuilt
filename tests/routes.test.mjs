import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {resources} from '../src/mesh.js'

// Trace the triangles that reach the viewer including scale and cornices.
async function inspect(id,t){
  t.mock.method(globalThis,'fetch',async p=>new Response(readFileSync('public/'+p)))
  globalThis.createImageBitmap=async()=>({close(){}})
  const res=resources()
  t.after(()=>{res.dispose();delete globalThis.createImageBitmap})
  const model=await res.model(id)
  model.updateMatrixWorld(true)
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  function floor(x,z,height){
    ray.ray.origin.set(x,height,z)
    const hit=ray.intersectObjects(model.children)[0]
    assert.ok(hit,'no floor at '+[x,z])
    return hit.point.y
  }
  return {floor,list:model.children}
}

test('Melnikov promenade clears the rear porch and the clerestory and reaches both landings',async t=>{
  const {floor,list}=await inspect('melnikov',t)
  for(const [lo,hi,angle,turns] of [[18.95,36,.58,.83],[36,173,-1.12,5.73]]){
    let previous=lo,head
    const n=Math.ceil(turns*1000)
    for(let i=1;i<n;i++){
      const a=angle+turns*2*Math.PI*i/n
      const r=lo<36?59.25:43.7-(previous-36)*.181+2.4
      const x=r*Math.sin(a),z=r*Math.cos(a),y=floor(x,z,previous+2.1)
      assert.ok(y-previous>-.02&&y-previous<.08,'interrupted ramp at '+[x,z]+' from '+previous+' to '+y)
      const point=new T.Vector3(x,y+1.65,z)
      if(head){
        const direction=point.clone().sub(head)
        const ray=new T.Raycaster(head,direction.clone().normalize(),0,direction.length())
        assert.equal(ray.intersectObjects(list).length,0,'obstruction across the walk at '+[x,z])
      }
      head=point
      previous=y
    }
    assert.ok(Math.abs(previous-hi)<.03,'landing is at '+previous+', expected '+hi)
  }
})

// Local +Z points outwards. Multiple traces catch a curved rim cutting
// across a straight flight at its centre, or falling short near its edges.
// Each trace starts inside the lowest tread and ends beyond the top riser.
const all=[0,1,2,3],opposed=[0,2]
const approaches={
  // [first sample, last sample, lower level, upper level, offsets, quarter turns]
  governor:[[29.65,26,0,.8,[.21,5.6,-5.6]]],
  soviets:[[233.35,207,0,9,[.12,-48,48],opposed],[180.95,157,0,9,[.11,-29,29],[1,3]]],
  ouaga:[[55.28,-25.07,0,29.58,[9.31,36.22,50.93]]],
  newton:[[143.44,111,0,9,[.33,-16.7,16.7]]],
  capitol:[[79.15,63,0,7.02,[.53,-15.8,15.8],all]],
  globe:[[27.19,21.9,0,1.82,[.31,-3.8,3.8],all]],
  benard:[[72,58,0,5.035,[.41,-.41]]],
  melnikov:[[108.85,65,0,18.95,[.17,-13.7,13.7],opposed]],
  accra:[[99.7,77,0,6.6,[.63],opposed]],
  attraction:[[96.33,85,0,3.5,[.19],all]],
  bhoj:[[38.25,25.05,0,5.57,[.75]]],
  crescent:[[103.66,68,0,16.12,[.23]]],
  hassan:[
    [101.75,84.31,0,1.59,[-51,-22,22,51].flatMap(x=>[x-.83,x+.37,x+1.21])],
    [77.55,71.32,0,1.59,[60,38,16,-6].flatMap(z=>[-z-.83,-z+.33,-z+1.21]),[1]],
    [77.55,71.32,0,1.59,[60,16,-30].flatMap(z=>[z-.83,z+.33,z+1.21]),[3]]
  ],
  fuji:[[80.46,70,0,2.73,[.41]],[.96,-12,2.73,8.66,[.31]]],
  liverpool:[[103.45,94,0,3.6,[.34]],[69.45,60,0,3.6,[.31],[1,3]]],
  volkshalle:[[213.95,187,0,9,[.43]],[175.45,150,0,9,[5.37],[1,2,3]]]
}
for(const [id,flights] of Object.entries(approaches)){
  test(id+' exterior stair treads reach the landing without gaps or obstructing ledges',async t=>{
    const {floor,list}=await inspect(id,t)
    for(const [start,end,lo,hi,offsets,turns=[0]] of flights){
      for(const turn of turns)for(const x of offsets){
        let previous=lo
        const count=Math.ceil((start-end)/.031)
        for(let i=0;i<=count;i++){
          const z=start+(end-start)*i/count
          const [X,Z]=[[x,z],[z,-x],[-x,-z],[-z,x]][turn]
          const y=floor(X,Z,hi+.7)
          // Individual rises in these flights range from 16 to 21 cm.
          assert.ok(y-previous<.225&&y-previous>-.06,'broken step at '+[X,Z]+' from '+previous+' to '+y)
          previous=y
        }
        assert.ok(Math.abs(previous-hi)<.04,'landing is at '+previous+', expected '+hi)
      }
    }
    if(id==='newton'){
      for(const side of [-1,1])for(const x of [-2,.27,2]){
        const ray=new T.Raycaster(new T.Vector3(x,10.6,side*111),new T.Vector3(0,0,-side))
        const hit=ray.intersectObjects(list)[0]
        assert.ok(hit&&Math.abs(hit.distance-16.9)<.05,'blocked approach to the passage')
        for(let z=111;z>94.2;z-=.17)assert.ok(Math.abs(floor(x,side*z,11)-9)<.01)
      }
    }
  })
}

test('Rabat has four north, four west and three east flights and a landing at every portal',async t=>{
  const {floor,list}=await inspect('hassan',t)
  // Count the independent runs in a horizontal section outboard of the
  // terrace. Check the doors separately: their axes need not match stairs.
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  for(const [k,want] of [[0,4],[1,4],[-1,3]]){
    let prev=false,n=0
    for(let u=-36-(k===0?27:0);u<=69;u+=.16){
      down.ray.origin.set(k?k*76:u,2,k?u:100)
      const covered=down.intersectObjects(list).length>0
      if(covered&&!prev)n++
      prev=covered
    }
    assert.equal(n,want)
  }
  for(const k of [-1,1]){
    // South to north, entire longitudinal path, then across it to every
    // side door. The former 1.6 m drop was invisible at the north stairs.
    for(let z=-98;z<97;z+=.07)for(const x of [71.65,72.5,73.67])
      assert.ok(Math.abs(floor(k*x,z,3.6)-1.59)<.005,'broken path at '+[k*x,z])
    for(const z of [-74,-30,16,60])for(const dz of [-1.2,.31,1.2]){
      for(let x=71.24;x<=73.97;x+=.04)
        assert.ok(Math.abs(floor(k*x,z+dz,3.6)-1.59)<.005,'unsupported threshold at '+[k*x,z+dz])
      const door=new T.Raycaster(new T.Vector3(k*73,2.7,z+dz),new T.Vector3(-k,0,0))
      const hit=door.intersectObjects(list)[0]
      assert.ok(hit&&Math.abs(hit.distance-1.96)<.04,'missing or obstructed door')
    }
    for(let z=-38.5;z>=-99;z-=.12){
      const grade=1.59*Math.min(1,(-38-z)/49)
      assert.ok(Math.abs(floor(k*75.2,z,2)-grade)<.01,'grade at '+[k,z])
    }
  }
})

test('Paris spiral has a continuous ten-turn walk and a level, guarded terminal',async t=>{
  const {floor,list}=await inspect('globe',t)
  const a=Math.PI/16
  // Stop one sample before the cross rail, which is probed separately.
  for(let i=0;i<4000;i++){
    const angle=a+i*Math.PI/200
    const y=11.61+36.21*Math.min(1,i/3980)
    const radius=y<=26?19.14-.0128*(y-26)**2:19.14*(1-((y-26)/31.65)**1.82)**.87
    const centre=.5*(radius-1+Math.max(radius-3.8,Math.sqrt(Math.max(0,169-(y-30.75)**2))+.96))
    const r=Math.min(centre,8.1+(47.82-y)*.72)
    const top=floor(r*Math.sin(angle),r*Math.cos(angle),y+1.85)
    assert.ok(Math.abs(top-y)<.035,'interruption at '+[i,y,top])
  }
  for(const r of [7.24,7.78,8.08,8.57]){
    for(let i=1;i<30;i++){
      const angle=a-i*.01
      assert.ok(Math.abs(floor(r*Math.sin(angle),r*Math.cos(angle),48.2)-47.82)<.008)
    }
    const direction=new T.Vector3(Math.cos(a),0,-Math.sin(a))
    for(const h of [-.08,.13,.54,1.02]){
      const origin=new T.Vector3(r*Math.sin(a),47.82+h,r*Math.cos(a))
      const forward=h>0?1:-1
      const ray=new T.Raycaster(origin.addScaledVector(direction,-.3*forward),direction.clone().multiplyScalar(forward),0,.4)
      assert.ok(ray.intersectObjects(list).length,'open terminal at '+[r,h])
    }
  }
})

test('Caracas bridge continues through the right-angle landing to the door',async t=>{
  const {floor}=await inspect('caracas',t)
  for(let i=0;i<=400;i++){
    const u=i/400
    const y=floor(7.1+50*u,22.29,5.9)
    assert.ok(Math.abs(y-(4.65-1.87*Math.sin(Math.PI*u)+.56*u))<.012)
  }
  for(let x=7.1;x>0;x-=.024)assert.ok(Math.abs(floor(x,22.29,5.5)-4.65)<.01)
  for(let z=22.29;z>15.8;z-=.024)assert.ok(Math.abs(floor(.31,z,5.5)-4.65)<.01)
})

test('Chandigarh barsati stair opens onto the curved terrace without a rail across it',async t=>{
  const {floor}=await inspect('governor',t)
  for(const x of [-3,-3.9,-2.1]){
    let prev=29.53
    for(let z=-15.2;z<-2.9;z+=.014){
      const y=floor(x,z,37.45)
      assert.ok(y-prev<.21&&y-prev>-.16,'roof stair obstruction '+[x,z,prev,y])
      prev=y
    }
    assert.ok(Math.abs(prev-36.06)<.12)
  }
})

test('Ouagadougou garden stairs reach the next terrace on both sides of all six beds',async t=>{
  const {floor}=await inspect('ouaga',t)
  for(let j=0;j<6;j++){
    const x=-62+11*j,level=7.41+3.69*j,back=-55+.216*level,top=j===5?29.58:level+3.69
    for(const z of [back+1.6,back+(j===5?23.4:28.4)]){
      let prev=level
      for(let i=0;i<500;i++){
        const X=x+2+i*.02,y=floor(X,z,top+.79)
        assert.ok(y-prev<.22&&y-prev>-.025,'garden flight obstruction '+[X,z,prev,y])
        prev=y
      }
      assert.ok(Math.abs(prev-top)<.02)
    }
  }
})

test('City in the Air has twelve complete entry flights and two continuous elevated spans',async t=>{
  const {floor,list}=await inspect('air',t)
  for(const [cx,cz] of [[-62,21],[62,21],[0,-38]]){
    for(let j=0;j<4;j++)for(const x of [.27,-2.58,2.58]){
      let prev=0
      for(let z=11.54;z>6.42;z-=.021){
        const [dx,dz]=[[x,z],[z,-x],[-x,-z],[-z,x]][j]
        const y=floor(cx+dx,cz+dz,2.6)
        assert.ok(y-prev<.23&&y-prev>-.04,'entry stair obstruction '+[cx+dx,cz+dz,prev,y])
        prev=y
      }
      assert.ok(Math.abs(prev-1.91)<.01)
    }
    if(cx===0)continue
    const bearing=new T.Vector3(-cx,0,-38-cz).normalize()
    for(const side of [-1,1])for(const offset of [-.74,.74]){
      const origin=new T.Vector3(cx/2,72.76,(cz-38)/2)
      origin.add(new T.Vector3(bearing.z*offset,0,-bearing.x*offset))
      const ray=new T.Raycaster(origin,bearing.clone().multiplyScalar(side))
      const hit=ray.intersectObjects(list)[0]
      assert.ok(hit&&Math.abs(hit.distance-(Math.hypot(cx,59)/2-6.166))<.025,'missing transfer door')
    }
    for(let i=0;i<=1000;i++){
      const u=.074+.852*i/1000,x=cx*(1-u),z=cz-(38+cz)*u
      assert.ok(Math.abs(floor(x,z,73.3)-71.11)<.01,'gap in the elevated span at '+[x,z])
    }
  }
})

test('The Illinois entrance aprons meet all three gates above grade',async t=>{
  const {floor}=await inspect('illinois',t)
  for(let j=0;j<3;j++){
    const a=2*Math.PI*j/3
    for(let z=187.28;z>180.81;z-=.03){
      const y=floor(z*Math.sin(a),z*Math.cos(a),1)
      assert.ok(y>.075&&y<.18,'missing apron at '+[a,z,y])
    }
  }
})

test('All three Sky Mile entrances have clear approaches below their canopies',async t=>{
  const {list}=await inspect('skymile',t)
  for(let i=0;i<3;i++){
    const a=2*Math.PI*i/3
    for(const offset of [-1.75,-.55,.55,1.75]){
      const origin=new T.Vector3(offset,1.61,88).applyAxisAngle(new T.Vector3(0,1,0),a)
      const direction=new T.Vector3(-Math.sin(a),0,-Math.cos(a))
      const hit=new T.Raycaster(origin,direction).intersectObjects(list)[0]
      assert.ok(hit&&Math.abs(hit.distance-9.38)<.27,'entry blocked at '+[i,offset,hit?.distance])
    }
  }
})

test('Tatlin annular footing supports a continuous perimeter deck',async t=>{
  const {floor}=await inspect('tatlin',t)
  for(let i=0;i<3600;i++){
    const a=Math.PI*i/1800,x=180*Math.sin(a),z=180*Math.cos(a)
    const y=floor(x,z,7.8)
    assert.ok(y>7.63,'open deck at '+[x,z,y])
  }
})
