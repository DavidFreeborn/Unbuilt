import {sites,adjacent} from './sites.js'
import {geoEqualEarth} from 'd3-geo'
import {asset,plate} from './assets.js'

const project=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
// Preferred leader bearings, degrees clockwise from east. The two Paris
// designs share a location. The index remains in reading and keyboard order.
const bearings={newton:154,globe:76,liverpool:213,soviets:14,tatlin:-30,volkshalle:-98,air:-28,fuji:125,
  capitol:-36,governor:-74,bhoj:39,crescent:-155,illinois:190,attraction:-70,caracas:34,hassan:157,benard:149,melnikov:-40,peak:150,skymile:38,accra:65,ouaga:-167}

function separate(anchors,unit,r,w,h){
  const labels=[]
  for(const {x,y,site} of anchors){
    let best=Infinity,pos={x,y,dx:0,dy:0}
    const origin=bearings[site.id]*Math.PI/180
    for(let len=2*r;len<9*r;len+=.38*r){
      for(let j=-12;j<=12;j++){
        const a=origin+j*Math.PI/12,dx=len*Math.cos(a),dy=len*Math.sin(a)
        const px=x+dx,py=y+dy
        const min=r+4
        let cost=len+Math.abs(j)*r*.34
        if(cost>best||px<min+Math.max(0,755*unit-w/2)||py<min+Math.max(0,299*unit-h/2)||px>Math.min(unit*1440,755*unit+w/2)-min||py>Math.min(unit*701,299*unit+h/2)-min)continue
        for(const other of labels){
          const d=Math.hypot(px-other.x,py-other.y)
          if(d<2*r+4)cost+=1000*(2*r+4-d)
          const ox=other.x-x,oy=other.y-y
          if(ox*dx+oy*dy>0&&ox*dx+oy*dy<len*len&&Math.abs(ox*dy-oy*dx)<len*(r+1))cost+=500
        }
        for(const anchor of anchors){
          if(Math.hypot(px-anchor.x,py-anchor.y)<r+4)cost+=70
        }
        if(cost<best){best=cost;pos={x:px,y:py,dx,dy}}
      }
    }
    labels.push(pos)
  }
  return labels
}

