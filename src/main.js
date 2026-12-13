import {sites,adjacent,fmt} from './sites.js'
import {plate,asset} from './assets.js'
import {setupMap} from './map.js'
import {setupScale} from './scale.js'

const $=s=>document.querySelector(s)
const atlas=$('#atlas'),visit=$('#visit'),compare=$('#compare')
const feature=setupMap(),startCompare=setupScale(compare)
const citations=s=>'<ul>'+s.sources.map(([label,url])=>`<li><a href="${url}" rel="noopener" target="_blank">${label}</a></li>`).join('')+'</ul>'
$('#bibliography').innerHTML=sites.map(s=>`<details><summary>${s.title}, ${s.place}</summary>
  <p><a href="#${s.id}">View the model</a> · ${s.architect}, ${s.year}</p><p>${s.model}</p>${citations(s)}</details>`).join('')
for(const a of document.querySelectorAll('[data-file]')){
 a.href=asset(a.dataset.file)
 a.target='_blank'
 a.rel='noopener'
}
function open(el){el.showModal();el.scrollTop=0}
$('#methodsJump').onclick=()=>open($('#methodology'))
document.addEventListener('click',e=>{
 const dialog=e.target.closest('dialog')
 if(dialog&&(e.target.closest('[data-dismiss]')||e.target.closest('a[href^="#"]')))dialog.close()
 if(e.target===dialog){
   const b=dialog.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 }
})
const compact=matchMedia('(max-width:1099px), (max-height:699px)')
function catalogue(){
 const index=$('#index'),modal=$('#catalogue')
 if(!compact.matches&&modal.open)modal.close()
 ;(compact.matches?modal:atlas).append(index)
}
compact.addEventListener('change',catalogue)
catalogue()
$('.listBtn').onclick=()=>open($('#catalogue'))
const clock=t=>String(Math.floor(t)).padStart(2,'0')+':'+String(Math.round(t%1*60)).padStart(2,'0')
import studies from '../tools/detail-views.json'
const requestedStudy=new URLSearchParams(location.search).get('detail')
let hour=9,screen
async function show(s,signal){
 const detail=requestedStudy&&studies[s.id]?.find(v=>s.id+'-'+v[0]===requestedStudy)
 if(detail)hour=detail[3]??9
 const next=adjacent(s,1),prev=adjacent(s,-1)
 const arrows=[['in','+','Zoom in'],['out','−','Zoom out'],['left','↶','Turn left'],['right','↷','Turn right']]
 const moves=[['left','Left'],['forward','Forward'],['back','Back'],['right','Right'],['rise','Up'],['sink','Down']]
 visit.innerHTML=`
   <header class="title-line">
     <div><h2 tabindex="-1">${s.title}</h2><span>${s.place} · ${s.year} <span class="author">· ${s.architect}</span></span></div>
     <nav aria-label="Browse designs">
       <button id="story">Design notes</button>
       <a href="#${prev.id}" aria-label="Previous design, ${prev.title}" title="${prev.title}">←</a>
       <a href="#${next.id}" aria-label="Next design, ${next.title}" title="${next.title}">→</a>
     </nav>
   </header>
   <div class="view-frame">
     <div class="stage">
       <img alt="Oblique view of ${s.title}" class="poster" hidden>
       <canvas aria-label="${s.title} in 3D. Drag or use the arrow keys to rotate. Plus and minus zoom. Home resets the view." aria-describedby="description" tabindex="0"></canvas>
       <div class="dimension" title="Model height"><strong>${fmt(s)}</strong></div>
       <button class="expand" aria-label="Full screen" title="Full screen"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5"/></svg></button>
       <div class="orbit live">${arrows.map(([id,glyph,title])=>`<button data-turn="${id}" aria-label="${title}" title="${title}">${glyph}</button>`).join('')}</div>
       <div id="measureText" role="status" hidden></div>
       <div id="pad" class="cluster live" hidden>${moves.map(([id,name])=>`<button data-move="${id}">${name}</button>`).join('')}</div>
       <div class="loading" role="status">Preparing 3D view…</div>
     </div>
     <div class="controls">
       <div class="cluster">
         <button data-pose="home" id="reset">Full view</button>
         <button data-pose="front">Front</button>
         <button data-pose="aerial">Aerial</button>
         <button data-pose="street" class="live">Eye level</button>
       </div>
       <label class="light live">Time of day <input id="light" type="range" min="5" max="19" step=".25" value="${hour}" aria-valuetext="${clock(hour)}"><output for="light">${clock(hour)}</output></label>
       <div class="extras live">
         <label><input type="checkbox" id="person"> Person</label>
         <button data-pose="visitor" hidden>Find person</button>
         <button id="move" aria-controls="pad" aria-expanded="false">Move</button>
         <button id="tape" aria-pressed="false">Measure</button>
         <button id="help" aria-label="Controls" title="Controls">?</button>
       </div>
     </div>
     <dialog id="guide" aria-labelledby="how"><header><h2 id="how">Controls</h2><button data-dismiss>Close</button></header>
     <p>Drag to orbit. Up close you turn around the surface in front of you. Scroll or pinch to zoom. Shift-drag to pan. Double-click a detail to centre it. With the model in focus use the arrow keys, +, − and Home. Use Move or W, A, S and D to travel, E and Q to rise and descend. Hold Shift for more speed.</p>
     <p>Eye level starts 1.70 m above the ground. Person adds a 1.70 m figure near the front. Choose Find person to move close. For a distance in the model, choose Measure and select two points, or use Shift and the arrow keys to move the crosshair and Enter to select.</p>
     </dialog>
   </div>
   <dialog class="notes" aria-labelledby="notesTitle">
     <header><h2 id="notesTitle">${s.title}</h2><button data-dismiss>Close</button></header>
     <h3>${s.architect} · ${s.year}</h3>
     <div><p id="description">${s.description}</p><p>${s.history}</p></div>
     <div><h3>About the model</h3><p>${s.model}</p>
       <h3>Sources</h3>${citations(s)}</div>
   </dialog>`
 $('#story').onclick=()=>open($('.notes'))
 $('#help').onclick=()=>open($('#guide'))
 const fresh=$('.stage canvas')
 if(screen){
   screen.className=''
   screen.hidden=false
   for(const k of Object.keys(screen.dataset))delete screen.dataset[k]
   for(const attr of fresh.attributes)screen.setAttribute(attr.name,attr.value)
   fresh.replaceWith(screen)
 }else screen=fresh
 const canvas=screen
 canvas.style.visibility='hidden'
 const frame=$('.view-frame'),poster=$('.poster'),notice=$('.loading'),expand=$('.expand')
 const poses=[...visit.querySelectorAll('[data-pose]')]
 const controls=visit.querySelectorAll('.controls button,.controls input,.orbit button')
 const move=$('#move'),pad=$('#pad'),tape=$('#tape'),light=$('#light')
 let api,failed=false
 const lifetime=new AbortController()
 signal.addEventListener('abort',()=>lifetime.abort(),{once:true})
 function fullscreen(){
   const active=document.fullscreenElement===frame||frame.classList.contains('fit')
   expand.title=active?'Exit full screen':'Full screen'
   expand.setAttribute('aria-label',expand.title)
   expand.classList.toggle('opened',active)
 }
 expand.onclick=async()=>{
   if(document.fullscreenElement){await document.exitFullscreen();return}
   if(frame.requestFullscreen&&!frame.classList.contains('fit')){
     try{await frame.requestFullscreen();return}catch{}
   }
   frame.classList.toggle('fit');fullscreen()
 }
 document.addEventListener('fullscreenchange',fullscreen,{signal})
 frame.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||$('dialog[open]')||e.defaultPrevented)return
   if(!pad.hidden){move.click();move.focus()}
   else if(frame.classList.contains('fit')){frame.classList.remove('fit');fullscreen()}
   else return
   e.preventDefault()
 },{signal})
 const pose=name=>{
   if(failed){
     poster.src=plate(s.id,({home:'small',front:'front',aerial:'plan'})[name])
     poster.alt=({home:'Oblique view',front:'Front elevation',aerial:'Roof plan'})[name]+' of '+s.title
   }else api?.view(name)
 }
 for(const b of poses)b.onclick=()=>pose(b.dataset.pose)
 function unavailable(){
   if(signal.aborted||failed)return
   failed=true
   lifetime.abort()
   frame.classList.add('still')
   pad.hidden=canvas.hidden=$('#measureText').hidden=true
   screen=null
   poster.src=plate(s.id)
   poster.hidden=false
   for(const b of poses)b.disabled=false
   notice.hidden=false
   notice.textContent='3D unavailable. Use the three still views below.'
 }
 for(const c of controls)c.disabled=true
 canvas.addEventListener('webglcontextlost',unavailable,{signal})
 try{
   const {createViewer}=await import('./viewer.js')
   if(signal.aborted)return
   api=await createViewer(canvas,s,{time:hour,show:false,detail},lifetime.signal)
   if(!api||signal.aborted||failed)return
   for(const c of controls)c.disabled=false
   for(const b of visit.querySelectorAll('[data-turn]'))b.onclick=()=>api.nudge(b.dataset.turn)
   move.onclick=()=>{
     pad.hidden=!pad.hidden
     move.setAttribute('aria-expanded',String(!pad.hidden))
     if(!pad.hidden&&tape.getAttribute('aria-pressed')==='true')tape.click()
   }
   tape.onclick=()=>{
     const on=tape.getAttribute('aria-pressed')!=='true'
     if(on&&!pad.hidden)move.click()
     tape.setAttribute('aria-pressed',String(on))
     api.measure(on)
     if(on)canvas.focus({preventScroll:true})
   }
   $('#person').onchange=e=>{
     $('[data-pose=visitor]').hidden=!e.target.checked
     api.human(e.target.checked)
   }
   light.oninput=()=>{
     hour=+light.value
     $('.light output').value=clock(hour)
     light.setAttribute('aria-valuetext',clock(hour))
     api.light(hour)
   }
   canvas.style.visibility=''
   notice.hidden=true
 }catch(error){
   if(!signal.aborted){console.warn(error);unavailable()}
 }
}

