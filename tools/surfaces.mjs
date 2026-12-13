// Running bond, with baked recesses. The edge field and colour enter the
// same mip chain, so a sub-pixel joint retains its true coverage.
import sharp from 'sharp'
import {unzipSync} from 'fflate'
import {readFileSync} from 'node:fs'
import {geoEquirectangular,geoPath} from 'd3-geo'
import {createCanvas} from '@napi-rs/canvas'
import {read} from 'shapefile'

async function masonry(){
 const n=1536,pattern=await sharp('public/textures/fired.webp').resize(n,n).greyscale().raw().toBuffer()
 const bytes=new Uint8Array(n*n*3)
 const hash=(x,y,s=0)=>{
   let i=Math.imul((x+16)%16,9301)^Math.imul((y+48)%48,49297)^Math.imul(s,8623)
   i=Math.imul(i^(i>>>16),0x45d9f3b)
   i=Math.imul(i^(i>>>16),0x45d9f3b)
   return ((i^(i>>>16))>>>0)/4294967296
 }
 const clamp=x=>Math.min(1,Math.max(0,x))
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=x+y*n
   const pore=(pattern[i]-226)/47
   const wave=Math.sin(x*.0286343+y*.0040906)*.46+Math.cos(y*.0818123+x*.0327249)*.3
   const v=(y+.78*pore+wave)/32
   const row=Math.floor(v)
   const u=(x+.92*pore+.7*wave)/96+.5*(row&1)
   const col=Math.floor(u)
   const right=1+col+.051*(hash(col,row,4)-.5)
   const left=col+.051*(hash(col-1,row,4)-.5)
   const margin=Math.min((u-left)*96,(right-u)*96,(v-row)*32,(1+row-v)*32)
   const face=clamp((margin-1.16-.75*hash(col,row,1))*.67)
   const bevel=clamp((margin-1.9)/2.6)
   const red=hash(col,row,2)
   bytes[3*i]=Math.round(255*face)
   bytes[3*i+1]=Math.round(255*clamp(.55+.52*(red-.5)+.21*(hash(col,row,5)-.5)+.16*pore))
   bytes[3*i+2]=Math.round(255*clamp(bevel*.84+.1+.09*pore))
 }
 await sharp(bytes,{raw:{width:n,height:n,channels:3}}).webp({quality:92,smartSubsample:true}).toFile('public/textures/bond.webp')
}
async function globe(){
 const dir=process.env.MAP_DATA||'.cache'
 const zip=name=>unzipSync(readFileSync(dir+'/'+name+'.zip'))
 const layer=async (name,filter)=>{
   const base='ne_50m_'+name,files=zip(base)
   const data=await read(files[base+'.shp'],files[base+'.dbf'])
   if(filter)data.features=data.features.filter(d=>filter(d.properties))
   return data
 }
 const width=4096,height=width/2
 const c=createCanvas(width,height),g=c.getContext('2d')
 const paint=geoPath(geoEquirectangular().scale(width/(Math.PI*2)).translate([width/2,height/2]).precision(.08),g)
 g.fillStyle='#090909';g.fillRect(0,0,width,height)
 function fill(shape,colour,edge,weight){
   g.beginPath();paint(shape);g.fillStyle=colour;g.fill()
   g.lineWidth=weight;g.strokeStyle=edge;g.stroke()
 }
 fill(await layer('land'),'#ebebeb','#979797',1.45)
 fill(await layer('lakes',p=>p.featurecla!=='Reservoir'&&p.scalerank<5),'#111','#808080',.63)
 g.beginPath();paint(await layer('rivers_lake_centerlines',p=>p.featurecla==='River'&&p.scalerank<4))
 g.lineWidth=.91;g.strokeStyle='#787878';g.stroke()
 const source=g.getImageData(0,0,width,height).data
 const relief=await sharp(zip('SR_HR')['SR_HR.tif'],{limitInputPixels:false}).greyscale().resize(width,height).raw().toBuffer()
 const field=Buffer.alloc(width*height)
 for(let i=0;i<field.length;i++){
   const f=source[4*i]
   field[i]=f<204?f:Math.min(255,Math.round(149+relief[i]*.33))
 }
 await sharp(field,{raw:{width,height,channels:1}}).webp({quality:96}).toFile('public/textures/coast.webp')
}
await masonry()
await globe()
