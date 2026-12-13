import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'

const linear=Uint16Array.from({length:256},(_,i)=>Math.round(65535*(i/255)**2.2))

// Independent of Three.js. Return typed arrays in the layout WebGL consumes.
// Chart models can carry precomputed colours instead of texture coordinates.
export async function unpack(buffer,geometryOnly=false){
 const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
 const raw=new Uint8Array(await new Response(stream).arrayBuffer())
 const end=raw.indexOf(10)
 const {parts,min,size,stride=16,trace}=JSON.parse(new TextDecoder().decode(raw.subarray(0,end)))
 let offset=end+1
 await codec.ready
 const decoded=parts.map(({kind,step,opts,count,triangles,bytes:[a,b]})=>{
   const start=offset;offset+=a+b
   const data=new Uint8Array(count*stride)
   const index=count<65535?new Uint16Array(triangles*3):new Uint32Array(triangles*3)
   codec.decodeVertexBuffer(data,count,stride,raw.subarray(start,start+a))
   codec.decodeIndexBuffer(new Uint8Array(index.buffer),index.length,index.BYTES_PER_ELEMENT,raw.subarray(start+a,start+a+b))
   const pos=new Float32Array(count*3),uv=stride===16?new Float32Array(count*2):null
   const normal=new Int8Array(count*3),rgb=new Uint16Array(count*3)
   const u16=new Uint16Array(data.buffer),i16=new Int16Array(data.buffer),i8=new Int8Array(data.buffer)
   const [x,y,z]=min,[w,h,t]=size
   for(let i=0;i<count;i++){
     const u=i*stride/2,last=i*stride+stride
     const j=i*3
     pos[j]=x+u16[u]*w/65535
     pos[j+1]=y+u16[u+1]*h/65535
     pos[j+2]=z+u16[u+2]*t/65535
     normal[j]=i8[last-6];normal[j+1]=i8[last-5];normal[j+2]=i8[last-4]
     rgb[j]=linear[data[last-3]];rgb[j+1]=linear[data[last-2]];rgb[j+2]=linear[data[last-1]]
     if(uv){
       uv[2*i]=i16[u+3]/step
       uv[2*i+1]=i16[u+4]/step
     }
   }
   return {kind,opts,pos,normal,uv,rgb,index,tree:bounds(pos,index)}
 })
 if(trace&&!geometryOnly)decoded[0].tracing=reflectionData(decoded,trace)
 return decoded
}

// Meshopt stores connected faces together. Bound each 24-triangle run
// and then each group of eight runs. No additional index permutation.
function bounds(p,idx){
 const tree=[]
 for(let n=Math.ceil(idx.length/72);n>0;n=Math.ceil(n/8)){
   const boxes=new Float32Array(n*6)
   const level=tree.at(-1)
   for(let i=0;i<n;i++){
     let x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x
     if(!level){
       const end=Math.min(idx.length,(i+1)*72)
       for(let j=i*72;j<end;j++){
         const k=3*idx[j]
         x=Math.min(x,p[k]);y=Math.min(y,p[k+1]);z=Math.min(z,p[k+2])
         X=Math.max(X,p[k]);Y=Math.max(Y,p[k+1]);Z=Math.max(Z,p[k+2])
       }
     }else{
       const end=Math.min(level.length,(i+1)*48)
       for(let j=i*48;j<end;j+=6){
         x=Math.min(x,level[j]);y=Math.min(y,level[j+1]);z=Math.min(z,level[j+2])
         X=Math.max(X,level[j+3]);Y=Math.max(Y,level[j+4]);Z=Math.max(Z,level[j+5])
       }
     }
     const k=i*6
     boxes[k]=x;boxes[k+1]=y;boxes[k+2]=z
     boxes[k+3]=X;boxes[k+4]=Y;boxes[k+5]=Z
   }
   tree.push(boxes)
   if(n===1)break
 }
 return tree
}

// Threaded BVH in RGBA32F texels. A miss jumps to the next sibling or
// ancestor's sibling, a hit descends. No stack or recursion on the GPU.
function reflectionData(parts,{n,nodes,order}){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(order):Uint8Array.from(atob(order),v=>v.charCodeAt(0))
 const data=new Float32Array(Math.ceil((nodes*2+3*n)/1024)*4096)
 let offset=0,cursor=0,key=0
 function visit(){
   const base=cursor,count=bytes[offset++]
   cursor+=8
   if(count===0){
     const a=visit(),b=visit()
     for(let j=0;j<3;j++){
       data[base+j]=Math.min(data[a+j],data[b+j])
       data[base+4+j]=Math.max(data[a+4+j],data[b+4+j])
     }
   }else{
     data[base]=data[base+1]=data[base+2]=Infinity
     data[base+4]=data[base+5]=data[base+6]=-Infinity
     for(let i=0;i<count;i++){
       let v=0,shift=0,b
       do{b=bytes[offset++];v|=(b&127)<<shift;shift+=7}while(b&128)
       key+=(v>>>1)^-(v&1)
       const {index,pos,rgb}=parts[key>>>21],f=(key&2097151)*3
       const a=3*index[f],p=3*index[f+1],q=3*index[f+2]
       for(let j=0;j<3;j++){
         const x=pos[a+j],y=pos[p+j],z=pos[q+j]
         data[cursor+j]=x;data[cursor+4+j]=y-x;data[cursor+8+j]=z-x
         data[cursor+3+j*4]=(rgb[a+j]+rgb[p+j]+rgb[q+j])/196605
         data[base+j]=Math.min(data[base+j],x-.001,y-.001,z-.001)
         data[base+j+4]=Math.max(data[base+j+4],x+.001,y+.001,z+.001)
       }
       cursor+=12
     }
   }
   data[base+3]=cursor/4;data[base+7]=count
   return base
 }
 visit()
 if(cursor!==(nodes*2+3*n)*4||offset!==bytes.length)throw Error('Invalid reflection index')
 return data
}
