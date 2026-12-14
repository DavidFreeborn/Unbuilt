import {folded} from './rows.js'
import {fmt} from './sites.js'

// One world-space row. Each structure has a circular envelope that holds
// it at every rotation. Every distance, including zoom, is shared.
export const tiltAngle=.145
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function interval(min){
 const size=10**Math.floor(Math.log10(min))
 return Number(([1,2,2.5,3,4,5,10].find(n=>size*n>=min)*size).toPrecision(6))
}

export function entry(site,plate){
 const {plan,front}=plate
 const half=a=>Math.max(-a[0],a[0]+a[1])
 const radius=Math.hypot(half([plan.left,plan.width]),half([plan.top,plan.height]))
 return {site,plate,height:front.height,radius,angle:0,x:0}
}

export function layout(w,h,items,mode){
 const compact=w<720,short=h<280
 const left=compact?43:55,right=compact?13:26
 const width=Math.max(1,w-left-right),mid=left+width/2
 const title=short?43:compact?72:78,pad=short?10:16
 const height=Math.max(12,h-title-pad)
 const tilt=mode==='plan'?Math.PI/2:mode==='3d'?tiltAngle:0
 const st=Math.sin(tilt),ct=Math.cos(tilt)
 for(const m of items){
   m.top=Math.max(m.height*ct+m.radius*st,m.radius*st)
   m.bottom=(m.radius+1.6)*st
 }
 const top=Math.max(...items.map(m=>m.top)),bottom=Math.max(...items.map(m=>m.bottom))
 const range=top+bottom
 const largest=Math.max(...items.map(m=>2*m.radius))
 const count=items.length
 // Reserve two lines for a full name and height. The central axis of each
 // monument remains directly above its caption as the row slides.
 const label=count>10?Math.min(72,Math.max(24,width/count)):short?105:compact?128:148
 const desired=Math.min(height/range,width/Math.max(largest,1))
 const naturalGap=clamp(range*.125,3,20)
 const run=items.reduce((sum,m)=>sum+2*m.radius,0)+naturalGap*(count-1)
 const group=count<=3?Math.min(desired,width/run):desired
 let cursor=0
 for(const m of items){
   const slot=Math.max(label/group,m.radius*2+naturalGap)
   m.x=cursor+slot/2
   m.slot=slot
   cursor+=slot
 }
 const span=cursor
 const fit=Math.min(width/span,height/range)
 // Small selections are usually more useful together than one at a time.
 const ppm=span*group<=width*1.13||count<=3?fit:group
 const maxZoom=Math.max(ppm*8,height/5)
 return {w,h,items,top,bottom,width,height,mid,left,right,title,pad,tilt,span,fit,ppm,maxZoom}
}

export function frame(view,ppm,offset=0,lift=0,overlap=false){
 const {width,left,mid,span,top,bottom,height,pad}=view
 const scroll=overlap?0:Math.max(0,span*ppm-width)
 offset=clamp(offset,0,scroll)
 const x=overlap?mid:scroll>0?left-offset:mid-span*ppm/2
 const total=(top+bottom)*ppm
 const ideal=pad+(height-total)*.5+top*ppm
 // Keep the shared baseline reachable at any zoom.
 const limit=Math.max(0,(total-height)/2)+height*.26
 lift=clamp(lift,-limit,limit)
 const y=ideal+lift
 const fitted=!overlap&&ppm<=view.fit+.0001
 const missing=fitted&&labels(view,{x,ppm}).length<view.items.length
 const grid=fitted?folded(view,overlap,missing):null
 return {ppm,x,y,scroll,offset,lift,overlap,grid}
}

// Preserve the full names in the title and accessible name. On a
// packed row, stagger short labels so neighbouring centres are unambiguous.
const brief={
 melnikov:'Columbus Lighthouse',benard:'Legislative Palace',ouaga:'National Assembly',
 accra:'Ghana Cathedral',hassan:'Hassan Mosque'
}
const compact={
 newton:'Newton',tatlin:'Tatlin',soviets:'Soviets',volkshalle:'Volkshalle',
 liverpool:'Liverpool',crescent:'Crescent',governor:'Governor',air:'City in Air',
 attraction:'Attraction',hassan:'Hassan',bhoj:'Bhojeshwar',globe:'Globe',
 capitol:'Capitol',fuji:'Mount Fuji',caracas:'Caracas',illinois:'Illinois',
 ouaga:'Assembly',accra:'Accra',benard:'Legislature',melnikov:'Columbus',
 peak:'The Peak',skymile:'Sky Mile'
}
// Short place names fit the narrowest cells. Each link retains the
// complete building and location in its title and accessible name.
const narrow={bhoj:'Bhojpur',fuji:'Fuji',volkshalle:'Berlin',liverpool:'Liverpool',benard:'Mexico',melnikov:'Columbus',attraction:'Hotel',ouaga:'Assembly',governor:'Governor',air:'Tokyo'}
export function labels(view,pose){
 if(pose.overlap)return []
 const {left,width,h,items}=view,{x,ppm}=pose
 const short=h<280
 const titles=[],edge=[left,left]
 const stagger=!short&&items.length>2&&items.some(m=>m.slot*ppm<82)
 for(const [i,m] of items.entries()){
   const centre=x+m.x*ppm
   if(centre<left||centre>left+width)continue
   const span=m.slot*ppm
   const room=Math.min(centre-left,left+width-centre)*2
   const full=!stagger&&span>=(short?100:124)&&room>=Math.min(span-3,191)-1
   const {id}=m.site
   const name=full?(span<169&&brief[id]||m.site.name):compact[id]||m.site.name
   const needed=full?Math.min(span-3,191):Math.max(39,Math.min(107,name.length*6.08+4))
   const row=stagger?i%2:0
   const anchor=clamp(centre,left+needed/2,left+width-needed/2)
   if(anchor-needed/2<edge[row]-.01||Math.abs(anchor-centre)>needed*.32)continue
   edge[row]=anchor+needed/2+1
   titles.push({site:m.site,name,width:needed,centre:anchor,full,row})
 }
 return titles
}

