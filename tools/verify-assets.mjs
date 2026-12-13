// Run after the static and portable builds. Check every embedded payload
// so a new screen capture cannot conceal a stale miniature or web mesh.
import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=resolve(process.argv[2]??'.')
const read=f=>readFileSync(resolve(dir,f))
const html=read('Unbuilt.html')
const marker='<script>window.unbuiltFiles='
const start=html.indexOf(marker)+marker.length
const end=html.indexOf('</script>',start)
assert.ok(start>=marker.length&&end>start,'portable asset table')
const table=JSON.parse(html.subarray(start,end))
for(const folder of ['models','plates',...(Object.keys(table).some(f=>f.startsWith('scale/'))?['scale']:[])]){
  for(const file of readdirSync(resolve(dir,'public',folder))){
    if(!/\.(bin|webp|json)$/.test(file))continue
    const key=folder+'/'+file
    assert.ok(Object.hasOwn(table,key),'Missing from portable viewer '+key)
  }
}
for(const [key,[,data]] of Object.entries(table)){
  assert.ok(/^[a-z0-9_.\/-]+$/i.test(key)&&!key.includes('..')&&!key.startsWith('/'))
  const current=read('public/'+key)
  assert.ok(current.equals(read('dist/'+key)),'Stale web asset '+key)
  assert.ok(current.equals(Buffer.from(data,'base64')),'Stale portable asset '+key)
}
console.log(Object.keys(table).length,'assets match in public, dist and the portable viewer')
