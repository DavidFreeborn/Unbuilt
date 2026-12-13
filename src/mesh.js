import {material as finishMaterial} from './materials.js'
import {palette} from './palette.js'
import {asset,meshBytes} from './assets.js'
import * as T from 'three'
import {decode} from './decoder.js'
import {opticalUniforms} from './optics.js'
import {accelerate} from './rays.js'

const recent=new Map()
let bytesHeld=0
const capacity=(globalThis.navigator?.deviceMemory<=4?40:140)*1048576
// Only speculate on a deliberate pause over a local design link. The
// selected model adopts the in-flight work, even if navigation unmounts
// the link. An unrelated request cancels speculative work still queued.
let warming
export function anticipateModel(id){
 const file='models/'+id+'.bin'
 if(warming?.file===file||recent.has(file)||capacity<64*1048576)return
 warming?.abort.abort()
 const abort=new AbortController()
 const entry={file,abort,promise:readParts(file,abort.signal)}
 warming=entry
 entry.promise.catch(()=>{}).finally(()=>{if(warming===entry)warming=null})
}
async function partsFor(file,signal){
 const job=warming
 warming=null
 if(job?.file===file){
   try{
     const parts=await job.promise
     signal?.throwIfAborted()
     return parts
   }catch{signal?.throwIfAborted()}
 }else job?.abort.abort()
 return readParts(file,signal)
}
async function readParts(file,signal){
 const hit=recent.get(file)
 if(hit){recent.delete(file);recent.set(file,hit);return hit.parts}
 const parts=await decode(await meshBytes(file,signal),signal)
 signal?.throwIfAborted()
 const weight=parts.reduce((n,p)=>n+[p.pos,p.uv,p.rgb,p.normal,p.index,p.tracing,...p.tree].reduce((total,a)=>total+(a?.byteLength||0),0),0)
 if(!recent.has(file)&&weight<=capacity){
   while(bytesHeld+weight>capacity){
     const key=recent.keys().next().value
     bytesHeld-=recent.get(key).weight
     recent.delete(key)
   }
   recent.set(file,{parts,weight});bytesHeld+=weight
 }
 return parts
}

// A studio owns the finite library of finishes and the lighting probe.
// Switching models frees their GPU geometry but keeps the shaders hot.
export function library(){
 const live=new Set(),textures=new Map(),finishes=new Map(),evening={value:0,angle:{value:0},optics:opticalUniforms()}
 let dead=false
 function own(item){
   if(dead){item.dispose();throw new DOMException('Disposed','AbortError')}
   live.add(item);return item
 }
 function texture(name,normal=false){
   const key=name+(normal?'-n':'')
   if(!textures.has(key))textures.set(key,(async()=>{
     const response=await fetch(asset('textures/'+key+'.webp'))
     if(!response.ok)throw Error('Could not load '+name)
     const bmp=await createImageBitmap(await response.blob(),{imageOrientation:'flipY',colorSpaceConversion:'none'})
     if(dead){bmp.close();throw new DOMException('Disposed','AbortError')}
     const t=own(new T.Texture(bmp))
     t.flipY=false
     t.colorSpace=normal||['patina','coast','bond'].includes(name)?T.NoColorSpace:T.SRGBColorSpace
     t.wrapS=T.RepeatWrapping
     t.wrapT=['coast','sunset','clouds'].includes(name)?T.ClampToEdgeWrapping:T.RepeatWrapping
     t.anisotropy=['sunset','clouds','patina','cypress'].includes(name)?2:6
     t.needsUpdate=true
     return t
   })().catch(e=>{textures.delete(key);throw e}))
   return textures.get(key)
 }
 function finish(kind,opts={},small=false){
   const key=JSON.stringify([kind,opts,small])
   if(!finishes.has(key))finishes.set(key,finishMaterial(kind,opts,own,texture,evening,small).catch(e=>{finishes.delete(key);throw e}))
   return finishes.get(key)
 }
 return {own,texture,finish,evening,dispose(){
    dead=true
    live.forEach(t=>{t.dispose();t.image?.close?.()})
    live.clear();textures.clear();finishes.clear()
 }}
}

export function resources(signal,shared){
 const live=new Set(),lib=shared||library()
 let dead=false
 function own(thing){
   if(dead){thing.dispose();throw new DOMException('Disposed','AbortError')}
   live.add(thing)
   return thing
 }
 async function model(id,small=false){
   const pending=partsFor((small?'scale/':'models/')+id+'.bin',signal)
   if(!small)for(const kind of palette[id]||[])lib.finish(kind).catch(()=>{})
   const data=await pending
   const group=new T.Group()
   group.name=id
   if(data[0].tracing){
     const field=data[0].tracing
     const t=own(new T.DataTexture(field,1024,field.length/4096,T.RGBAFormat,T.FloatType))
     t.needsUpdate=true
     group.reflections=t
   }
   const items=data.filter(p=>!(id==='newton'&&!small&&p.kind==='foliage')).map(async part=>{
     const {kind,opts,pos,uv,rgb,normal,index}=part
     const material=await lib.finish(kind,opts,small)
     const geom=own(new T.BufferGeometry())
     geom.setAttribute('position',new T.BufferAttribute(pos,3))
     if(uv)geom.setAttribute('uv',new T.BufferAttribute(uv,2))
     geom.setAttribute('color',new T.BufferAttribute(rgb,3,true))
     geom.setAttribute('normal',new T.BufferAttribute(normal,3,true))
     geom.setIndex(new T.BufferAttribute(index,1))
     const obj=new T.Mesh(geom,material)
     obj.userData.kind=kind
     if(!small&&(kind==='glass'||kind==='curtain'))obj.renderOrder=4
     obj.castShadow=kind!=='water'&&kind!=='jet';obj.receiveShadow=true
     if(!small){
       if(kind==='cypress')obj.raycast=()=>{}
       else accelerate(obj,part)
       if(geom.boundingBox)geom.boundingSphere=geom.boundingBox.getBoundingSphere(new T.Sphere())
     }
     return obj
   })
   group.add(...await Promise.all(items))
   return group
 }
 return {own,model,texture:lib.texture,finish:lib.finish,evening:lib.evening,lib,dispose(){
   dead=true
   live.forEach(t=>t.dispose())
   live.clear()
   if(!shared)lib.dispose()
 }}
}
