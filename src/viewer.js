import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import './workers.js'
import {resources,library} from './mesh.js'
import {reflections} from './reflections.js'
import {optics} from './optics.js'
import {palette} from './palette.js'
import {plant} from './trees.js'
import {ruler} from './ruler.js'
import {finish} from './finish.js'
import {daylight} from './sun.js'
import {navigation} from './navigation.js'
import {contact} from './studio.js'
import {navigationKeys} from './eye.js'
import {fitModel} from './framing.js'

let studio
export function prime(){
 if(studio)return
 const lib=library()
 lib.sky=reflections('sky',lib.own).catch(()=>null)
 studio={lib}
 for(const name of ['clouds','sunset','patina','stone','stone-n','enamel','enamel-n']){
    lib.texture(name.replace(/-n$/,''),name.endsWith('-n')).catch(()=>{})
 }
}
function acquire(canvas,mobile){
 if(studio?.renderer?.domElement===canvas&&!studio.renderer.getContext().isContextLost())return studio
 if(studio?.renderer){
   studio.renderer.dispose()
   studio.lib.dispose()
   studio=null
 }
 prime()
 const context=canvas.getContext('webgl2',{alpha:false,antialias:mobile,powerPreference:'high-performance'})
 if(!context)throw Error('WebGL 2 is unavailable')
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false})
 studio.renderer=renderer
 studio.render=finish(renderer,studio.lib.own,mobile)
 return studio
}

// Prepare the two shared surface programs while the reader studies the
// map. No building, person or comparison mesh is requested here. The
// canvas remains detached and cannot present a partial first frame.
export async function prepare(canvas){
 if(studio?.renderer)return
 const session=acquire(canvas,false),{renderer,lib,render}=session
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,25)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.NeutralToneMapping
 const sun=new T.DirectionalLight()
 sun.castShadow=true;sun.shadow.mapSize.set(32,32)
 const sky=new T.HemisphereLight(),rim=new T.DirectionalLight()
 scene.fog=new T.Fog(0xe4e9e8,4,22)
 scene.add(sun,sun.target,sky,rim)
 const res=resources(undefined,lib)
 try{
   const [light,body,ground,pane]=await Promise.all([
     daylight(scene,sun,sky,rim,res,renderer,{coords:[0,45]}),
     lib.finish('stone'),lib.finish('paving',{color:0xb3b1a9,vertexColors:false}),lib.finish('glass')
   ])
   if(session.used||session!==studio)return
   light(9,4)
   camera.position.z=3
   const tile=res.own(new T.PlaneGeometry())
   tile.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12).fill(.8),3))
   const a=new T.Mesh(tile,body),b=new T.Mesh(tile,ground)
   a.position.x=-.5;b.position.x=.5
   a.castShadow=a.receiveShadow=b.receiveShadow=true
   scene.add(a,b,new T.Mesh(tile,pane))
   if(render.prepare)await render.prepare(scene,camera)
   else await renderer.compileAsync(scene,camera)
   if(session.used||session!==studio)return
   renderer.setDrawingBufferSize(32,32,1)
   renderer.shadowMap.needsUpdate=true
   render(scene,camera)
   session.glazingReady=true
 }finally{
   sun.shadow.dispose()
   res.dispose()
 }
}

