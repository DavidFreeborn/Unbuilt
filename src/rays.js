import {Box3,Ray,Matrix4,Vector3,FrontSide,BackSide} from 'three'

// The models are rigid and all three tools only need the nearest hit.
// Intersect the exact rendered triangles after rejecting empty space.
// Keep distance limits valid in object space for transformed figures.
export function accelerate(mesh,{tree,pos,index}){
 const inv=new Matrix4(),ray=new Ray(),box=new Box3(),point=new Vector3()
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),best=new Vector3()
 mesh.userData.boundLevels=tree
 const root=tree.at(-1)
 if(!root)return
 const bounds=mesh.geometry.boundingBox=new Box3()
 bounds.min.fromArray(root);bounds.max.fromArray(root,3)
 let near,far,face,side
 function visit(level,node){
   const field=tree[level],start=node*6
   box.min.fromArray(field,start);box.max.fromArray(field,start+3)
   if(!box.containsPoint(ray.origin)&&(!ray.intersectBox(box,point)||ray.origin.distanceToSquared(point)>far))return
   if(level){
     const end=Math.min((node+1)*8,tree[level-1].length/6)
     for(let i=node*8;i<end;i++)visit(level-1,i)
     return
   }
   const end=Math.min((node+1)*72,index.length)
   for(let i=node*72;i<end;i+=3){
     a.fromArray(pos,index[i]*3);b.fromArray(pos,index[i+1]*3);c.fromArray(pos,index[i+2]*3)
     if(side===BackSide?!ray.intersectTriangle(c,b,a,true,point):!ray.intersectTriangle(a,b,c,side===FrontSide,point))continue
     const d=point.distanceToSquared(ray.origin)
     if(d<near||d>far)continue
     far=d;face=i/3;best.copy(point)
   }
 }
 mesh.raycast=function(caster,result){
   inv.copy(this.matrixWorld).invert()
   ray.copy(caster.ray).applyMatrix4(inv)
   const scale=a.copy(caster.ray.origin).add(caster.ray.direction).applyMatrix4(inv).distanceTo(ray.origin)
   near=(caster.near*scale)**2;far=(caster.far*scale)**2
   side=this.material.side;face=-1
   visit(tree.length-1,0)
   if(face<0)return
   const point=best.clone().applyMatrix4(this.matrixWorld)
   result.push({point,faceIndex:face,distance:point.distanceTo(caster.ray.origin),object:this})
 }
}