export function setupMap(){
 const $=s=>document.querySelector(s)
 const frame=$('#viewport'),paper=$('#paper'),svg=$('#ink'),chart=$('.earth')
 chart.src=asset('chart.webp')
 const seas=[['Pacific',-107,-11],['Atlantic',-16,-24],['Indian',78,-25]]
 svg.innerHTML='<g class="seas" aria-hidden="true">'+seas.map(([name,lon,lat])=>{
   const [x,y]=project([lon,lat])
   return `<text x="${x}" y="${y}">${name} Ocean</text>`
 }).join('')+'</g>'+sites.map((s,i)=>`
   <a class="pin" href="#${s.id}" aria-label="${s.title}, ${s.place}. Explore in 3D">
     <path/><circle class="anchor" r="2.7"/>
     <g class="badge"><circle class="target"/><circle class="seal"/><image href="${plate(s.id)}" preserveAspectRatio="xMidYMid meet"/></g>
   </a>`).join('')
 $('#index').innerHTML=sites.map(s=>`<a href="#${s.id}">
   <span class="drawing"><img alt="" src="${plate(s.id)}"></span>
   <span>${s.title}</span></a>`).join('')
 const pins=[...svg.querySelectorAll('.pin')]
 const entries=[...document.querySelectorAll('#index a')]
 const preview=$('#preview')
 let selected
 function feature(site){
   if(site===selected)return
   selected=site
   preview.href='#'+site.id
   preview.innerHTML=`<div class="study"><img alt="" src="${plate(site.id)}"></div>
     <div class="caption"><h2>${site.title}</h2><p>${site.place} · ${site.year}</p></div>
     <span class="open">Explore in 3D <span aria-hidden="true">→</span></span>`
   for(const el of [...pins,...entries])el.classList.toggle('current',el.getAttribute('href')==='#'+site.id)
 }
 for(const [i,site] of sites.entries()){
   for(const el of [pins[i],entries[i]]){
     el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')feature(site)})
     el.addEventListener('focus',()=>feature(site))
   }
 }
 $('#prev').onclick=()=>feature(adjacent(selected,-1))
 $('#next').onclick=()=>feature(adjacent(selected,1))
 feature(sites[0])
 const bigger=$('[data-scale=in]'),smaller=$('[data-scale=out]'),fit=$('[data-scale=fit]')
 let scale=1,dx=0,dy=0,moved=false,loaded=false,last=0
 function limit(){return Math.max(5,5100/Math.max(270,frame.clientWidth))}
 function render(){
   const w=frame.clientWidth,h=frame.clientHeight
   if(!w||!h)return
   scale=Math.min(scale,limit())
   const unit=Math.min(w/1240,h/608)*scale
   const maxX=Math.max(0,(1440*unit-w)/2),maxY=Math.max(0,(701*unit-h)/2)
   const left=Math.min(0,Math.max(-maxX,-35*unit)),top=Math.min(maxY,51*unit)
   dx=Math.max(-maxX-left,Math.min(maxX-left,dx))
   dy=Math.max(-maxY-top,Math.min(maxY-top,dy))
   if(scale===1)dx=dy=0
   if(!maxX)dx=0
   if(!maxY)dy=0
   paper.style.cssText=`width:${unit*1440}px;height:${unit*701}px;transform:translate(-50%,-50%) translate(${dx+left}px,${dy+top}px)`
   if(unit!==last){
     last=unit
     svg.querySelector('.seas').setAttribute('transform','scale('+unit+')')
     const r=Math.min(27,(w<450?12:w<660?14:Math.min(22,w*.022))*Math.sqrt(scale))
     const anchors=sites.map(site=>{const [x,y]=project(site.coords);return {x:x*unit,y:y*unit,site}})
     const coords=separate(anchors,unit,r,scale===1?w:1e5,scale===1?h:1e5)
     pins.forEach((el,i)=>{
       const {x,y}=anchors[i],{dx,dy}=coords[i]
       el.setAttribute('transform',`translate(${x} ${y})`)
       el.querySelector('path').setAttribute('d',`M0 0L${dx} ${dy}`)
       el.querySelector('g').setAttribute('transform',`translate(${dx} ${dy})`)
       el.querySelector('.seal').setAttribute('r',r)
       el.querySelector('.target').setAttribute('r',r+2)
       const pic=el.querySelector('image'),half=r*.775
       for(const k of ['x','y'])pic.setAttribute(k,-half)
       for(const k of ['width','height'])pic.setAttribute(k,2*half)
     })
   }
   frame.classList.toggle('enlarged',scale>1)
   bigger.disabled=scale>=limit();smaller.disabled=scale<=1;fit.disabled=scale===1
   if(!loaded&&scale>1.25){loaded=true;chart.src=asset('chart-large.webp')}
 }
 function zoom(s,cx=0,cy=0){
   const next=Math.max(1,Math.min(limit(),s))
   dx=cx+(dx-cx)*next/scale;dy=cy+(dy-cy)*next/scale;scale=next
   if(scale===1)dx=dy=0
   render()
 }

 bigger.onclick=()=>zoom(scale*1.5)
 smaller.onclick=()=>zoom(scale/1.5)
 fit.onclick=()=>{zoom(1)}
 frame.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return
   if(e.target.closest('button')&&e.key===' ')return
   switch(e.key){
     case 'Home':zoom(1);break
     case '+':case '=':zoom(scale*1.5);break
     case '-':zoom(scale/1.5);break
     case 'ArrowLeft':dx+=65;break
     case 'ArrowRight':dx-=65;break
     case 'ArrowUp':dy+=65;break
     case 'ArrowDown':dy-=65;break
     case ' ':if(e.target.closest('a'))location.hash=e.target.closest('a').getAttribute('href');break
     default:return
   }
   e.preventDefault();render()
 })
 frame.addEventListener('focusin',e=>{
   if(!e.target.closest('a')||!e.target.matches(':focus-visible')||scale===1)return
   frame.scrollTop=frame.scrollLeft=0
   const box=frame.getBoundingClientRect(),b=e.target.closest('a').getBoundingClientRect()
   dx+=box.x+box.width/2-b.x-b.width/2;dy+=box.y+box.height/2-b.y-b.height/2;render()
 })
 const touches=new Map()
 function midpoint(){
   const [a,b]=[...touches.values()]
   return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]:[a.x,a.y,0]
 }
 frame.addEventListener('pointerdown',e=>{
   if(e.button!==0)return
   if(touches.size===0)moved=false
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(!e.target.closest('a,button'))frame.setPointerCapture(e.pointerId)
 })
 frame.addEventListener('pointermove',e=>{
   if(!touches.has(e.pointerId)||scale===1&&touches.size===1)return
   const [x,y,d]=midpoint()
   if(!moved&&Math.hypot(x-e.clientX,y-e.clientY)<5&&!d)return
   moved=true
   if(!frame.hasPointerCapture(e.pointerId))frame.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const [xx,yy,dist]=midpoint(),b=frame.getBoundingClientRect()
   dx+=xx-x;dy+=yy-y
   if(d&&dist)zoom(scale*dist/d,xx-b.x-b.width/2,yy-b.y-b.height/2)
   else render()
 })
 for(const action of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(action,e=>touches.delete(e.pointerId))
 frame.addEventListener('click',e=>{
   if(moved&&e.detail){e.preventDefault();e.stopPropagation();moved=false;return}

 },true)
 frame.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||scale===1&&document.documentElement.scrollHeight>innerHeight+2&&!frame.matches(':focus-within'))return
   e.preventDefault()
   const b=frame.getBoundingClientRect()
   zoom(scale*Math.exp(-e.deltaY*.0025),e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)
 },{passive:false})
 new ResizeObserver(render).observe(frame)
 render()
 return feature
}
