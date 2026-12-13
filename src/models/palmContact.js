// Resting fingers touch the folded coat. Project the completed garment
// once, then fit each of the five rays of the hand at the distal pad.
// No aspect of the fitting depends on the viewer or camera.
const {min,max,abs,floor,ceil}=Math
const ramp=v=>v<=0?0:v>=1?1:v*v*(3-2*v)

function surfaceDepth(fabric){
 const scale=32,x0=-4,y0=57,W=20*scale,H=22*scale
 const depth=new Float32Array(W*H)
 const verts=fabric.attributes.position.array,tris=fabric.index.array
 for(let j=0;j<tris.length;j+=3){
   const a=tris[j]*3,b=tris[j+1]*3,c=tris[j+2]*3
   if(verts[a+2]<3)continue
   const x=(verts[a]-x0)*scale,y=(verts[a+1]-y0)*scale
   if(x< -4||x>W+4||y< -4||y>H+4)continue
   const px=(verts[b]-verts[a])*scale,py=(verts[b+1]-verts[a+1])*scale
   const qx=(verts[c]-verts[a])*scale,qy=(verts[c+1]-verts[a+1])*scale
   const det=px*qy-py*qx
   if(det<=1e-9)continue
   const left=max(0,ceil(x+min(0,px,qx))),right=min(W-1,floor(x+max(0,px,qx)))
   const bottom=max(0,ceil(y+min(0,py,qy))),top=min(H-1,floor(y+max(0,py,qy)))
   for(let u=left;u<=right;u++)for(let v=bottom;v<=top;v++){
     const s=((u-x)*qy-(v-y)*qx)/det,t=((v-y)*px-(u-x)*py)/det
     if(s<0||t<0||s+t>1)continue
     const k=u+W*v
     depth[k]=max(depth[k],(1-s-t)*verts[a+2]+s*verts[b+2]+t*verts[c+2])
   }
 }
 return p=>{
   const x=(p.x-x0)*scale,y=(p.y-y0)*scale
   if(x<0||x>=W-1||y<0||y>=H-1)return -20
   const i=floor(x),j=floor(y),a=x-i,b=y-j,q=i+j*W
   return (1-b)*((1-a)*depth[q]+a*depth[q+1])+b*((1-a)*depth[q+W]+a*depth[q+W+1])
 }
}

export function fitPalm(source,posed,layer,cloth){
 const surface=surfaceDepth(cloth)
 layer.updateMatrix()
 const reverse=layer.matrix.clone().invert()
 const offsets=[-4,-4,-4,-4,-4]
 const samples=[]
 for(let i=0;i<posed.length;i++){
   const p=posed[i].applyMatrix4(layer.matrix)
   const v=source[i],t=-v.y
   const z=v.z,f=ramp((t-77)/99)
   const axes=[-37-25*ramp((t-79)/68),-18-25*f,3-10*f,25+9*f,69]
   let finger=0
   for(let k=1;k<5;k++)if(abs(z-axes[k])<abs(z-axes[finger]))finger=k
   const g=surface(p)
   const bend=finger===4?ramp((t-63)/35)*ramp((z-46)/21):
       ramp((t-99)/[31,51,55,51][finger])
   const palm=ramp((t-9)/67)
   // Let the metacarpus fall naturally against the cloth and allow for
   // compression. The tips share the motion of the adjoining finger bones.
   const slide=.535*palm
   const delta=g-p.z+slide-.026
   samples.push({slide,delta,bend,finger})
   if(bend>.74)offsets[finger]=max(offsets[finger],delta/bend)
 }
 for(let i=0;i<posed.length;i++){
   const p=posed[i],{slide,delta,bend,finger}=samples[i]
   const follow=max(-2.49,min(2.83,offsets[finger]))*bend
   p.z+=max(follow,delta)-slide
   p.applyMatrix4(reverse)
 }
}
