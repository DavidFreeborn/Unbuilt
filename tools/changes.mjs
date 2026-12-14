import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {sites} from '../src/sites.js'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
const views=JSON.parse(readFileSync('tools/detail-views.json'))
const out='verification'
mkdirSync(out+'/details',{recursive:true})
copyFileSync('tools/detail-views.json',out+'/details/cameras.json')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const descriptions={
 newton:'Each cypress has a tapering framework of branches. Look for the small cones and the paired scales on the outermost twigs.',
 tatlin:'Follow the reflected trusses across the panes as the sun sets. The last two pictures show a chamfered splice plate and the seat of a pin. The joint design is inferred.',
 soviets:'One continuous surface shapes the coat, shirt and tie. The pointing hand and lowered left arm follow the 1939 sections. The sculptors’ discussion mentions the cap. The hand closes over the folded crown. The cut of the cap and the grip are inferred. Both editions shown here include the corrected figure and tower. Look down at the masonry terraces beneath the statue. The crest has raised lettering on eleven ribbons. Six Latin-script inscriptions use modern approximations. The face and the tailoring interpret Merkurov’s design.',
 volkshalle:'Seventeen pairs of columns form the portico. Look beneath the collars of the capitals for two layers of folded palm leaves. Feather edges overlap across the wings, breast and head of the bronze eagle.',
 liverpool:'The two close views of the same brick corner show the transition between individual mortar joints and a distant wall.',
 crescent:'Elliptical collars frame the four arch crossings in the glass. The bearer has a folded headdress, a clasp, an embroidered coat and a chased lamp. The costume and pose are conjectural. Smaller reliefs appear on the wings of the building.',
 governor:'The stone returns now enclose the coloured panel. Side windows have recessed frames.',
 air:'Recessed vents and a raised rim replace the overlapping roof faces.',
 attraction:'The railings turn back to the wall between windows. Each recessed pane sits flat behind a stepped bronze frame. The spacing and construction of the glazing bars are interpretations.',
 hassan:'Stairs reach a terrace serving the side doors. The gold and enamel pattern is part of the bowl wall. Eight fluted nozzles sit above it. The jets narrow as they fall and break at the surface of the pool. This fountain is conjectural.',
 bhoj:'The masks are cut as continuous reliefs. The back of each carving follows the curved column or flat stone behind it. Regional examples informed these interpretations.',
 globe:'A level lookout closes the spiral. Its railing and position are inferred. The globe uses a separate Natural Earth map, with the lakes and major rivers drawn from the same geographic data.',
 capitol:'Folded copper caps sit above moulded marble and sandstone courses. The pendant fittings and the little folded leaves in the lozenges are interpretations.',
 fuji:'Compare the rounded stair edges, copper seams and bevelled paving. The last two positions show the stair from across the court.',
 caracas:'The curved daylight baffles have individual supports and clearance between them.',
 illinois:'Continuous balcony rails and joined floor slabs surround the entrance.',
 ouaga:'The stair opening is clear of hanging posts. The model uses an inclined edge beam and piers continuous to grade. The form of the bearings is conjectural.',
 accra:'Bronze shoes and fixings connect the timber fins to the entrance. Each roof layer follows a continuous profile.',
 benard:'The bronze eagle grasps a snake above a prickly pear. A photograph of Georges Gardet’s studio model informed the pose. The lions are conjectural.',
 melnikov:'Recessed joints close the metal cladding beside the ramp. The date follows the drawing. The model gives each numeral an enamel face and a raised rim that follows the drum.',
 peak:'Stairs connect the club terrace to the pool. A bridge leads to the lounge doors and a curved drive links two garage entrances. These connections interpret the plans. The ladder extends below the surface into sockets in the pool wall. Refraction shifts the submerged tiles and lane markings.',
 skymile:'The curtain wall and recessed windows now reflect the structure in front of them at every hour. The seals and brackets are modelled separately.',
}
let count=0,html=''
for(const s of sites){
 const pairs=[]
 for(const [name] of views[s.id]){
   const basename=s.id+'-'+name+'.webp'
   const before=readFileSync('qa/before/'+basename),after=readFileSync('qa/details/'+basename)
   const [a,b]=await Promise.all([sharp(before).metadata(),sharp(after).metadata()])
   assert.ok(a.width===b.width&&a.height===b.height,basename)
   if(before.equals(after))console.log("Unchanged capture",basename)
   const pair=['before','details'].map((folder,j)=>{
     const path='details/'+(j?'after-':'before-')+basename
     copyFileSync('qa/'+folder+'/'+basename,out+'/'+path)
     const label=j?'Sixth edition':'Fifth edition'
     return '<a href="'+path+'"><img width="'+a.width+'" height="'+a.height+'" loading="lazy" src="'+path+'" alt="'+escape(s.title)+' · '+name+' · '+label+'"><span>'+label+'</span></a>'
   })
   count++
   pairs.push('<h3 id="'+s.id+'-'+name+'">'+(name==='Floral'?'Entrance carving':name)+(s.id==='tatlin'&&['Mirror','Noon','Twilight','Evening','Turn','Night','Dusk'].includes(name)?' · '+({Mirror:'09:00',Noon:'12:00',Twilight:'17:45',Evening:'19:00',Turn:'19:00',Night:'19:00',Dusk:'18:00'})[name]:'' )+' <a class="open" href="../Unbuilt.html?detail='+s.id+'-'+name+'#'+s.id+'" aria-label="Open '+escape(s.title)+' · '+name+' in 3D">Open in 3D</a></h3><div class="pair">'+pair.join('')+'</div>')
 }
 html+='<section id="'+s.id+'"><h2>'+escape(s.title)+'</h2><p>'+escape(descriptions[s.id])+'</p>'+pairs.join('')+'<nav><a href="../Unbuilt.html#'+s.id+'">Open in 3D</a> · <a href="index.html#'+s.id+'">Views and sources</a> · <a href="#top">Index</a></nav></section>'
}
writeFileSync(out+'/changes.html',`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Unbuilt · Matched views</title>
<style>
@font-face{font-family:Garamond;src:url(../public/fonts/eb-garamond-v33-normal-latin.woff2)}
*{box-sizing:border-box}body{font:21px/1.4 Garamond,Georgia,serif;color:#123249;background:#f8f6ee;margin:auto;width:min(94vw,1540px);padding-bottom:4rem}
header,section{border-bottom:1px solid #909b9d;padding:26px 0}h1,h2,h3{margin:0;font-weight:500;line-height:1.1}
h1{font-size:2.45em}h2{font-size:1.72em}h3{font-size:1.21em;margin:1em 0 .36em}p{margin:.39em 0 .7em;max-width:85ch}
a{color:#893621;text-underline-offset:3px}.open{font:15px system-ui,sans-serif;margin-left:.55em;white-space:nowrap}.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pair a{position:relative}
img{display:block;width:100%;height:auto;background:#e3e7e7}.pair span{position:absolute;left:0;bottom:0;padding:4px 10px;background:#f8f6ee}
nav,span,select{font:15px/1.45 system-ui,sans-serif}select{background:white;border:1px solid #9aacb1;max-width:100%;color:inherit;padding:7px}nav{margin-top:14px}
@media(max-width:780px){.pair{grid-template-columns:1fr}body{font-size:18px}}
</style></head><body><header id="top"><h1>Unbuilt · Matched views</h1>
<p>These ${count} pairs show all 22 designs. Both editions use the same camera position, direction, field of view and solar time. Select an image for the full image. Open in 3D takes you to the same detail and time in the sixth edition.</p>
<select aria-label="Go to design" onchange="if(this.value)location.hash=this.value"><option value="">Go to a design</option>${sites.map(s=>'<option value="'+s.id+'">'+escape(s.title)+'</option>').join('')}</select>
<nav><a href="#soviets-Cap">Cap</a> · <a href="#peak-Landing">Pool stair</a> · <a href="#soviets-Terraces">Terraces</a> · <a href="#soviets-Face">Portrait</a> · <a href="#benard-Nopal">Eagle</a> · <a href="#bhoj-Recess">Carving</a> · <a href="#attraction-Casements">Windows</a> · <a href="#crescent-Bearer">Lamp</a> · <a href="#hassan-Band">Fountain</a> · <a href="#tatlin-Evening">Night glass</a> · <a href="tatlin.webp">Three angles in six lights</a> · <a href="index.html">All elevations and sources</a> · <a href="details/cameras.json">Camera coordinates</a> · <a href="../Unbuilt.html">Open Unbuilt</a></nav></header>${html}</body></html>`)
console.log(count,'pairs')
