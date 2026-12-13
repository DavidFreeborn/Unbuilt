// A chisel cuts one surface all the way into the surrounding stone. Work
// on a dense rectangular field, then adapt the triangulation to curvature.
// The field can be wrapped round a tapering shaft or returned round the
// sides of a solid tablet. Both the back and the edges share mesh indices.
import * as T from 'three'
import {MeshoptSimplifier as simplify} from 'meshoptimizer/simplifier'

await simplify.ready
const {PI,min,max,cos,sin,abs,floor,ceil}=Math
const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

export function bed(nx,ny){
  const stride=nx+1
  const field=new Float32Array(stride*(ny+1))
  const cuts=new Float32Array(field.length)
  function stamp(x,y,w,h,rise,spin=0,power=.72,cut=false){
    const c=cos(spin),s=sin(spin)
    const dx=Math.hypot(c*w,s*h),dy=Math.hypot(c*h,s*w)
    const il=max(0,floor((x-dx+1)*nx*.5)),ir=min(nx,ceil((x+dx+1)*nx*.5))
    const jb=max(0,floor((y-dy)*ny)),jt=min(ny,ceil((y+dy)*ny))
    const buf=cut?cuts:field
    for(let j=jb;j<=jt;j++)for(let i=il;i<=ir;i++){
      const a=2*i/nx-1-x,b=j/ny-y
      const u=(a*c+b*s)/w,v=(b*c-a*s)/h
      const k=1-u*u-v*v
      if(k<=0)continue
      const p=j*stride+i
      buf[p]=max(buf[p],rise*k**power)
    }
  }
  // Sweep a varying oval gouge over the stone. Each control point gives
  // x,y, radius and elevation. Optional narrower cuts pick out veins.
  function stroke(rows,yScale=1,cut=false){
    const curve=new T.CatmullRomCurve3(rows.map(([x,y,r])=>new T.Vector3(x,y/yScale,r)),false,'catmullrom',.47)
    const count=max(4,ceil(curve.getLength()*max(nx*.65,ny*yScale*1.3)))
    const p=new T.Vector3()
    for(let i=0;i<=count;i++){
      const t=i/count
      curve.getPoint(t,p)
      const f=t*(rows.length-1),j=min(floor(f),rows.length-2)
      const d=rows[j][3]+(rows[j+1][3]-rows[j][3])*(f-j)
      const r=max(.002,p.z)
      stamp(p.x,p.y*yScale,r,r*yScale,d,0,.68,cut)
    }
  }
  // Local ambient colour follows the recessed portions. An averaging
  // pass rounds the intersections of adjacent cuts without blurring the
  // silhouette. No applied details project through the reverse of the bed.
  function finish(name,budget,opts={}){
    const {arch=false,shaft=null,depth=.62,aspect=1.45,lip=.031}=opts
    const base=new Float32Array(field.length)
    const data=new Float32Array(field.length)
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i*2/nx-1,v=j/ny,k=j*stride+i
      const edge=shaft?min(1-abs(u),v*3,(1-v)*3):min(1-abs(u),v*aspect,(1-v)*aspect)
      const border=lip*(ramp(edge/.039)-ramp((edge-.058)/.045))
      base[k]=max(0,field[k]-cuts[k])*ramp((edge-.022)/.075)+border
    }
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const k=j*stride+i
      data[k]=!i||!j||i===nx||j===ny?base[k]:
        base[k]*.43+.1025*(base[k-1]+base[k+1]+base[k-stride]+base[k+stride])
          +.04*(base[k-stride-1]+base[k-stride+1]+base[k+stride-1]+base[k+stride+1])
    }

    const points=[],index=[],colors=[]
    const ring=shaft?nx+shaft.back:stride
    const heightAt=(u,v)=>{
      const a=abs(u)
      return v+(arch?-.246*ramp((a-.033)/.84)*ramp((v-.47)/.53)+.048*a*ramp(1-2*v):0)
    }
    const p=(x,y,z,tint)=>{points.push(x,y,z);colors.push(tint,tint,tint)}
    for(let j=0;j<=ny;j++){
      const v=j/ny
      for(let i=0;i<ring;i++){
        const u=i*2/nx-1,k=points.length/3,a=j*stride+i
        const face=i<=nx
        const rise=face?data[a]:0
        const tint=!face?.93:.865+.165*ramp(rise/.123)-.32*ramp(cuts[a]/.021)
        if(shaft){
          const t=i<=nx?shaft.angle*u:shaft.angle+(2*PI-2*shaft.angle)*(i-nx)/shaft.back
          const r=(shaft.profile?shaft.profile(v,t):shaft.lo+v*(shaft.hi-shaft.lo))+rise*shaft.relief
          p(r*sin(t),shaft.height*v,r*cos(t),tint)
        }else p(u,heightAt(u,v)*aspect,rise,tint)
        if(!j||(!i&&!shaft))continue
        const q=i?k-1:k+ring-1
        if((i+j)%2)index.push(q-ring,k-ring,k,q-ring,k,q)
        else index.push(q-ring,k-ring,q,k-ring,k,q)
      }
    }
    if(shaft){
      for(const row of [0,ny]){
        const c=points.length/3
        p(0,row?shaft.height:0,0,.75)
        for(let i=0;i<ring;i++){
          const a=row*ring+i,b=row*ring+(i+1)%ring
          if(row)index.push(c,a,b)
          else index.push(c,b,a)
        }
      }
    }else{
      const perimeter=[]
      for(let i=0;i<nx;i++)perimeter.push(i)
      for(let j=0;j<ny;j++)perimeter.push(j*stride+nx)
      for(let i=nx;i>0;i--)perimeter.push(ny*stride+i)
      for(let j=ny;j>0;j--)perimeter.push(j*stride)
      const centre=points.length/3
      p(0,aspect*.445,-depth,.81)
      const n=perimeter.length
      for(const [i,a] of perimeter.entries()){
        const j=(i+1)%n,b=perimeter[j],c=centre+1+i,d=centre+1+j
        p(points[a*3]*.964,points[a*3+1]*.97+aspect*.014,-depth,.83)
        index.push(b,a,c,b,c,d,d,c,centre)
      }
    }
    // Retain the smooth normal of the high-resolution field at each
    // retained vertex. Weighting the coarse triangles by area would wash
    // out the small details wherever they meet a broad plane.
    const xyz=new Float32Array(points),fine=new Float32Array(points.length)
    const du=new T.Vector3(),dv=new T.Vector3()
    const delta=(out,a,b)=>{
      const k=a*3,l=b*3
      out.set(xyz[k]-xyz[l],xyz[k+1]-xyz[l+1],xyz[k+2]-xyz[l+2])
    }
    for(let j=2;j<ny-1;j++)for(let i=0;i<ring;i++){
      if(!shaft&&(i<2||i>ring-3))continue
      const a=j*ring+i,l=j*ring+(i-2+ring)%ring,r=j*ring+(i+2)%ring
      delta(du,r,l)
      delta(dv,a+2*ring,a-2*ring)
      du.cross(dv).normalize().toArray(fine,a*3)
    }
    const [triangles]=simplify.simplify(new Uint32Array(index),xyz,3,budget*3,1,['RegularizeLight','PreserveFolds'])
    const [remap,count]=simplify.compactMesh(triangles)
    const attr=(src,step=3)=>{
      const out=new Float32Array(count*step)
      for(let i=0;i<remap.length;i++)if(remap[i]<count){
        for(let j=0;j<step;j++)out[remap[i]*step+j]=src[i*step+j]
      }
      return new T.BufferAttribute(out,step)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',attr(xyz))
    geo.setAttribute('color',attr(colors))
    geo.setIndex(new T.BufferAttribute(triangles,1))
    geo.computeVertexNormals()
    const normal=geo.attributes.normal
    for(let i=0;i<remap.length;i++){
      const a=remap[i]
      if(a>=count)continue
      du.fromArray(fine,i*3)
      if(du.lengthSq()<.5)continue
      dv.fromBufferAttribute(normal,a)
      if(du.dot(dv)>.015){
        du.lerp(dv,.158).normalize()
        normal.setXYZ(a,du.x,du.y,du.z)
      }
    }
    geo.name=name
    return geo
  }
  return {stamp,stroke,finish}
}