export async function createViewer(canvas,record,config,signal){
 const mobile=matchMedia('(max-width: 730px)').matches
 const {renderer,render,lib}=acquire(canvas,mobile)
 studio.used=true
 const scene=new T.Scene()
 const res=resources(signal,lib)
 const site={...record}
 scene.background=new T.Color(0xe4e9e8)
 scene.fog=new T.Fog(0xe4e9e8,100,5000)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.NeutralToneMapping
 const camera=new T.PerspectiveCamera(34,1,.09,site.height*50)
 const rig=camera.clone()
 const orbit=new OrbitControls(rig,canvas)
 orbit.screenSpacePanning=true
 orbit.rotateSpeed=.46;orbit.zoomSpeed=1.05;orbit.zoomToCursor=true
 orbit.maxPolarAngle=Math.PI*.82
 orbit.minDistance=.52
 orbit.maxDistance=site.height*16
 orbit.panSpeed=1.12
 orbit.enableDamping=false
 const source=new T.DirectionalLight(0xffedda,3.14)
 source.castShadow=true
 const size=Math.min(mobile?1536:2560,renderer.capabilities.maxTextureSize)
 source.shadow.mapSize.set(size,size)
 source.shadow.bias=-.000036
 source.shadow.radius=1.5
 source.target.position.set(0,site.height*.44,0)
 const hemi=new T.HemisphereLight(0xddeaff,0xf1d4b9,1.15)
 const fill=new T.DirectionalLight(0xd5eeff,.51)
 fill.position.set(1,.3,-.15)
 scene.add(source,source.target,hemi,fill)
 let trees,opticsPass,nav,illuminate,main,person,bounds,extent,raf=0,alive=true,ready=false,preset='home'
 let study
 if(config.detail){
   const [name,eye,target]=config.detail
   study={eye,target}
   preset='study'
   canvas.dataset.detail=name
 }else delete canvas.dataset.detail
 const tape=ruler(canvas,camera,signal,()=>[main,...(person.visible?[person]:[])])
 let w=1,h=1
 const stopMotion=navigationKeys(canvas,rig,orbit,site,signal,nudge,shift,()=>{preset=null})
 const observer=new ResizeObserver(resize)
 function dispose(){
   if(!alive)return
   alive=false
   cancelAnimationFrame(raf)
   observer.disconnect()
   scene.clear()
   orbit.dispose();source.shadow.dispose();res.dispose()
   renderer.renderLists.dispose()
 }
 signal.addEventListener('abort',dispose,{once:true})
 function changedShadow(){renderer.shadowMap.needsUpdate=true;invalidate()}
 function draw(){
   raf=0
   if(!alive||!ready)return
   const distance=camera.position.distanceTo(orbit.target)
   canvas.dataset.azimuth=orbit.getAzimuthalAngle().toFixed(6)
   camera.near=T.MathUtils.clamp(distance*.006,.021,Math.min(.48,extent*.002))
   scene.fog.near=distance+extent*.34
   scene.fog.far=scene.fog.near+extent*2.41
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   if(sizePending)pixels()
   trees?.update?.(camera)
   opticsPass?.()
   render(scene,camera)
   tape.draw()
 }
 function invalidate(){
   if(alive&&ready&&!raf)raf=requestAnimationFrame(draw)
 }
 function reposition(){
   if(!preset||!main)return
   if(preset==='study'){
     rig.position.fromArray(study.eye)
     orbit.target.fromArray(study.target)
   }else if(preset==='visitor'){
     orbit.target.copy(person.position).add(new T.Vector3(0,.86,0))
     const distance=Math.max(3.42,1.31/camera.aspect)
     rig.position.copy(person.position).add(new T.Vector3(-.17*distance,1.41,distance))
   }else if(preset==='street'){
     const gap=Math.max(16,site.width*.22,site.height*.08)
     rig.position.set(0,1.7,bounds.max.z+gap)
     orbit.target.set(0,gap*.23,bounds.max.z)
   }else{
     const above=preset==='aerial',front=preset==='front'
     const az=front||above?0:site.angle
     const el=above?1.29:front?.024:site.elevation
     const {eye,target}=fitModel(main,az,el,camera.fov,camera.aspect)
     orbit.target.copy(target)
     rig.position.copy(eye)
   }
   orbit.update()
   constrain()
   nav?.reset()
   invalidate()
 }
 let sizePending=true
 function pixels(){
   sizePending=false
   const density=Math.min(Math.max(devicePixelRatio,mobile?1:1.29),Math.sqrt((mobile?1.55e6:2.44e6)/(w*h)),2)
   if(canvas.width!==Math.floor(w*density)||canvas.height!==Math.floor(h*density))renderer.setDrawingBufferSize(w,h,density)
 }
 function resize(){
   if(w===canvas.clientWidth&&h===canvas.clientHeight)return
   w=canvas.clientWidth;h=canvas.clientHeight
   if(!alive||!w||!h)return
   sizePending=true
   camera.aspect=rig.aspect=w/h;camera.updateProjectionMatrix();rig.updateProjectionMatrix()
   if(preset)reposition()
   invalidate()
 }
 // Test the camera path against the real triangles. Preserve access to
 // open frames, cantilevers and courtyards without treating them as boxes.
 const ray=new T.Raycaster(),travel=new T.Vector3()
 function constrain(){
   rig.position.y=Math.max(.55,rig.position.y)
   if(!preset&&ready){
     travel.subVectors(rig.position,camera.position)
     const len=travel.length()
     if(len>.0001&&len<extent*2){
       ray.set(camera.position,travel.normalize())
       ray.far=len+.32
       if(ray.ray.intersectsBox(bounds)){
         const hit=ray.intersectObject(main,true)[0]
         if(hit){
           const requested=rig.position.clone()
           rig.position.copy(camera.position).addScaledVector(travel,Math.max(0,hit.distance-.32))
           orbit.target.add(rig.position.clone().sub(requested))
         }
       }
     }
   }
   camera.position.copy(rig.position)
   if(extent&&orbit.target.length()>extent*2)orbit.target.setLength(extent*2)
   camera.lookAt(orbit.target)
   invalidate()
 }
 orbit.addEventListener('change',constrain)
 function nudge(type){
   preset=null
   nav.stop()
   if(type==='in'||type==='out'){nav.dolly(type==='in'?.804:1.244);return}
   nav.pivot()
   const vector=rig.position.clone().sub(orbit.target)
   const spherical=new T.Spherical().setFromVector3(vector)
   const step=orbit.rotateSpeed*.36
   if(type==='left')spherical.theta-=step
   if(type==='right')spherical.theta+=step
   if(type==='up')spherical.phi=Math.max(.04,spherical.phi-step*.64)
   if(type==='down')spherical.phi+=step*.64
   rig.position.copy(orbit.target).add(vector.setFromSpherical(spherical))
   orbit.update()
 }
 function shift(delta){
   nav?.stop()
   rig.position.add(delta)
   if(rig.position.length()>extent*6)rig.position.setLength(extent*6)
   const before=camera.position.clone(),start=orbit.target.clone()
   constrain()
   orbit.target.copy(start).add(camera.position.clone().sub(before))
   orbit.update()
   constrain()
 }
 function light(hour){
   illuminate(hour,extent)
   changedShadow()
 }
 try{
   // Overlap the first shader compilation with mesh decoding on a direct
   // visit. The temporary panel only participates in compilation.
   if(!studio.glazingReady&&palette[site.id]?.includes('glass')){
     const session=studio
     lib.finish('glass').then(async m=>{
       if(!alive||main||session.glazingReady)return
       const panel=new T.Mesh(res.own(new T.PlaneGeometry(1,1)),m)
       const temp=new T.Scene()
       temp.fog=scene.fog;temp.add(panel)
       if(render.prepare)await render.prepare(temp,camera,scene)
       else await renderer.compileAsync(temp,camera,scene)
       if(session===studio)session.glazingReady=true
     }).catch(()=>{})
   }
   let flooring
   ;[main,illuminate,flooring,trees]=await Promise.all([res.model(site.id),daylight(scene,source,hemi,fill,res,renderer,site),res.finish('paving',{color:0xb3b1a9,vertexColors:false}),site.id==='newton'?plant(res):[]])
   if(trees.length)scene.add(...trees)
   performance.mark('model-ready')
   if(!alive)return
   bounds=new T.Box3().setFromObject(main)
   const dims=bounds.getSize(new T.Vector3())
   extent=dims.length()
   site.width=Math.max(dims.x,dims.z)
   orbit.maxDistance=extent*7
   camera.far=rig.far=extent*20
   const radius=extent*.74
   source.shadow.normalBias=radius/size*1.5
   Object.assign(source.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:extent*4})
   source.shadow.camera.updateProjectionMatrix()
   const floor=new T.Mesh(res.own(new T.PlaneGeometry(28*extent,28*extent)),flooring)
   floor.rotation.x=-Math.PI/2
   floor.position.y=-.004
   floor.receiveShadow=true
   person=new T.Group()
   let loadingPerson
   const requestPerson=()=>loadingPerson??=res.model('person-'+site.id).then(figure=>{
     if(!alive)return
     person.add(figure)
     contact(person,res.own)
     canvas.dataset.figure='ready'
     changedShadow()
   }).catch(e=>{
     if(alive){
       loadingPerson=null
       canvas.dataset.figure='failed'
       person.visible=false
       if(preset==='visitor'){preset='street';reposition()}
       document.querySelector('#person').checked=false
       document.querySelector('[data-pose=visitor]').hidden=true
       const note=canvas.parentNode.querySelector('.loading')
       note.textContent='The figure could not load. Select Person to retry.'
       note.hidden=false
     }
   })
   person.position.set(Math.min(2,site.width*.07),0,bounds.max.z+1.7)
   person.rotation.y=-.16
   person.visible=config.show
   if(person.visible)requestPerson()
   scene.add(floor,main,person)
   opticsPass=optics(renderer,res,main,scene,camera,mobile)
   light(config.time??10)
   resize()
   nav=navigation(canvas,signal,rig,camera,orbit,main,person,extent,tape,()=>{preset=null})
   observer.observe(canvas)
   renderer.shadowMap.needsUpdate=true
   // Compile against the same linear target as the final draw.
   performance.mark('camera-ready')
   if(render.prepare)await render.prepare(scene,camera)
   else await renderer.compileAsync(scene,camera)
   if(!alive)return
   ready=true
   performance.mark('program-ready')
   draw(performance.now())
   performance.mark('scene-ready')
   canvas.dataset.triangles=renderer.info.render.triangles
   if(location.search==='?review')canvas.addEventListener('pose',({detail:{eye,target}})=>{
     study={eye,target};preset='study';reposition()
   },{signal})
   return {
     nudge,light,
     async view(name){
       stopMotion();nav.stop();preset=name
       if(name==='visitor')await requestPerson()
       if(alive&&preset===name)reposition()
     },
     human(show){person.visible=show;if(show){
       canvas.parentNode.querySelector('.loading').hidden=true
       requestPerson()
     }if(!show&&preset==='visitor'){preset='street';reposition()}tape.clear();changedShadow()},
     measure(on){nav.stop();tape.enable(on)},
     dispose
   }
 }catch(error){
   dispose()
   if(!signal.aborted)throw error
 }
}
