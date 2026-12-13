// Fabrication study, not a structural calculation. The reference model
// establishes the spiral paths. The rolled sections and joints are inferred.
import * as T from 'three'

export function rolledHelix(w,hub,bays,turns,colour){
 const {root,mesh}=w
 const {red,highlight,inside,rivets}=colour
 const {sin,cos,PI}=Math
 const count=bays*turns
 const V=(...args)=>new T.Vector3(...args)
 const sub=(a,b)=>a.clone().sub(b)
 const offset=(p,axis,d)=>p.clone().addScaledVector(axis,d)
 const frames=[]
 // Compute the tangent across two full bays. Both adjoining chords then
 // meet at the identical mitre plane, even as pitch and radius change.
 for(let k=0;k<=1;k++){
   const stations=[]
   for(let j=0;j<=count;j++){
     const t=j/count
     const row=[]
     for(let i=0;i<4;i++){
       const P=V(...hub(t,k,i)),before=V(...hub(t-1/count,k,i)),after=V(...hub(t+1/count,k,i))
       const X=sub(after,before).normalize(),Z=X.clone().cross(V(.315,1,0)).normalize(),Y=Z.clone().cross(X)
       const pitch=sub(after,before).length()*.5
       const width=Math.min(1.29+.127*pitch,.426*pitch)*(i>1?.68:1)
       const point=(x,y,z)=>P.clone().addScaledVector(X,x*width).addScaledVector(Y,y*width).addScaledVector(Z,z*width)
       row.push({P,X,Y,Z,point,width,pitch,j,i,k})
     }
     stations.push(row)
   }
   frames.push(stations)
 }
 // Batch sharp-edged flange plates into a single mesh per paint colour.
 // The web is a closed channel with the same perimeter at each end.
 const batches=new Map()
 const face=(m,...points)=>{
   if(!batches.has(m))batches.set(m,{p:[],i:[]})
   const {p,i}=batches.get(m),j=p.length/3
   for(const v of points)p.push(v.x,v.y,v.z)
   for(let k=2;k<points.length;k++)i.push(j,j+k-1,j+k)
 }
 const section=[[-.44,-.36],[-.35,-.36],[-.35,-.079],[.35,-.079],[.35,-.36],[.44,-.36],[.44,.36],[.35,.36],[.35,.079],[-.35,.079],[-.35,.36],[-.44,.36]]
 function connect(m,A,B){
   for(let i=0;i<A.length;i++){
     const j=(i+1)%A.length
     face(m,A[i],A[j],B[j],B[i])
   }
 }
 function close(m,loop,back){
   const cap=(...ix)=>face(m,...(back?ix.reverse():ix).map(i=>loop[i]))
   if(loop.length===20){
     cap(0,1,2,3,16,17,18,19)
     cap(4,5,14,15)
     cap(6,7,8,9,10,11,12,13)
     return
   }
   cap(0,1,10,11)
   cap(2,3,8,9)
   cap(4,5,6,7)
 }
 // The exposed chords have a narrow rolled arris along each free
 // flange toe. The shared station planes continue through the bevel.
 const outerSection=[[-.44,-.349],[-.428,-.36],[-.361,-.36],[-.35,-.349],
   [-.35,-.079],[.35,-.079],[.35,-.349],[.361,-.36],[.428,-.36],[.44,-.349],
   [.44,.349],[.428,.36],[.361,.36],[.35,.349],[.35,.079],[-.35,.079],
   [-.35,.349],[-.361,.36],[-.428,.36],[-.44,.349]]
 function chord(a,b,m){
   const end=f=>(f.i<2?outerSection:section).map(([y,z])=>f.point(0,y,z))
   const A=end(a),B=end(b)
   connect(m,A,B)
   if(a.j===0)close(m,A,true)
   if(b.j===count)close(m,B,false)
   if(a.i<2&&a.j<79){
     // Short transverse stiffener between the flanges, inset from the toes.
     const p=(y,z,t)=>a.point(0,y,z).lerp(b.point(0,y,z),t)
     const rib=t=>[[-.353,.073],[.353,.073],[.353,.318],[-.353,.318]].map(([y,z])=>p(y,z,t))
     const front=rib(.509),back=rib(.491)
     connect(inside,back,front);face(red,...front);face(red,...back.reverse())
   }
 }
 // The centre and both flanges of a diagonal are each cut by the
 // receiving plane. This prevents open-ended bars poking through a seat.
 function web(a,b,m,radial=false){
   const X=sub(b.P,a.P).normalize()
   const Y=(radial?a.Y:a.Z).clone().add(radial?b.Y:b.Z).cross(X).normalize()
   const Z=X.clone().cross(Y)
   const member=Math.min(a.width,b.width)*(radial?.61:.52)
   const shape=radial||a.i>1?[[-.31,-.25],[.31,-.25],[.31,.25],[-.31,.25]]:section
   const bevel=({P,Y:up,Z:out,i,width})=>{
     const N=radial?out:up
     const sign=(radial?i>1:!(i&1))?1:-1
     const seat=sign*width*(radial?.061:.433)
     const d=X.dot(N)
     return shape.map(([y,z])=>{
       const v=Y.clone().multiplyScalar(y*member).addScaledVector(Z,z*member)
       return P.clone().add(v).addScaledVector(X,(seat-v.dot(N))/d)
     })
   }
   const A=bevel(a),B=bevel(b)
   connect(m,A,B)
   if(shape.length===4){
     face(m,...A.reverse())
     face(m,...B)
   }else{
     close(m,A,true)
     close(m,B,false)
   }
 }
 const turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
 function hull(points){
   const chain=L=>{
     const line=[]
     for(const p of L){
       while(line.length>=2&&turn(line.at(-2),line.at(-1),p)<=1e-8)line.pop()
       line.push(p)
     }
     return line.slice(0,-1)
   }
   const p=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   return [...chain(p),...chain(p.reverse())]
 }
 function rivet(node,x,y,z,r,fine){
   const pin=r>.09,hero=pin&&node.j<44
   const n=hero?22:pin?14:fine?13:8,sign=Math.sign(z)
   const circle=(R,d)=>Array.from({length:n},(_,i)=>{
     const a=sign*i*PI*2/n
     return node.point(x+R*cos(a),y+R*sin(a),z+sign*d)
   })
   if(!batches.has(rivets))batches.set(rivets,{p:[],i:[]})
   const {p,i}=batches.get(rivets)
   const start=p.length/3
   const rows=hero?[[1,-.086],[1,.112],[.94,.32],[.774,.521],[.496,.657],[.24,.711]]:
     fine?[[1,-.085],[1,.084],[.854,.393],[.571,.606]]:[[1,-.095],[.835,.369]]
   for(const [R,d] of rows)for(const v of circle(r*R,d*r))p.push(v.x,v.y,v.z)
   const peak=p.length/3
   p.push(...node.point(x,y,z+sign*r*.732).toArray())
   for(let j=0;j<n;j++){
     let a=start+j,b=start+(j+1)%n
     for(let k=1;k<rows.length;k++){
       i.push(a,b,b+n,a,b+n,a+n)
       a+=n;b+=n
     }
     i.push(a,b,peak)
   }
 }
 function nodePlate(node,links){
   const {j,point,i,X,Y,Z,width}=node
   const side=(i&1)?-1:1
   const detail=j<30
   const shape=[],fasteners=[]
   const left=j?-.783:-.064,right=j<count?.783:.064
   for(const [x,y] of [[left,-.319],[left+.085,-.426],[right-.085,-.426],[right,-.319],[right,.326],[left,.326]])shape.push([x,y*side])
   if(j)fasteners.push([-.564,-.22*side],[-.572,.13*side])
   if(j<count)fasteners.push([.564,-.22*side],[.572,.13*side])
   // Add ears pointing along each brace. Both the location and angle of
   // these ears depend on the local pitch and position within the turn.
   for(const other of links){
     const vec=sub(other.P,node.P)
     const u=vec.dot(X),v=vec.dot(Y),L=Math.hypot(u,v)
     const sx=u/L,sy=v/L
     const h=Math.min(L/width*.376,1.31)
     for(const t of [-1,1])shape.push([sx*h-.245*sy*t,sy*h+.245*sx*t])
     fasteners.push([sx*(h-.179),sy*(h-.179)])
     if(detail)fasteners.push([sx*(h-.395),sy*(h-.395)])
   }
   // Clip the corners of the cover plate, retaining the first and last
   // bearing faces full-width at the ends of the truss.
   const raw=hull(shape)
   const contour=j<40?raw.flatMap((p,k)=>{
     const side=d=>p.map((q,i)=>q+.064*(raw[(k+raw.length+d)%raw.length][i]-q))
     return [side(-1),side(1)]
   }):raw
   // A broad web doubler sits behind the folded cover. Bearing blocks
   // sit inside the outline on the reverse side of the cover plate.
   const base=contour.map(([x,y])=>point(x,y,.328))
   const front=contour.map(([x,y])=>point(x,y,.398))
   const edge=contour.map(([x,y])=>point(x*.982,y*.982,.413))
   connect(inside,base,front);connect(red,front,edge)
   face(inside,...base.reverse());face(red,...edge)
   const fill=hull(shape.map(([x,y])=>[x*.868,y*.916]))
   const rear=fill.map(([x,y])=>point(x,y,.077))
   const core=fill.map(([x,y])=>point(x,y,.339))
   connect(inside,rear,core)
   face(inside,...rear.reverse())
   for(let l=0;l<fasteners.length;l++){
     const [x,y]=fasteners[l]
     if(j>119&&l%2===1)continue
     rivet(node,x,y,.411,.052,detail)
   }
   if(j<86){
     // The centre pin has a turned seat with a bevel and a recessed
     // returning ring. Radius is measured relative to the local chord.
     const N=j<30?30:16
     const washer=([R,z])=>Array.from({length:N},(_,k)=>point(R*cos(k*2*PI/N),R*sin(k*2*PI/N),z))
     const seat=[[.218,.409],[.218,.442],[.202,.463],[.137,.463],[.129,.445],[.111,.443]]
     for(let k=1;k<seat.length;k++)connect(k===2?red:inside,washer(seat[k-1]),washer(seat[k]))
     rivet(node,0,0,.438,.118,true)
   }
   if(j<76){
     // A narrow inner angle stiffens the web clear of the outer cover.
     const loop=(x)=>[[-.354,-.353],[.354,-.353],[.354,-.072],[-.354,-.072]].map(([y,z])=>point(x,y,z))
     const near=loop(-.045),far=loop(.045)
     connect(inside,near,far)
     face(inside,...near.reverse());face(inside,...far)
   }
 }
 for(const stations of frames){
   for(let j=0;j<=count;j++){
     const p=stations[j],q=stations[j+1]
     if(q){
       for(let i=0;i<4;i++)chord(p[i],q[i],i===0?red:i===1?highlight:inside)
       web(p[j%2],q[1-j%2],highlight)
       web(p[2+j%2],q[3-j%2],inside)
       if(j%2===0)web(p[j%4?0:2],q[j%4?2:0],inside,true)
     }
     web(p[0],p[1],red)
     web(p[0],p[2],inside,true)
     web(p[1],p[3],red,true)
     for(let i=0;i<2;i++){
       const members=[p[1-i]]
       if(i===j%2){
         if(q)members.push(q[1-i])
         if(j>0)members.push(stations[j-1][1-i])
       }
       nodePlate(p[i],members)
     }
   }
 }
 for(const [m,{p,i}] of batches){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geom.setIndex(i)
   geom.computeVertexNormals()
   mesh(root,geom,m,0,0,0)
 }
}
