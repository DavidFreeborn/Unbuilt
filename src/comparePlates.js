import {figureId} from './sites.js'
import {asset,plate as illustration} from './assets.js'

// Shared metadata for both the portable and the hosted edition.
const data={}

export function dimensions(id){return data[id]}

export async function ensurePlates(sites,signal){
 const missing=[...new Set(sites.flatMap(s=>[s.id,figureId(s)]))].filter(id=>!data[id])
 await Promise.all(missing.map(async id=>{
   const response=await fetch(asset('plates/'+id+'.json'),{signal})
   if(!response.ok)throw Error('Missing plate dimensions for '+id)
   data[id]=await response.json()
 }))
}

// Only used when the graphics context is unavailable.
export function previews(layer){
 let key='',nodes=[]
 function clear(){
   layer.replaceChildren()
   nodes=[]
   key=''
 }
 function paint(view,pose,options){
   const {items}=view,{x,y,ppm,overlap}=pose
   const mode=options.mode==='3d'?'small':options.mode
   const figures=options.humans&&mode!=='plan'
   const ids=mode+':'+figures+':'+items.map(m=>m.site.id).join(',')
   if(ids!==key){
     clear()
     key=ids
     for(const m of items){
       const img=new Image(),id=m.site.id
       img.alt=''
       img.decoding='async'
       img.draggable=false
       img.src=illustration(id,mode)
       layer.append(img)
       let figure
       if(figures){
         figure=new Image()
         figure.alt=''
         figure.className='little'
         figure.src=illustration(figureId(m.site),'front')
         layer.append(figure)
       }
       nodes.push({img,figure,m})
     }
   }
   for(const [i,{img,figure,m}] of nodes.entries()){
     const plate=m.plate[mode]
     const pt=pose.grid?.positions.get(m)
     const centre=pt?.x??x+(overlap?0:m.x*ppm)
     const density=pose.grid?.ppm??ppm
     const place=(image,l,t,w,h)=>Object.assign(image.style,{
       transform:'translate3d('+(centre+l*density)+'px,'+((pt?.y??y)+t*density)+'px,0)',
       width:density*w+'px',height:density*h+'px'
     })
     place(img,plate.left,plate.top,plate.width,plate.height)
     img.style.opacity=overlap?.77:1
     img.style.zIndex=overlap?1+items.filter(a=>a.height>m.height).length:1
     if(figure){
       figure.hidden=overlap&&i!==nodes.length-1
       const {width,height}=dimensions(figureId(m.site)).front
       place(figure,-width*.5,-height+(mode==='small'?(m.radius+.85)*Math.sin(view.tilt):0),width,height)
     }
   }
 }
 return {paint,clear}
}
