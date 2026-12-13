import {Vector3} from 'three'

// Fit the actual vertices between the four sides of a perspective frustum.
// A box wastes most of the frame around a tapered tower. For a projected
// coordinate x, depth z and slope k, the two edge constraints are
// x + kz <= centreX + kD and -x + kz <= -centreX + kD.
// Adding gives the minimum camera distance D. Subtraction centres the view.
export function fitModel(model,azimuth,elevation,fov,aspect){
 const d=new Vector3().setFromSphericalCoords(1,Math.PI/2-elevation,azimuth)
 const right=new Vector3(Math.cos(azimuth),0,-Math.sin(azimuth))
 const up=new Vector3().crossVectors(d,right)
 const ky=Math.tan(fov*Math.PI/360)*.845,kx=ky*aspect
 // Use the ray index to discard entire groups whose support cannot
 // extend the projected silhouette. The survivors are still measured
 // at original vertices. All six limits match an exhaustive scan.
 const axes=[right.clone().addScaledVector(d,kx),right.clone().negate().addScaledVector(d,kx),
   up.clone().addScaledVector(d,ky),up.clone().negate().addScaledVector(d,ky),d,d.clone().negate()]
 const best=axes.map(()=>-Infinity)
 for(const mesh of model.children){
   const {attributes,index}=mesh.geometry,vertices=attributes.position.array
   const levels=mesh.userData.boundLevels,idx=index?.array
   function sample(i){
     const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
     for(let a=0;a<6;a++){
       const v=axes[a]
       best[a]=Math.max(best[a],x*v.x+y*v.y+z*v.z)
     }
   }
   function walk(l,i){
     const bounds=levels[l],b=i*6
     let a=0
     for(;a<6;a++){
       const v=axes[a]
       const bound=v.x*bounds[b+(v.x>=0?3:0)]+v.y*bounds[b+(v.y>=0?4:1)]+v.z*bounds[b+(v.z>=0?5:2)]
       if(bound>best[a])break
     }
     if(a===6)return
     if(l){
       const end=Math.min((i+1)*8,levels[l-1].length/6)
       for(let k=i*8;k<end;k++)walk(l-1,k)
     }else{
       const end=Math.min((i+1)*72,idx.length)
       for(let k=i*72;k<end;k++)sample(idx[k]*3)
     }
   }
   if(levels?.length&&idx)walk(levels.length-1,0)
   else for(let i=0;i<vertices.length;i+=3)sample(i)
 }
 const [rightEdge,left,top,bottom,far,negNear]=best,near=-negNear
 const distance=Math.max((rightEdge+left)/(2*kx),(top+bottom)/(2*ky))
 const centre=right.multiplyScalar((rightEdge-left)/2).addScaledVector(up,(top-bottom)/2)
 return {eye:centre.clone().addScaledVector(d,distance),target:centre.addScaledVector(d,(far+near)/2)}
}
