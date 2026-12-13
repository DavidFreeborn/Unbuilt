// Build the base map once. Keep geography out of the browser's drawing loop.
import {geoEqualEarth,geoGraticule,geoPath} from 'd3-geo'
import * as shp from 'shapefile'
import {unzipSync} from 'fflate'
import {createCanvas} from '@napi-rs/canvas'
import sharp from 'sharp'
import {readFileSync} from 'node:fs'

const sphere={type:'Sphere'}, W=4320, scale=W/1440
const project=geoEqualEarth().fitWidth(W,sphere).precision(.16)
const H=Math.ceil(project([0,0])[1]*2)
const can=createCanvas(W,H), g=can.getContext('2d'), draw=geoPath(project,g)
const zip=n=>unzipSync(readFileSync((process.env.MAP_DATA||'.cache')+'/'+n+'.zip'))
async function vectors(name,test){
  const n='ne_50m_'+name,data=zip(n)
  const geo=await shp.read(data[n+'.shp'],data[n+'.dbf'],{encoding:'utf-8'})
  if(test)geo.features=geo.features.filter(x=>test(x.properties))
  return geo
}
const land=await vectors('land')
const lakes=await vectors('lakes',p=>p.featurecla!=='Reservoir' && p.scalerank<5)
const rivers=await vectors('rivers_lake_centerlines',p=>p.featurecla==='River'&&p.scalerank<5)
const relief=await sharp(zip('SR_HR')['SR_HR.tif'],{limitInputPixels:false})
  .resize(10800).greyscale().raw().toBuffer()
function path(shape){g.beginPath();draw(shape)}
function line(c,w,d=[]){g.strokeStyle=c;g.lineWidth=w*scale;g.setLineDash(d.map(x=>x*scale));g.stroke()}
function fill(c){g.fillStyle=c;g.fill()}
g.lineJoin='round';g.lineCap='round'
path(sphere);g.save();g.fillStyle='#123550';g.fillRect(0,0,W,H)
const grid=geoGraticule().step([15,15])()
const equator={type:'LineString',coordinates:Array.from({length:37},(_,i)=>[(i-18)*10,0])}
path(grid);line('rgba(178,210,227,.35)',.52)
path(equator);line('rgba(213,234,240,.5)',.85,[4,3])
path(land);line('rgba(95,146,170,.25)',6);line('rgba(109,165,183,.28)',3);fill('#7e9eae')
g.save();g.clip()
const layer=createCanvas(W,H),lc=layer.getContext('2d'),data=lc.createImageData(W,H)
const pix=data.data
// Equal Earth's parallels are horizontal and equally spaced along each parallel.
// Invert one point per row to avoid numerical drift or expensive per-pixel projection.
let seed=12340
function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}

for(let y=0;y<H;y++){
 const lat=project.invert([W/2,y+.5])[1], r=project([180,lat])[0]-W/2
 const j=Math.min(5399,Math.max(0,Math.floor(5400*(90-lat)/180)))*10800
 for(let x=Math.floor(W/2-r);x<W/2+r;x++){
   const u=(x+.5-W/2)/r, k=j+Math.min(10799,Math.max(0,Math.floor(5400*(1+u))))
   const h=relief[k], shade=(h-205)*1.28

   const grain=(noise()-.5)*11
   const i=(y*W+x)*4,b=Math.min(32,shade*.76)+grain
   pix[i]=116+b
   pix[i+1]=152+b
   pix[i+2]=165+b
   pix[i+3]=255
 }
}

lc.putImageData(data,0,0)
g.drawImage(layer,0,0)
path(grid);line('rgba(215,242,248,.31)',.42)
path(equator);line('rgba(230,244,239,.7)',.75,[4,3])
path(rivers);line('rgba(35,81,101,.56)',.52)
g.restore()
path(land);line('#c3d2d4',.62)
path(lakes);fill('#214461');line('#adced3',.32)

g.restore()
const frame=g.getImageData(0,0,W,H)
for(let i=0;i<frame.data.length;i+=4){
 const grain=(noise()-.5)*8
 for(let c=0;c<3;c++)frame.data[i+c]+=grain
}
const img=sharp(frame.data,{raw:{width:W,height:H,channels:4}})
await img.clone().webp({quality:88,alphaQuality:80,effort:5}).toFile('public/chart-large.webp')
await img.resize(2160).webp({quality:90,effort:5}).toFile('public/chart.webp')
console.log(W,H)
