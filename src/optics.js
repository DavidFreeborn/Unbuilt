import * as T from 'three'

// Use linear radiance for both the reflected scene and the submerged
// geometry. This data belongs to the viewport, not the cached finishes.
export function opticalUniforms(){
 return {
   mirrorImage:{value:null},mirrorMatrix:{value:new T.Matrix4()},
   mirrorStrength:{value:0},waterBed:{value:null},sunVector:{value:new T.Vector3()},sunPower:{value:0},
   reflectedScene:{value:null},sunTint:{value:new T.Color()},
   plate:{value:null},dusk:{value:null},warmth:{value:0},night:{value:0},azimuth:{value:0},haze:{value:new T.Color()}
 }
}

// Set the near plane to the surface of the mirror. Clip in homogeneous
// coordinates, so the sky and every built-in material use the same shaders.
function clip(camera,plane){
 const v=plane.clone().applyMatrix4(camera.matrixWorldInverse)
 const p=new T.Vector4(v.normal.x,v.normal.y,v.normal.z,v.constant)
 const m=camera.projectionMatrix,e=m.elements
 const corner=new T.Vector4(Math.sign(p.x),Math.sign(p.y),1,1).applyMatrix4(camera.projectionMatrixInverse)
 const s=corner.dot(p)
 if(s<=.00001)return false
 p.multiplyScalar(2/s)
 e[2]=p.x;e[6]=p.y;e[10]=p.z+1;e[14]=p.w
 camera.projectionMatrixInverse.copy(m).invert()
 return true
}
export function optics(renderer,res,main,scene,camera,mobile){
 const u=res.evening.optics
 u.mirrorStrength.value=0;u.mirrorImage.value=null;u.waterBed.value=null
 const water=main.children.find(x=>x.userData.kind==='water')
 u.reflectedScene.value=main.reflections??null
 if(!water)return
 const peer=new T.PerspectiveCamera(),size=new T.Vector2()
 const target=()=>res.own(new T.WebGLRenderTarget(1,1,{
   type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 }))
 const mirror=target(),bed=target()
 const matrix=new T.Matrix4(),frustum=new T.Frustum()
 // Rabat's three small pools spread across most of the court. Reject
 // the gaps using the existing bounds of 24-face runs instead of drawing
 // both offscreen views when only dry paving is in the frame.
 const boxes=[],runs=water.userData.boundLevels?.[0]
 if(runs)for(let i=0;i<runs.length;i+=6){
   const box=new T.Box3()
   box.min.fromArray(runs,i);box.max.fromArray(runs,i+3);boxes.push(box)
 }
 if(!boxes.length)boxes.push(water.geometry.boundingBox)
 const height=water.geometry.boundingBox.max.y
 const horizontal=new T.Plane(new T.Vector3(0,1,0),-height)
 function capture(dest,plane,reflected,scale){
   peer.copy(camera)
   if(reflected){
     peer.position.addScaledVector(plane.normal,-2*plane.distanceToPoint(camera.position))
     peer.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(plane.normal)
     peer.lookAt(camera.getWorldDirection(new T.Vector3()).reflect(plane.normal).add(peer.position))
   }
   peer.updateMatrixWorld()
   // Keep the water surface on the clipped side of the plane.
   const cut=plane.clone()
   cut.constant-=.001
   if(!clip(peer,cut))return false
   dest.setSize(Math.max(1,Math.floor(size.x*scale)),Math.max(1,Math.floor(size.y*scale)))
   renderer.setRenderTarget(dest)
   renderer.render(scene,peer)
   return true
 }
 return ()=>{
   u.mirrorStrength.value=0
   u.mirrorImage.value=u.waterBed.value=null
   if(camera.position.y<=height+.004)return
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(!boxes.some(box=>frustum.intersectsBox(box)))return
   renderer.getDrawingBufferSize(size)
   const scale=Math.min(mobile?.59:.89,(mobile?620:1310)/size.x)
   const saved=renderer.getRenderTarget()
   water.visible=false
   try{
     // Only below the interface, including the mosaics and ladder.
     if(capture(bed,horizontal.clone().negate(),false,scale))u.waterBed.value=bed.texture
     if(capture(mirror,horizontal,true,scale)){
       u.mirrorMatrix.value.multiplyMatrices(peer.projectionMatrix,peer.matrixWorldInverse)
       u.mirrorImage.value=mirror.texture
       u.mirrorStrength.value=-1
     }
   }finally{
     water.visible=true
     renderer.setRenderTarget(saved)
   }
 }
}
