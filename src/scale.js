import {sites,fmt} from './sites.js'
import {ensurePlates,dimensions,previews} from './comparePlates.js'
import {comparisonGuide,entry,layout,frame} from './compareGuide.js'
import {bindComparison} from './compareControls.js'
import './compare.css'

const catalogue=[...sites].sort((a,b)=>b.height-a.height)
const initial=catalogue.map(s=>s.id)
const defaults=()=>({mode:'3d',humans:true,overlap:false})
const pressed=(button,on)=>button.setAttribute('aria-pressed',on)

export function setupScale(host){
 const choices=catalogue.map(s=>`<div class="choice"><label><input type="checkbox" value="${s.id}"><span>${s.name}</span><small>${fmt(s)}</small></label><button data-only="${s.id}" aria-label="Only ${s.name}">Only</button></div>`).join('')
 host.innerHTML=`<h2 class="compare-sr">Buildings at the same scale</h2>
 <div class="compare-bar">
   <div class="cluster compare-views" role="group" aria-label="View">
     <button data-mode="3d" title="Oblique view">Angled</button>
     <button data-mode="front">Front</button>
     <button data-mode="plan" title="View from above">Above</button>
   </div>
   <div class="compare-options">
     <button data-option="human" title="Show people 1.70 m tall">People</button>
     <button data-option="overlay" title="Line up the centres of the buildings">Overlay</button>
     <div class="compare-picker">
       <button data-option="choose" aria-expanded="false" aria-controls="selection">Buildings</button>
       <div id="selection" role="group" aria-label="Buildings to compare" hidden><div class="pick-all"><button id="every">Select all</button><button id="chosen">Done</button></div>${choices}</div>
     </div>
     <button data-option="all" title="Restore the original selection and view">Reset</button>
   </div>
 </div>
 <figure id="plot" aria-label="Buildings at a common scale in metres" aria-describedby="compare-key">
   <div class="comparison-marks" aria-hidden="true"></div>
   <div class="drawings" aria-hidden="true"></div>
   <div class="compare-room" hidden></div>
   <div class="comparison-names"></div>
   <div class="compare-status" role="status" hidden></div>
   <div class="compare-warning" role="status" hidden></div>
 </figure>
 <div class="row-bar">
    <button data-page-row="prev" title="Scroll left" aria-label="Scroll left">←</button>
    <div class="row-progress" role="scrollbar" tabindex="0" aria-label="Scroll along the buildings" aria-orientation="horizontal" aria-controls="plot" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
       <div class="row-track"><div class="row-notches"></div><div class="row-window"></div></div>
    </div>
    <button data-page-row="next" title="Scroll right" aria-label="Scroll right">→</button>
 </div>
 <div class="turn-bar">
   <div class="cluster compare-tools" role="group" aria-label="Zoom controls">
     <button data-camera="out" title="Zoom out" aria-label="Zoom out">−</button>
     <button data-camera="in" title="Zoom in" aria-label="Zoom in">+</button>
     <button data-camera="fit" title="Fit the selection on one line">Fit all</button>
   </div>
   <ul id="compare-key" class="compare-sr" aria-label="Selected buildings and approximate heights"></ul>
 </div>`
 const $=s=>host.querySelector(s)
 const plot=$('#plot'),room=$('.compare-room'),status=$('.compare-status')
 const warning=$('.compare-warning'),key=$('#compare-key'),picker=$('.compare-picker')
 const overlay=$('[data-option=overlay]'),human=$('[data-option=human]')
 const choose=$('[data-option=choose]'),selection=$('#selection')
 const modes=[...host.querySelectorAll('[data-mode]')],boxes=[...selection.querySelectorAll('input')]
 const active=new Set(initial)
 let state=defaults(),version=0,stage,session,controller,engine,fallback=false
 const menu=open=>{
   choose.setAttribute('aria-expanded',open)
   selection.hidden=!open
 }
 choose.onclick=()=>menu(selection.hidden)
 picker.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!selection.hidden){
     e.preventDefault()
     menu(false)
     choose.focus({preventScroll:true})
   }
 })
 function stop3d(){
   controller?.abort()
   controller=engine=undefined
   room.hidden=true
   room.replaceChildren()
 }
 function leave(){
   version++
   session?.abort()
   session=stage=undefined
   stop3d()
   menu(false)
 }
 function message(text){
   status.hidden=!text
   status.textContent=text
 }
 function unavailable(){
   if(!session||fallback)return
   fallback=true
   stop3d()
   if(state.mode==='3d')state.mode='front'
   warning.textContent='Still views. Choose Angled to retry 3D.'
   warning.hidden=false
   update(true)
 }
 function controls(list){
   const {mode,humans,overlap}=state
   for(const b of modes)pressed(b,b.dataset.mode===mode)
   pressed(overlay,overlap)
   overlay.disabled=list.length===1
   human.disabled=fallback&&mode==='plan'
   pressed(human,humans&&!human.disabled)
   for(const b of boxes){b.checked=active.has(b.value);b.disabled=active.size===1&&b.checked}
   const ids=list.map(s=>s.id).join(',')
   if(ids!==key.dataset.ids){
     key.dataset.ids=ids
     key.innerHTML=list.map(s=>`<li>${s.name} · ${fmt(s)}</li>`).join('')
   }
   plot.dataset.view=mode
   plot.dataset.overlay=overlap
   plot.dataset.people=humans&&!human.disabled
 }
 async function update(reset=false){
   if(!session||host.hidden)return
   const id=++version
   const list=catalogue.filter(s=>active.has(s.id))
   if(list.length===1)state.overlap=false
   controls(list)
   const live=engine?.loaded(list)
   host.dataset.live=!!live
   if(live){
     stage.update(list,state,engine,reset)
     if(id===version){message('');plot.setAttribute('aria-busy','false')}
     return
   }
   plot.setAttribute('aria-busy','true')
   try{
     await ensurePlates(list,session.signal)
     if(id!==version)return
     if(fallback){
       stage.update(list,state,null,reset)
       message('')
       plot.setAttribute('aria-busy','false')
       return
     }
     message('Preparing 3D…')
     const {createComparison}=await import('./compare3d.js')
     if(id!==version)return
     if(!engine){
       controller=new AbortController()
       room.innerHTML='<canvas tabindex="0" aria-label="3D comparison. Left and right arrows rotate. Shift and arrows pan. Plus and minus zoom. Home fits the row."></canvas>'
       engine=createComparison(room,controller.signal,unavailable)
     }
     await engine.show(list,n=>{
       if(id===version)message(n<list.length?`Preparing 3D · ${n} of ${list.length}`:'Preparing 3D…')
     })
     if(id===version)update(reset)
   }catch{
     if(id!==version)return
     if(!fallback)unavailable()
     else{
       message('A drawing did not load. Select the view again to retry.')
       plot.setAttribute('aria-busy','false')
     }
   }
 }
 function select(view){
   state.mode=view
   if(view==='3d'&&fallback){
     fallback=false
     warning.hidden=true
   }
   update(true)
 }
 boxes.forEach(b=>b.onchange=()=>{
   if(b.checked)active.add(b.value)
   else if(active.size>1)active.delete(b.value)
   update()
 })
 for(const b of modes)b.onclick=()=>select(b.dataset.mode)
 overlay.onclick=()=>{state.overlap=!state.overlap;update()}
 human.onclick=()=>{state.humans=!state.humans;update()}
 $('#every').onclick=()=>{initial.forEach(id=>active.add(id));update()}
 $('#chosen').onclick=()=>{menu(false);choose.focus()}
 for(const b of selection.querySelectorAll('[data-only]'))b.onclick=()=>{
   active.clear();active.add(b.dataset.only);update()
 }
 $('[data-option=all]').onclick=()=>{
   active.clear()
   initial.forEach(id=>active.add(id))
   state=defaults()
   select('3d')
 }
 return (signal,include)=>{
   leave()
   if(signal?.aborted)return
   if(include&&initial.includes(include)){
     active.add(include)
   }
   session=new AbortController()
   signal?.addEventListener('abort',leave,{once:true})
   const options={signal:session.signal}
   const outside=e=>{if(!selection.hidden&&!picker.contains(e.target))menu(false)}
   document.addEventListener('pointerdown',outside,options)
   document.addEventListener('focusin',outside,options)
   // Bind the viewer to the space left below the real header, including
   // wrapped navigation and browser zoom. Never resize on a scroll.
   function size(){
     const top=host.getBoundingClientRect().top+window.scrollY
     host.style.setProperty('--room-height',Math.max(146,Math.floor(window.innerHeight-top-4))+'px')
   }
   size()
   window.addEventListener('resize',size,options)
   const header=document.getElementById('mast')
   if(header){
     const watch=new ResizeObserver(size)
     watch.observe(header)
     session.signal.addEventListener('abort',()=>watch.disconnect(),{once:true})
   }
   stage=compareStage(host,session.signal,unavailable)
   fallback=false
   warning.hidden=true
   if(include&&initial.includes(include)){
     const current=stage
     return update().then(()=>{if(stage===current)stage.reveal(include)})
   }
   return update()
 }
}

