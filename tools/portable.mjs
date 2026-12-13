// Build one file that can be opened from disk with the network disconnected.
// Keep the website's normal lazy chunks separate in the regular dist build.
import {build} from 'vite'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {extname} from 'node:path'
import {sites} from '../src/sites.js'
const files={}
const types={'.bin':'application/octet-stream','.json':'application/json','.webp':'image/webp','.txt':'text/plain;charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'}
function encode(path){return [types[extname(path)],readFileSync('public/'+path).toString('base64')]}
function data(path){
 const [mime,base64]=encode(path)
 return 'data:'+mime+';base64,'+base64
}
for(const name of ['credits.txt','fonts/OFL.txt','software-licences.txt','chart.webp','chart-large.webp'])files[name]=encode(name)
for(const name of readdirSync('public/textures'))files['textures/'+name]=encode('textures/'+name)
for(const id of sites.flatMap(s=>[s.id,'person-'+s.id])){
 files['scale/'+id+'.bin']=encode('scale/'+id+'.bin')
 for(const path of ['models/'+id+'.bin','plates/'+id+'.json'])files[path]=encode(path)
 for(const view of id.startsWith('person-')?['front']:['front','plan','small']){
   const path='plates/'+id+'-'+view+'.webp'
   files[path]=encode(path)
 }
}
const result=await build({base:'./',logLevel:'error',build:{
   modulePreload:false,write:false,cssCodeSplit:false,
   rolldownOptions:{output:{codeSplitting:false}}
}})
const output=[result].flat().flatMap(r=>r.output)
const chunks=output.filter(c=>c.type==='chunk')
if(chunks.length!==1)throw Error('The portable edition requires a single script.')
const css=output.find(c=>c.fileName.endsWith('.css')).source.toString()
  .replace(/url\(["']?(?:\.\.\/|\.\/|\/)?(fonts\/[\w.-]+\.woff2)["']?\)/g,(_,p)=>'url('+data(p)+')')
const js=chunks[0].code.replace(/<\/script/ig,'<\\/script')
const html=output.find(c=>c.fileName==='index.html').source.toString()
 .replace(/<script type="module"[^>]+><\/script>/,'')
 .replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
 .replace('./mark.svg',data('mark.svg'))
 .replace('</body>',()=>'<script>window.unbuiltFiles='+JSON.stringify(files)+'</script>\n<script type="module">'+js+'</script>\n</body>')
if(html.includes('src="./assets/')||html.includes('href="./assets/')||html.includes('url(../fonts'))throw Error('External asset reference')
writeFileSync('Unbuilt.html',html)
console.log('Unbuilt.html',Buffer.byteLength(html),'bytes')
