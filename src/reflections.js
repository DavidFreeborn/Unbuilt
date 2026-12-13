import * as T from 'three'
import {asset} from './assets.js'

// CompressedCubeTexture supports raw RGBA faces with an explicit mip chain.
// The original lighting is LDR, so sRGB bytes preserve the deep shadows.
export async function reflections(name,own){
 const src=await fetch(asset('textures/'+name+'.bin'))
 if(!src.ok)throw Error('Missing lighting map')
 const stream=src.body.pipeThrough(new DecompressionStream('gzip'))
 const raw=new Uint8Array(await new Response(stream).arrayBuffer())
 let offset=0
 const faces=Array.from({length:6},()=>{
   const mipmaps=[]
   for(let n=256;n>=8;n>>=1){
     const data=raw.subarray(offset,offset+n*n*4)
     offset+=n*n*4
     mipmaps.push({width:n,height:n,data})
   }
   return {width:256,height:256,mipmaps}
 })
 if(offset!==raw.length)throw Error('Invalid lighting map')
 const map=own(new T.CompressedCubeTexture(faces,T.RGBAFormat,T.UnsignedByteType))
 map.colorSpace=T.SRGBColorSpace
 map.minFilter=T.LinearMipmapLinearFilter
 map.isPMREMTexture=true
 map.needsUpdate=true
 return map
}
