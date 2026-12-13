import * as T from 'three'

// Speed is measured relative to angular size, independent of world units.
// Use a soft changeover so a drag never changes suddenly at a threshold.
export function sensitivity(distance,extent,height){
 const blend=T.MathUtils.smoothstep(distance/extent,.008,.56)
 return (.135+.42*blend)*Math.min(1,height/480)
}
export function navigation(canvas,signal,rig,camera,orbit,main,person,extent,tape,custom){
 const ray=new T.Raycaster(),forward=new T.Vector3()
 const targets=()=>person.visible?[main,person]:[main]
 let lastWheel=0,anchor,frame=0,pending=0,previous=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function stop(){
   cancelAnimationFrame(frame)
   frame=pending=lastWheel=0
   anchor=null
 }
 signal.addEventListener('abort',stop,{once:true})
 window.addEventListener('blur',stop,{signal})
 canvas.addEventListener('pointerdown',stop,{capture:true,signal})
 function hit(x=0,y=0){
   camera.updateMatrixWorld()
   ray.setFromCamera({x,y},camera)
   return ray.intersectObjects(targets(),true)[0]
 }
 function at(e){
   const b=canvas.getBoundingClientRect()
   return hit(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height)
 }
 function adapt(){
   const d=rig.position.distanceTo(orbit.target)
   orbit.rotateSpeed=sensitivity(d,extent,canvas.clientHeight)
   orbit.panSpeed=.96
   orbit.zoomSpeed=1.05
   canvas.dataset.pivot=d.toFixed(4)
   canvas.dataset.rotation=orbit.rotateSpeed.toFixed(4)
 }
 function pivot(){
   const d=camera.position.distanceTo(orbit.target)
   // Re-centre along the viewing ray only. This changes the radius of
   // rotation without changing a single projected point.
   if(d<extent*.84||camera.position.length()<extent*.8){
     const centre=hit()
     if(centre&&centre.distance<d*1.32){
       orbit.target.copy(centre.point)
       rig.position.copy(camera.position)
       rig.lookAt(orbit.target)
     }
   }
   adapt()
 }
 function begin(e){
   custom()
   pivot()
   const p=(e?at(e):hit())?.point??orbit.target
   anchor={p:p.clone(),x:e?.clientX,y:e?.clientY}
 }
 function advance(factor){
   const distance=rig.position.distanceTo(anchor.p)
   factor=T.MathUtils.clamp(factor,.56/Math.max(distance,.001),Math.max(1,extent*6/Math.max(distance,.001)))
   forward.copy(anchor.p).sub(rig.position).multiplyScalar(1-factor)
   const depth=anchor.p.clone().sub(rig.position).dot(camera.getWorldDirection(new T.Vector3()))
   rig.position.add(forward)
   orbit.target.copy(rig.position).addScaledVector(camera.getWorldDirection(new T.Vector3()),Math.max(.56,depth*factor))
   orbit.update()
   adapt()
 }
 function dolly(factor){
   stop();begin();advance(factor)
 }
 // Integrate log distance, so a notch is a fixed fractional change
 // regardless of display refresh rate. A reversal cancels the tail.
 function tick(t){
   frame=0
   if(!anchor||signal.aborted)return
   const elapsed=T.MathUtils.clamp(t-previous,3,35)
   previous=t
   const step=Math.abs(pending)<.00085?pending:
     T.MathUtils.clamp(-Math.expm1(-elapsed/44)*pending,-.112,.112)
   pending-=step
   advance(Math.exp(step))
   if(pending)frame=requestAnimationFrame(tick)
 }
 canvas.addEventListener('wheel',e=>{
   if((e.ctrlKey&&Number.isInteger(e.deltaY)&&Math.abs(e.deltaY)>=80)||!e.deltaY)return
   e.preventDefault()
   e.stopImmediatePropagation()
   const n=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?140:1)
   const delta=T.MathUtils.clamp(n*(e.ctrlKey?.009:.00182),-.27,.27)
   const time=performance.now()
   if(!anchor||!lastWheel||(!frame&&time-lastWheel>265)||Math.hypot(e.clientX-anchor.x,e.clientY-anchor.y)>14)begin(e)
   lastWheel=time
   if(reduce.matches){advance(Math.exp(delta));return}
   if(delta*pending<0)pending=0
   pending=T.MathUtils.clamp(pending+delta,-.88,.88)
   if(!frame){previous=time-5;frame=requestAnimationFrame(tick)}
 },{capture:true,passive:false,signal})
 orbit.addEventListener('start',()=>{stop();pivot();custom()})
 canvas.addEventListener('dblclick',e=>{
   if(tape.active)return
   const focus=at(e)
   if(!focus)return
   stop();custom()
   orbit.target.copy(focus.point)
   rig.position.copy(camera.position).lerp(focus.point,.39)
   orbit.update();adapt()
 },{signal})
 adapt()
 return {dolly,adapt,pivot,stop,reset(){stop();adapt()}}
}