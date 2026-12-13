// Compile the old sources in an isolated scratch directory. Add just a
// camera setter to match both eye and target. Never edit the saved edition.
import {build} from 'vite'
import {cpSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs'
import {resolve,join} from 'node:path'

export async function previousEdition(source){
 const from=resolve(source)
 if(JSON.parse(readFileSync(join(from,'package.json'))).version!=='2.0.0')throw Error('Expected the second edition')
 mkdirSync('qa',{recursive:true})
 const root=mkdtempSync(resolve('qa/previous-'))
 for(const name of ['index.html','src'])cpSync(join(from,name),join(root,name),{recursive:true})
 const viewer=join(root,'src/viewer.js')
 const body=readFileSync(viewer,'utf8')
 const mark='canvas.dataset.triangles=renderer.info.render.triangles'
 if(!body.includes(mark))throw Error('Cannot insert the camera setter')
 writeFileSync(viewer,body.replace(mark,mark+`
   canvas.addEventListener('pose',({detail:{eye,target}})=>{
     preset='study'
     rig.position.fromArray(eye);orbit.target.fromArray(target)
     orbit.update();constrain();nav.reset()
   },{signal})`))
 await build({root,configFile:false,base:'./',publicDir:join(from,'public'),logLevel:'error'})
 return join(root,'dist')
}
