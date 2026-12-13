// Filter the two lighting environments once, offline, with the same Three
// release as the viewer. Store the complete roughness chain for each face.
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname,join} from 'node:path'
import {gzipSync} from 'node:zlib'
const build=dirname(createRequire(import.meta.url).resolve('three'))
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage()
 const root='http://localhost/'
 const files={'three.module.js':join(build,'three.module.js'),'three.core.js':join(build,'three.core.js'),'studio.js':'src/studio.js','clouds.webp':'public/textures/clouds.webp'}
 await p.route('**/*',route=>{
   const url=route.request().url()
   const key=url.slice(root.length)
   if(!url.startsWith(root))return route.abort()
   if(!key)return route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'})
   if(!files[key])return route.abort()
   return route.fulfill({body:readFileSync(files[key]),contentType:key.endsWith('.js')?'text/javascript':'image/webp'})
 })
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(root)
 const assets=await p.evaluate(async()=>{
   const T=await import('three'),{probe,studioLight}=await import('./studio.js')
   const renderer=new T.WebGLRenderer(),gl=renderer.getContext()
   const sky=await createImageBitmap(await (await fetch('clouds.webp')).blob(),{imageOrientation:'flipY',colorSpaceConversion:'none'})
   const filter=new T.PMREMGenerator(renderer)
   const own=x=>x,assets={}
   for(const [name,input] of [['sky',probe({image:sky},{own},false)],['paper',studioLight(own)]]){
     const target=filter.fromEquirectangular(input)
     const raw=[]
     for(let face=0;face<6;face++){
       for(const [lod,{width:n}] of target.texture.mipmaps.entries()){
         const pixels=new Float32Array(n*n*4)
         renderer.setRenderTarget(target,face<2?1-face:face,lod)
         gl.readPixels(0,0,n,n,gl.RGBA,gl.FLOAT,pixels)
         if(gl.getError()!==gl.NO_ERROR||!pixels.some(x=>x>0))throw Error('Unreadable face '+face+' mip '+lod)
         for(let y=0;y<n;y++)for(let x=n-1;x>=0;x--){
           const i=(y*n+x)*4
           for(let k=0;k<3;k++){
             const c=pixels[i+k]
             const v=c<.0031308?12.92*c:1.055*c**(1/2.4)-.055
             raw.push(Math.min(255,Math.max(0,Math.round(255*v))))
           }
           raw.push(255)
         }
       }
     }
     if(target.width!==256||target.texture.mipmaps.length!==6)throw Error('Unexpected probe dimensions')
     assets[name]=new Blob([new Uint8Array(raw)])
     renderer.setRenderTarget(null)
     target.dispose()
   }
   const result={}
   for(const [name,blob] of Object.entries(assets))result[name]=await new Promise(resolve=>{
      const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(blob)
   })
   return result
 })
 for(const [name,data] of Object.entries(assets)){
   const bytes=gzipSync(Buffer.from(data,'base64'),{level:9})
   writeFileSync('public/textures/'+name+'.bin',bytes)
   console.log(name,bytes.length)
 }
}finally{await browser.close()}