let current,controller
function route(){
 const key=location.hash.slice(1)
 const s=sites.find(row=>row.id===key)
 const page=s?'visit':key==='compare'?'compare':'map'
 const active=s?.id||page
 if(current!==active){
   controller?.abort()
   controller=new AbortController()
   const previous=current
   current=active
   atlas.hidden=page!=='map'
   visit.hidden=page!=='visit'
   compare.hidden=page!=='compare'
   visit.replaceChildren()
   for(const a of document.querySelectorAll('#mast nav a')){
     if(a.hash==='#'+page)a.setAttribute('aria-current','page')
     else a.removeAttribute('aria-current')
   }
   if(s){feature(s);show(s,controller.signal)}
   if(page==='compare')startCompare(controller.signal,sites.find(s=>s.id===previous)?.id)
   document.title=(s?s.title+' · ':page==='compare'?'Compare sizes · ':'')+'Unbuilt · An atlas of unrealised architecture'
   if(previous){
     const focus=s?$('#visit h2'):page==='map'?$('#mapLink'):$('#compareLink')
     focus.focus({preventScroll:true})
   }
   scrollTo(0,0)
 }
 if(key==='methodology'&&!$('#methodology').open)open($('#methodology'))
}
// Begin preparing the renderer when the reader pauses on a design.
let anticipation,preload
function anticipate(e){
 clearTimeout(anticipation);clearTimeout(preload)
 const a=e.target.closest('a[href^="#"]')
 if(!a||!sites.some(s=>a.hash==='#'+s.id))return
 if(globalThis.unbuiltFiles&&!document.hidden&&matchMedia('(hover:hover) and (min-width:960px)').matches){
   const id=a.hash.slice(1)
   preload=setTimeout(()=>{
     if(a.isConnected&&current!==id&&(a.matches(':hover')||document.activeElement===a))
       import('./mesh.js').then(m=>m.anticipateModel(id)).catch(()=>{})
   },155)
 }
 anticipation=setTimeout(()=>import('./viewer.js').then(v=>v.prime()).catch(()=>{}),78)
}
document.addEventListener('pointerover',anticipate)
document.addEventListener('focusin',anticipate)
window.addEventListener('hashchange',route)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog[open]')&&!e.defaultPrevented&&current!=='map'&&!document.fullscreenElement&&!$('.view-frame.fit'))location.hash='map'
})
route()

// Leave metered connections, small screens and background tabs alone.
if(current==='map'&&matchMedia('(min-width: 960px)').matches&&!navigator.connection?.saveData){
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,180))
 requestAnimationFrame(()=>idle(async()=>{
   if(current!=='map'||document.hidden||screen)return
   const viewer=await import('./viewer.js').catch(()=>null)
   if(!viewer||current!=='map'||screen)return
   screen=document.createElement('canvas')
   viewer.prepare(screen).catch(()=>{})
 }))
}