export function ticks(view,pose,mode){
 const {height,pad,tilt}=view,{ppm,y}=pose
 const plan=mode==='plan',dy=ppm*(plan?1:Math.cos(tilt))
 const step=interval(clamp(height/7,32,59)/dy)
 const bottom=height+pad
 const first=Math.max(plan?-Infinity:0,Math.ceil((y-bottom)/(step*dy)))
 const last=Math.floor((y-pad)/(step*dy))
 const result=[]
 for(let i=first;i<=last;i++)result.push({y:y-i*step*dy,value:+(i*step).toFixed(4)})
 return result
}

export function comparisonGuide(root){
 const $=s=>root.querySelector(s)
 const lines=$('.comparison-marks'),names=$('.comparison-names')
 const rail=$('.row-progress'),cursor=$('.row-window'),buttons=root.querySelectorAll('[data-page-row]')
 const notches=$('.row-notches')
 let last
 return (view,pose,mode)=>{
   const {width,left,items,span}=view
   const {ppm,offset,scroll,x}=pose
   root.style.setProperty('--scale-left',view.left+'px')
   root.style.setProperty('--scale-right',view.right+'px')
   const grid=pose.grid
   const marks=grid?grid.rows.flatMap(row=>{
     const step=interval(43/grid.ppm)
     const count=Math.floor(row.up*grid.ppm/43)
     const ticks=[{value:0,y:row.y}]
     for(let i=1;i<=count&&i*step<=row.up;i++){
       if(mode!=='plan')ticks.push({value:i*step,y:row.y-i*step*grid.ppm*Math.cos(view.tilt)})
     }
     return ticks
   }):ticks(view,pose,mode)
   lines.innerHTML=marks.map(t=>`<div style="top:${t.y}px" class="comparison-tick${t.value?'':' datum'}"><span>${t.value}${t.value?'':' m'}</span></div>`).join('')
   const captions=grid?grid.rows.flatMap(row=>row.members.map(m=>{
     const pt=grid.positions.get(m)
     const id=m.site.id
     const name=pt.width<64&&narrow[id]||compact[id]
     return {site:m.site,name,width:pt.width-1,centre:pt.x,top:row.label}
   })):labels(view,pose)
   const html=captions.map(({site,name,width,centre,full,row,top})=>
     `<a class="chart-name${full?'':' short'}${row?' lower':''}" href="#${site.id}" data-label="${site.id}" title="${site.name}, ${site.place}" style="left:${centre}px;width:${width}px;${grid?"top:"+top+"px":""}"><span>${name}</span> <small>${fmt(site)}</small><span class="compare-sr">${site.name}, ${site.place}</span></a>`
   ).join('')
   if(names.dataset.markup!==html){
     names.innerHTML=html
     names.dataset.markup=html
   }
   if(last!==view){
     last=view
     notches.innerHTML=items.map(m=>`<i style="left:${100*m.x/span}%"></i>`).join('')
   }
   for(const b of buttons)b.disabled=b.dataset.pageRow==='prev'?offset<.5:offset>=scroll-.5
   const extent=width+scroll
   cursor.style.width=100*width/extent+'%'
   cursor.style.left=100*offset/extent+'%'
   rail.setAttribute('aria-disabled',scroll<.5)
   rail.setAttribute('aria-valuenow',scroll?Math.round(100*offset/scroll):0)
   rail.tabIndex=scroll>.5?0:-1
   const showing=items.filter(m=>x+m.x*ppm>=left&&x+m.x*ppm<=left+width)
   const first=showing[0]?.site.place.split(',')[0],lastPlace=showing.at(-1)?.site.place.split(',')[0]
   const description=pose.overlap?'Overlay':scroll<.5?'All in view':!first?'Scroll along the row':first===lastPlace?first:first+' – '+lastPlace
   rail.setAttribute('aria-valuetext',description)
   root.dataset.scrollable=scroll>.5
   root.dataset.fitted=ppm<=view.fit+.0001
   root.dataset.short=view.h<280
   root.dataset.folded=!!grid
   names.style.top=grid?'0px':clamp(pose.y+view.bottom*ppm+8,view.pad,view.h-view.title+5)+'px'
 }
}
