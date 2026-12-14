// The portable edition stores the same files in the document. Decode only
// the files used, and share a single URL for each illustration or mesh.
const cache=new Map()
export function asset(file){
  if(!globalThis.unbuiltFiles){
    const url='./'+file
    if(typeof window==='undefined')return url
    if(/[/](?:hassan|globe|attraction|volkshalle|crescent)[.-]/.test(file))return url+'?v=review-1'
    if(/[/]soviets[.-]/.test(file))return url+'?v=grip-2'
    if(/[/](?:newton|capitol|benard|peak|melnikov|ouaga|governor|air)[.-]/.test(file))return url+'?v=access-1'
    return url
  }
  if(!cache.has(file)){
    const [mime,data]=globalThis.unbuiltFiles[file]
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    cache.set(file,URL.createObjectURL(new Blob([bytes],{type:mime})))
  }
  return cache.get(file)
}
export const plate=(id,view='small')=>asset('plates/'+id+'-'+view+'.webp')

// Mesh data goes directly to the decoder. Avoid constructing a second
// copy as a Blob and fetching it back through the browser URL loader.
export async function meshBytes(file,signal){
 if(globalThis.unbuiltFiles&&Uint8Array.fromBase64){
   signal?.throwIfAborted()
   return Uint8Array.fromBase64(globalThis.unbuiltFiles[file][1]).buffer
 }
 const response=await fetch(asset(file),{signal})
 if(!response.ok)throw Error('Could not load '+file)
 return response.arrayBuffer()
}
