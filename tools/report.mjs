// Assemble the visual inspection log directly from browser captures and
// decoded mesh headers. No downloads. Rebuild with npm run inspect and
// npm run visitors first, after the browser checks have passed.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {sites} from '../src/sites.js'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import './changes.mjs'
import './results.mjs'
const out='verification'
mkdirSync(out+'/views',{recursive:true})
const print=x=>x.toLocaleString('en-GB')
const metre=x=>x.toLocaleString('en-GB',{maximumFractionDigits:2})
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const audit=JSON.parse(readFileSync('qa/audit.json'))
assert.deepEqual(audit,{errors:[],audit:[]})
function mesh(name,folder='models'){
 const raw=gunzipSync(readFileSync('public/'+folder+'/'+name+'.bin'))
 const {size,min,parts}=JSON.parse(raw.subarray(0,raw.indexOf(10)))
 return {height:min[1]+size[1],width:size[0],depth:size[2],triangles:parts.reduce((n,p)=>n+p.triangles,0),materials:[...new Set(parts.map(p=>p.kind))]}
}
copyFileSync('qa/map-1440.png','preview.png')
copyFileSync('qa/captions/3d-844.png',out+'/compare-landscape.png')
for(const name of ['designs','eye','evening','visitors','time','notes','compare','compare-390','compare-768','map-390','phone','still','fallback-comparison','zoom-native-map','zoom-native-compare','zoom-native-tatlin']){
 copyFileSync('qa/'+name+'.png',out+'/'+name+'.png')
}
for(const name of ['tests.txt','stability.json','audit.json','interaction.json','wheel.json'])copyFileSync('qa/'+name,out+'/'+name)
const records=[]
let sections=''
for(const s of sites){
 const main=mesh(s.id),scale=mesh(s.id,'scale'),visitor=mesh('person-'+s.id)
 assert.ok(Math.abs(main.height-s.height)<.02)
 assert.ok(Math.abs(visitor.height-1.7)<1e-5)
 const views=[]
 for(const [label,n] of [['09:00',s.id],['Eye level',s.id+'-eye'],['17:15',s.id+'-evening'],['Visitor','visitors/'+s.id]]){
    const path='views/'+n.replace('visitors/','person-')+'.webp'
    await sharp('qa/'+n+'.png').webp({quality:94}).toFile(out+'/'+path)
    views.push('<a href="'+path+'"><img alt="'+escape(s.title)+' · '+label+'" src="'+path+'" loading="lazy"><span>'+label+'</span></a>')
 }
 records.push({id:s.id,title:s.title,place:s.place,year:s.year,estimated:s.estimated,main,scale,visitor})
 sections+='<section id="'+s.id+'"><h2>'+escape(s.title)+'</h2><p>'+escape(s.architect)+' · '+escape(s.place)+' · '+escape(s.year)+'</p><div class="views">'+views.join('')+'</div>'+
 '<dl><div><dt>Height</dt><dd>'+metre(main.height)+' m</dd></div><div><dt>Width × depth</dt><dd>'+metre(main.width)+' × '+metre(main.depth)+' m</dd></div><div><dt>Triangles</dt><dd>'+print(main.triangles)+'</dd></div><div><dt>In comparison</dt><dd>'+print(scale.triangles)+'</dd></div></dl>'+
 '<p><a href="changes.html#'+s.id+'">Compare the two editions in detail</a></p><p>'+escape(s.model)+'</p><details><summary>References</summary><ul>'+s.sources.map(([t,u])=>'<li><a href="'+escape(u)+'">'+escape(t)+'</a></li>').join('')+'</ul></details></section>'
}
writeFileSync(out+'/measurements.json',JSON.stringify(records,null,2))
writeFileSync(out+'/index.html',`<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Unbuilt · Visual audit</title>
<style>
@font-face{font-family:Garamond;src:url(../public/fonts/eb-garamond-v33-normal-latin.woff2)}
*{box-sizing:border-box}body{font:20px/1.38 Garamond,Georgia,serif;color:#123249;background:#f8f6ee;width:min(94vw,1160px);margin:auto;padding-bottom:4rem}
header,section{border-bottom:1px solid #909b9d;padding:26px 0}
h1,h2{font-weight:500;line-height:1.04;margin:0 0 7px;letter-spacing:-.02em}h1{font-size:2.5em}h2{font-size:1.75em}
p{margin:6px 0 12px;max-width:84ch}a{color:#893621;text-underline-offset:3px}
.views,dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
dl{grid-template-columns:repeat(4,1fr);margin:14px 0}
dd{margin:0;font-variant-numeric:tabular-nums;font-size:23px}dt,summary,select,.views span{font:14px/1.45 system-ui,sans-serif}
summary,select{cursor:pointer}select{background:#fff;border:1px solid #9aacb1;padding:7px;color:inherit;max-width:100%}
.views a{position:relative}img{display:block;width:100%;height:auto;aspect-ratio:1.89;object-fit:contain;background:#e3e7e7}
.views span{position:absolute;left:0;bottom:0;padding:2px 9px;background:#f8f6ee}
@media(max-width:760px){.views{grid-template-columns:1fr}dl{grid-template-columns:1fr 1fr}body{font-size:18px}}
</style><header><h1>Unbuilt · Visual audit</h1><nav><a href="changes.html">Matched close-ups</a> · <a href="tatlin.webp">Reflections through the day</a> · <a href="day-cycle.json">Lighting checks</a> · <a href="stability.json">Motion checks</a> · <a href="performance.json">Performance results</a> · <a href="../Unbuilt.html">Open Unbuilt</a></nav><p>Each study shows the opening view, the approach, the late afternoon light and a visitor at 1.70 m. Select an image for the larger browser capture.</p>
<p>Dimensions describe the meshes. The decimal places allow comparison with the model files. Historical dimensions are often uncertain. Width and depth use the outermost points along the model axes, including stairs and projections.</p>
<select aria-label="Go to design" onchange="if(this.value)location.hash=this.value"><option value="">Go to a design</option>${sites.map(s=>'<option value="'+s.id+'">'+escape(s.title)+'</option>').join('')}</select></header>${sections}</html>`)
console.log(records.length,'records and',records.length*4,'rendered views')
