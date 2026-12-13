import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {resources} from '../src/mesh.js'

// Use the decoded delivery mesh. Rays start at head height, so a cross-rail
// or a slab blocking the route fails the same check as a missing landing.
const local=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
const pool=local(-17,15.6,.138),upper=local(-4,2,.141),lobby=local(-3,4,.089)
test('The Peak has continuous approaches to the pool, lounge, entrance and car portals',async t=>{
  t.mock.method(globalThis,'fetch',async file=>new Response(readFileSync('public/'+file)))
  globalThis.createImageBitmap=async()=>({close(){}})
  const res=resources()
  t.after(()=>{res.dispose();delete globalThis.createImageBitmap})
  const model=await res.model('peak')
  model.updateMatrixWorld(true)
  const down=new T.Vector3(0,-1,0)
  function floor(label,[x,z],height,tolerance=.009,clear=2.05){
    const hit=new T.Raycaster(new T.Vector3(x,height+clear,z),down).intersectObjects(model.children)[0]
    assert.ok(hit&&Math.abs(hit.point.y-height)<tolerance,
      [label,'at',x,z,'expected',height,'found',hit?.point.y,hit?.object.userData.kind].join(' '))
    return hit.point.y
  }
  await t.test('the entire pool flight bears on the terrace, with room to turn towards the club',()=>{
    for(const s of [-1.057,-.347,.347,1.057]){
      for(let i=0;i<=40;i++)floor('support',pool(-17.975-i*.171,s),19.02,.005,.079)
      for(const x of [-24.96,-25.7,-26.62])floor('apron',pool(x,s),19.02,.005,.079)
    }
    for(const s of [-.846,-.131,.131,.846]){
      for(let i=0;i<28;i++)floor('tread '+i,pool(-17.959-(i+.5)*6.87/28,s),24.0755-i*5.0555/28)
      for(const x of [-26.7,-25,-24.91])floor('landing',pool(x,s),19.02)
      for(const x of [-17.94,-17.42,-16.5])floor('head',pool(x,s),24.0755)
      for(let j=0;j<=28;j++){
        floor('turn',pool(-26.42+s,-j*.29),19.02)
        const [x,z]=pool(-26.42,-8.12),w=j/28
        floor('west doors',[x+(-36.48-x)*w,z+(8.77-z)*w+s*.36],19.02)
      }
    }
  })
  await t.test('walkways skirt the water and cross both bridge joints',()=>{
    for(const side of [-1,1]){
      for(let i=0;i<=85;i++)floor('pool edge',pool(i*.4-17,5.23*side),24.0755,.041)
      for(let j=0;j<=20;j++)floor('end walk',pool(side*17,j*.524-5.24),24.0755,.041)
    }
    for(const s of [-.789,0,.789]){
      for(let i=0;i<=48;i++)floor('bridge',pool(17.959+8.18*i/48,s),24.0755+.8745*8.18*i/(48*8.4))
      for(const d of [-.03,.03])floor('joint',pool(17.959+d,s),24.0755)
      floor('threshold',pool(26.352,s),24.95,.01,.048)
      floor('lounge',pool(26.72,s),24.95)
    }
  })
  await t.test('main stairs reach the entrance without crossing a slab lip',()=>{
    for(const s of [-3.04,-.4,.4,3.04]){
      for(let j=0;j<24;j++)floor('step '+j,lobby(-4.95+s,14.6+(j+.5)*6.83/24),4.2-j*.175)
      for(let i=0;i<18;i++)floor('lobby',lobby(-4.95+s,14.56-i*.18),4.2)
    }
  })
  await t.test('both wheel tracks climb from the lower garage to the upper threshold',()=>{
    for(const k of [-1.63,0,1.63]){
      const points=[],cx=25.07131579
      for(let i=0;i<=26;i++)points.push([44.76+i*12.74/26,12-k])
      for(let i=1;i<=52;i++){
        const a=i*Math.PI/52-Math.PI/2
        points.push([57.5+(8.35+k)*Math.cos(a),20.35+(8.35+k)*Math.sin(a)])
      }
      for(let i=1;i<=42;i++)points.push([57.5+(cx+11.6-57.5)*i/42,28.7+k])
      for(let i=1;i<=36;i++){
        const a=Math.PI/2+i*Math.PI/72
        points.push([cx+11.6+(11.6+k)*Math.cos(a),17.1+(11.6+k)*Math.sin(a)])
      }
      for(let i=1;i<=20;i++)points.push([cx-k,17.1-i*.48])
      let y=19.02
      for(const [u,v] of points){
        const h=floor('ramp',upper(u,v),y,.149,2.26)
        assert.ok(h>=y-.004,'reverse step at '+[u,v])
        y=h
      }
      assert.ok(Math.abs(y-32.531)<.009)
      for(const v of [7.47,7.375,7.24,6.83])floor('garage',upper(cx-k,v),32.531)
    }
  })
})