const homeYaw=-Math.PI/8
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))

// One camera for the plates, the live scene and the non-WebGL fallback.
// Swapping the image source never changes the scroll position or zoom.
function compareStage(root,signal,onFailure){
 const $=s=>root.querySelector(s)
 const plot=$('#plot'),room=$('.compare-room')
 const preview=previews($('.drawings')),guide=comparisonGuide(root)
 let selected=''
 let view,pose,options,renderer,yaw=homeYaw,raf=0
 let along=0,stacked=0,overview=false
 const fitButton=$('[data-camera=fit]')
 const memory=new Map()
 function paint(){
   cancelAnimationFrame(raf);raf=0
   if(!view||signal.aborted)return
   if(!pose.overlap)along=pose.scroll?pose.offset/pose.scroll:along
   if(pose.overlap)stacked=pose.lift
   guide(view,pose,options.mode)
   plot.dataset.ppm=(pose.grid?.ppm??pose.ppm).toFixed(6)
   plot.dataset.offset=pose.offset.toFixed(2)
   const fitted=pose.ppm<=view.fit+.0001
   fitButton.textContent=fitted&&view.fit<view.ppm?'Enlarge':'Fit all'
   fitButton.title=fitted&&view.fit<view.ppm?'Return to the larger view':'Fit the selection on one line'
   $('[data-camera=out]').disabled=fitted
   $('[data-camera=in]').disabled=pose.ppm>=view.maxZoom-.001
   if(!renderer){
     preview.paint(view,pose,options)
     return
   }
   try{
     renderer.draw(view,pose,options,yaw)
     room.hidden=false
     plot.tabIndex=-1
     preview.clear()
   }catch(error){
     onFailure(error)
   }
 }
 function invalidate(){
   if(!raf&&!signal.aborted)raf=requestAnimationFrame(paint)
 }
 function update(list,state,engine,reset=false){
   const {clientWidth:w,clientHeight:h}=plot
   if(w<80||h<50)return
   const changed=!view||view.items.length!==list.length||list.some((s,i)=>s.id!==view.items[i].site.id)
   const cameraChanged=state.mode!==options?.mode
   const resize=!view||view.w!==w||view.h!==h
   const rearrange=resize||changed||cameraChanged||reset
   const swap=state.overlap!==options?.overlap
   if(reset||!list.some(m=>m.id===selected))selected=''
   renderer=engine
   room.hidden=!renderer
   plot.tabIndex=renderer?-1:0
   options={...state}
   if(rearrange){
     const old=view
     const previous=pose
     const items=list.map(site=>{
       if(!memory.has(site.id))memory.set(site.id,entry(site,dimensions(site.id)))
       return memory.get(site.id)
     })
     if(reset||cameraChanged||!old){
       for(const m of memory.values())m.angle=0
       yaw=state.mode==='3d'?homeYaw:0
     }
     if(changed||reset){along=0;stacked=0;overview=true}
     view=layout(w,h,items,state.mode)
     const relative=old&&!changed&&!reset&&!cameraChanged?previous.ppm/old.ppm:1
     const ppm=overview?view.fit:clamp(view.ppm*relative,view.fit,view.maxZoom)
     pose=frame(view,ppm,along*Math.max(0,view.span*ppm-view.width),0,state.overlap)
   }else if(swap){
     pose=frame(view,pose.ppm,along*Math.max(0,view.span*pose.ppm-view.width),state.overlap?stacked:0,state.overlap)
   }
   paint()
 }
 function position(x,y=pose.lift){
   pose=frame(view,pose.ppm,x,y,pose.overlap)
   invalidate()
 }
 function page(amount){if(view)position(pose.offset+view.width*amount*.835)}
 function pan(dx,dy){position(pose.offset-dx,pose.lift+dy)}
 function zoom(factor,x,y){
   // Zoom controls and keys keep the shared baseline in view. A wheel
   // or pinch uses the pointer position instead, even high on a tower.
   if(pose.grid&&factor>1){
     const closest=x===undefined?memory.get(selected)||view.items[0]:view.items.reduce((near,m)=>{
       const dist=m=>{const p=pose.grid.positions.get(m);return Math.hypot(p.x-x,p.y-y)}
       return dist(m)<dist(near)?m:near
     })
     const k=Math.max(view.ppm,pose.grid.ppm*factor)
     overview=false
     pose=frame(view,k,closest.x*k-view.width/2,Math.min(0,(view.height-view.top*k)*.5),false)
     invalidate();return
   }
   if(x===undefined){
     const item=memory.get(selected)
     const cx=item&&!pose.overlap?pose.x+item.x*pose.ppm:view.mid
     x=cx>=view.left&&cx<=view.left+view.width?cx:view.mid
     const baseline=pose.y+view.bottom*pose.ppm
     y=options.mode==='plan'||view.items.length===1?view.height/2+view.pad:
        clamp(baseline,view.pad,view.pad+view.height)
   }
   const ppm=clamp(pose.ppm*factor,view.fit,view.maxZoom)
   overview=ppm<=view.fit+.0001
   const ratio=ppm/pose.ppm
   const nx=x+(pose.x-x)*ratio,ny=y+(pose.y-y)*ratio
   const centre=frame(view,ppm,0,0,pose.overlap)
   pose=frame(view,ppm,view.left-nx,overview?0:ny-centre.y,pose.overlap)
   invalidate()
 }
 function fit(){
   if(!view)return
   overview=pose.ppm>view.fit+.0001
   const ppm=overview?view.fit:view.ppm
   pose=frame(view,ppm,overview?0:along*Math.max(0,view.span*ppm-view.width),0,pose.overlap)
   paint()
 }
 function focus(x,y){
   zoom(2.35,x,y)
   pan(view.mid-x,view.height*.52+view.pad-y)
 }
 function turn(angle,id=selected){
   if(!view||!renderer||!angle)return
   const chosen=memory.get(id)
   if(chosen)chosen.angle=(chosen.angle+angle)%(2*Math.PI)
   else yaw=(yaw+angle)%(2*Math.PI)
   invalidate()
 }
 function pick({x,y},press){
   if(!view)return
   let nearest,dist=Infinity
   const {tilt}=view,{ppm}=pose
   if(!pose.overlap)for(const m of view.items){
     const pt=pose.grid?.positions.get(m)
     if(pt){
       if(Math.abs(x-pt.x)<=pt.width/2&&y>=pt.y-m.top*pose.grid.ppm-9&&y<=pt.y+m.bottom*pose.grid.ppm+8){nearest=m;break}
       continue
     }
     const d=Math.abs(x-(pose.x+m.x*ppm))
     if(y<pose.y-m.top*ppm-10||y>pose.y+m.bottom*ppm+10||d>m.radius*ppm+8||d>=dist)continue
     const level=Math.max(0,(pose.y-y)/ppm)
     // A tall tower's podium can be much wider than its crown.
     if(['illinois','skymile'].includes(m.site.id)&&options.mode!=='plan'){
       const t=clamp(level/(m.height*Math.cos(tilt)),0,1)
       const taper=m.site.id==='illinois'&&t>.018?.5*(1-t)+.035:1-.75*t
       if(d>m.radius*ppm*taper+9)continue
     }
     dist=d;nearest=m
   }
   if(press&&!pose.overlap){
     selected=nearest?.site.id||''
     plot.dataset.selected=selected
   }
   return selected
 }
 function reveal(id){
   if(!view||pose.grid||pose.overlap||!memory.has(id))return
   const m=memory.get(id)
   const cx=pose.x+m.x*pose.ppm
   const half=Math.min(view.width/2,m.slot*pose.ppm/2)
   if(cx-half<view.left||cx+half>view.left+view.width)position(m.x*pose.ppm-view.width/2)
 }
 plot.addEventListener('keydown',e=>{
   const id=e.target.closest('[data-label]')?.dataset.label
   if(!id||!renderer||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   selected=id
   turn(e.key==='ArrowLeft'?-Math.PI/10:Math.PI/10,id)
 },{signal})
 bindComparison(root,{
   ready:()=>!!view,still:()=>!renderer,scrollable:()=>pose?.scroll>.5,
   fit,pick,turn,pan,zoom,focus,page,scrollTo:f=>position(pose.scroll*f)
 },signal)
 const observer=new ResizeObserver(()=>{
   if(view&&options)update(view.items.map(m=>m.site),options,renderer)
 })
 observer.observe(plot)
 signal.addEventListener('abort',()=>{
   cancelAnimationFrame(raf)
   observer.disconnect()
   preview.clear()
   $('.comparison-marks').replaceChildren()
   $('.comparison-names').replaceChildren()
   delete $('.comparison-names').dataset.markup
 },{once:true})
 return {update,reveal}
}
