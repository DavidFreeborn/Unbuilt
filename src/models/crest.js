// Free relief after the 1937 state emblem. The globe uses an orthographic
// projection of the public-domain Natural Earth 1:50m coastlines. See the
// catalogue note for the projection, simplification and interpretive choices.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const land=JSON.parse(readFileSync(new URL('crest-land.json',import.meta.url)))
const {PI,sin,cos,sqrt,max,min,hypot,abs,pow}=Math
const tau=2*PI
const lerp=(a,b,t)=>a+(b-a)*t
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function triangles(g,m,mesh,coords,indices){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(g,geo,m,0,0,0)
}
export function crest({root,group,mesh,paint,grid,panel,ellipsoid,tube}){
 const g=group(root,0,123.18)
 g.position.y=67.37
 const amber=paint(0xc28d3c,'gilt'),ochre=paint(0x916228,'gilt')
 const light=paint(0xe6c473,'gilt'),gold=paint(0xd5a449,'gilt')
 const dark=paint(0x624b32,'bronze'),oxidised=paint(0x3f5357,'bronze')
 const ocean=paint(0x658083,'bronze'),earth=paint(0xc0aa74,'gilt')
 const band=paint(0x873932,'bronze'),shade=paint(0x582a24,'bronze')
 const red=paint(0xbf493e,'bronze')
 const R=6.77,C=.31,B=1.38,D=2.06
 function rim(r,t,y,z,m){
   mesh(g,new T.TorusGeometry(r,t,8,96),m,0,y,z)
 }
 ellipsoid(g,0,-.49,-.54,9.85,10.21,1.64,dark,64,30)
 ellipsoid(g,0,C,B,R,R,D,ocean,100,56)
 rim(7.08,.36,C,.93,ochre)
 rim(6.95,.148,C,1.48,light)
 rim(6.71,.094,C,1.681,amber)
 rim(7.25,.084,C,1.267,gold)
 // A line of cast beads sits inside the rolled edge.
 for(let i=0;i<124;i++){
   const a=i*tau/124
   ellipsoid(g,6.865*cos(a),C+6.865*sin(a),1.671,.107,.107,.102,light,9,6)
 }
 const skin=(x,y)=>B+D*sqrt(max(0,1-(x*x+y*y)/(R*R)))
 // Curved graticule. Project only the arcs of parallels and meridians
 // on the visible hemisphere. Their outer ends die inside the gilt rim.
 const tilt=32*PI/180
 function project(lon,lat){
   const x=cos(lat)*sin(lon),u=cos(lat)*cos(lon),v=sin(lat)
   const z=cos(tilt)*u+sin(tilt)*v
   return [R*x,C+R*(cos(tilt)*v-sin(tilt)*u),B+D*z]
 }
 function graticule(sample,n){
   let a=sample(0)
   for(let i=1;i<=n;i++){
     const b=sample(i/n)
     if(min(a[2],b[2])>B+.15)tube(g,a,b,.044,oxidised,5)
     a=b
   }
 }
 for(let i=-4;i<=4;i++)graticule(u=>project(u*tau,i*PI/10),72)
 for(let i=-6;i<6;i++)graticule(u=>project(i*PI/6,(u-.5)*PI),36)
 // Subdivide long diagonals of the triangulated continental outlines
 // until they follow the convex surface. Cut down the coast edges to the sea.
 const vertices=[],faces=[],coasts=[],sides=[],lookup=new Map()
 function landpoint(q){
   const key=Math.round(q.x*10000)*1e6+Math.round(q.y*10000)
   if(!lookup.has(key))lookup.set(key,vertices.push([q.x,C+q.y,skin(q.x,q.y)+.123]) - 1)
   return lookup.get(key)
 }
 function patch(a,b,c,level=0){
   const p=a.distanceToSquared(b),q=b.distanceToSquared(c),r=c.distanceToSquared(a)
   const step=max(a.lengthSq(),b.lengthSq(),c.lengthSq())>40?.41:.92
   if(max(p,q,r)>step*step&&level<12){
     if(q>=p&&q>=r)[a,b,c]=[b,c,a]
     else if(r>=p)[a,b,c]=[c,a,b]
     const mid=a.clone().lerp(b,.5)
     patch(a,mid,c,level+1)
     patch(mid,b,c,level+1)
   }else faces.push(landpoint(a),landpoint(b),landpoint(c))
 }
 for(const ring of land){
   const pts=ring.map(([x,y])=>new T.Vector2(x,y))
   if(T.ShapeUtils.isClockWise(pts))pts.reverse()
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[]))patch(pts[a],pts[b],pts[c])
   for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length]
     const n=Math.ceil(a.distanceTo(b)/.32)
     let left=a
     for(let j=1;j<=n;j++){
       const right=a.clone().lerp(b,j/n),k=coasts.length
       for(const v of [left,right])for(const d of [-.047,.125])
         coasts.push([v.x,C+v.y,skin(v.x,v.y)+d])
       sides.push(k,k+2,k+1,k+2,k+3,k+1)
       left=right
     }
   }
 }
 triangles(g,earth,mesh,vertices,faces)
 triangles(g,ochre,mesh,coasts,sides)

 // Each bundle consists of curved straw, two staggered rows of tapered
 // spikelets with awns, and twisted leaves. The sheaves meet at the plinth.
 const strand=(s,a,r,z)=>[s*sin(a)*r,-.57-cos(a)*r,z]
 function husk(s,a,r,z,h,t,angle,m){
   // A lenticular grain with a keel on the light-facing side.
   const shape=(u,v)=>{
     const w=t*pow(max(.0001,sin(PI*v)),.74)*(1.19-.54*v)
     const dx=(v-.45)*h
     const dy=sin(tau*u)*w
     const off=dx*sin(angle)+dy*cos(angle)
     const rise=dx*cos(angle)-dy*sin(angle)
     const grain=cos(tau*u)*w*(.84+.11*cos(3*tau*u))
     return strand(s,a+rise/r,r+off,z+grain+.14*v)
   }
   grid(g,m,10,7,shape,s<0)
   grid(g,light,2,5,(u,v)=>{
     const p=shape(.022*(2*u-1),.14+.678*v)
     p[2]+=.017*sin(PI*u)*sin(PI*v)
     return p
   },s<0)
   const tip=shape(0,.94)
   tube(g,tip,strand(s,a+(h*.55+.74)*cos(angle*.74)/r,r+(h*.55+.74)*sin(angle*.74),z+.14),.034,m,4,.006)
 }
 for(const s of [-1,1]){
   for(let j=-4;j<=4;j++){
     const line=t=>strand(s,.048+2.71*t,9.41+.379*j+.148*sin(13*t+j),.18+.68*cos(.43*j)+.066*sin(9*t))
     grid(g,j%2?ochre:amber,6,47,(u,v)=>{
       const a=.048+2.71*v
       const d=.239*sin(u*tau),p=line(v)
       return [p[0]+s*d*sin(a),p[1]-d*cos(a),p[2]+.223*cos(u*tau)]
     },s<0)
   }
   for(let j=0;j<8;j++){
     const a=.027+j*.321
     const edge=j%2?1:-1
     grid(g,j%2?amber:gold,6,16,(u,v)=>{
       const d=(u-.5)*.91*sin(PI*v)
       return strand(s,a+.529*v,9.3+edge*(.61+.72*v+.17*sin(v*PI))+d,
         .98+.29*sin(v*PI)+.155*(1-abs(2*u-1))+.15*v)
     },s<0)
   }
   for(let j=0;j<6;j++){
     const a=.15+j*.415
     for(const k of [-1,0,1]){
       const r=9.4+1.10*k
       const n=6+(j>3?2:0)
       for(let i=0;i<n;i++)for(const dir of [-1,1]){
         const p=a+(.37+.065*(j>3))*i/n+.015*dir+.017*k
         const t=1-.41*pow(i/n,4)
         husk(s,p,r+.222*dir*t+.13*sin(p*8+k),k===0?1.37:1.13,
           .996*t,.246*t,.53*dir*t-.14*k,dir>0?gold:amber)
       }
     }
   }
 }

 // Raised letters are the complete shaped inscription outlines. The
 // plate follows the local fabric normal, including the turn around each
 // bundle. Letter counters remain open down to the enamel underneath.
 const register=JSON.parse(gunzipSync(readFileSync(new URL('crest-lettering.json.gz',import.meta.url))))
 function inscribe(index,face){
   const single=index===0,lines=register[index]
   const cap=[],edge=[],top=[],walls=[]
   const longest=max(...lines.map(row=>row[2]))
   for(let i=0;i<lines.length;i++){
     const [,glyphs,ratio]=lines[i]
     const map=([x,y],d)=>{
       const u=.5+(x*.0001-.5)*(single?.795:.958)*(.41+.59*ratio/longest)
       const v=(single?.198:i===0?.539:.143)+y*.001*(single?.604:.314)
       return face(u,v,d)
     }
     for(const glyph of glyphs){
       const contours=glyph.map(buf=>{
         const q=[]
         for(let j=0;j<buf.length;j+=2)q.push(new T.Vector2(buf[j],buf[j+1]))
         if(q[0].equals(q[q.length-1]))q.pop()
         return q
       })
       const offset=cap.length
       const faces=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1))
       for(const f of faces)top.push(...f.map(k=>k+offset))
       for(const contour of contours){
         const count=contour.length
         for(let j=0;j<count;j++){
           const p=contour[j].toArray(),q=contour[(j+1)%count].toArray()
           const a=map(p,.061),b=map(q,.061),k=edge.length
           cap.push(a)
           edge.push(map(p,-.019),a,map(q,-.019),b)
           walls.push(k,k+1,k+2,k+1,k+3,k+2)
         }
       }
     }
   }
   triangles(g,light,mesh,cap,top)
   triangles(g,ochre,mesh,edge,walls)
 }

 // The red ribbons turn around the full thickness of each sheaf. Five
 // wraps each side and the lower scroll correspond to eleven republics.
 function ribbon(surface,reverse=false){
   grid(g,band,66,13,(u,v)=>surface(u,v,0),reverse)
   grid(g,shade,66,5,(u,v)=>surface(u,v,-.11),!reverse)
   for(const end of [0,1]){
     grid(g,shade,66,2,(u,v)=>surface(u,end,-.109*v),reverse!==(end===0))
     grid(g,light,66,4,(u,v)=>surface(u,.028+.05*v+.894*end,.029+.032*sin(PI*v)),reverse)
   }
 }
 for(const s of [-1,1])for(let i=0;i<5;i++){
   const center=.769+.356*i
   const loop=(u,v,d)=>{
     const a=(u-.5)*tau,x=sin(a),z=cos(a)
     const t=center-(i===0?.005:.104)*x+.192*(v-.5)+.019*z
     const fold=.073*cos(PI*v)+.069*cos(3*a+2*v)+.06*sin(PI*v)
     return strand(s,t,9.46+(2.234+d+fold)*x,.52+(1.958+d+fold)*z)
   }
   ribbon(loop,s<0)
   inscribe(1+2*i+(s>0?1:0),(u,v,d)=>loop(.5+Math.asin(.866*(u*2-1))*s/tau,v,d))
 }
 // Crimson star with ten planar facets, a gilt fillet and a broad bevel.
 const star=loop(10,i=>{
   const a=i*PI/5,r=i%2?1.162:2.86
   return [r*sin(a),r*cos(a)]
 })
 panel(g,0,9.25,-.51,star,1.56,gold,.078)
 panel(g,0,9.25,1.09,star.map(p=>p.map(q=>.902*q)),.17,ochre,.042)
 for(let i=0;i<10;i++){
   const wing=j=>[star[j][0]*.869,9.25+star[j][1]*.869,1.28+(j%2?0:.136)]
   triangles(g,i%2?red:band,mesh,[[0,9.25,2.047],wing((i+1)%10),wing(i)],[0,1,2])
 }
 // Sun emerging at the foot of the globe. Each ray has two distinct
 // facets so that the fan catches raking light between the sheaves.
 for(let i=-14;i<=14;i++){
   const a=i*.109
   const y=-7.68,dx=sin(a),dy=cos(a)
   const length=5.74-.86*(i%2!==0)-1.68*(abs(i)/14)**5
   const ray=(r,t,z)=>[r*dx+t*dy,y+r*dy-t*dx,z]
   const bright=ray(1.29,0,2.81),tip=ray(length,0,1.98)
   triangles(g,gold,mesh,[ray(1.16,-.125,2.37),bright,tip],[0,1,2])
   triangles(g,amber,mesh,[bright,ray(1.16,.125,2.37),tip],[0,1,2])
 }
 ellipsoid(g,0,-7.65,2.26,2.198,1.891,.76,gold,36,17)
 for(let i=-7;i<=7;i++){
   const a=i*.188
   grid(g,light,4,6,(u,v)=>{
     const t=a+.047*(u-.5),r=.37+1.24*v
     return [r*sin(t),-7.65+.86*r*cos(t),2.268+.76*sqrt(1-(r/2.198)**2)+.044*sin(PI*u)]
   })
 }

 // The crossed devices follow the convexity of the globe. Chamfered
 // faces, collared handles and a tapered blade give the casting depth.
 function device(pts,h,bevel=.058,material=gold){
   const item=panel(g,0,0,0,pts,h,material,bevel)
   // A long flat chord would cut through the land underneath the handle.
   // Split every long edge before applying the curvature and tilt its
   // parent triangle's normal by the local slope of the relief.
   const geo=item.geometry,attr=geo.attributes.position
   const pos=[],normals=[]
   function split(a,b,c,n){
     const u=a.distanceToSquared(b),v=b.distanceToSquared(c),w=c.distanceToSquared(a)
     if(max(u,v,w)>1.09){
       if(v>=u&&v>=w)[a,b,c]=[b,c,a]
       else if(w>=u)[a,b,c]=[c,a,b]
       const mid=a.clone().lerp(b,.5)
       split(a,mid,c,n);split(mid,b,c,n)
       return
     }
     for(const p of [a,b,c]){
       const height=skin(p.x,p.y-C)
       const slope=D*D/(R*R*(height-B))
       const m=n.clone()
       m.x+=m.z*slope*p.x;m.y+=m.z*slope*(p.y-C)
       normals.push(...m.normalize().toArray())
       pos.push(p.x,p.y,height+.089+p.z)
     }
   }
   const point=i=>new T.Vector3().fromBufferAttribute(attr,i)
   for(let i=0;i<attr.count;i+=3)split(point(i),point(i+1),point(i+2),
     new T.Vector3().fromBufferAttribute(geo.attributes.normal,i))
   item.geometry=new T.BufferGeometry()
   item.geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   item.geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   geo.dispose()
 }
 const upright=(x0,y0,x1,y1,w)=>{
   const len=hypot(x1-x0,y1-y0),x=(x1-x0)/len,y=(y1-y0)/len
   return pts=>pts.map(([u,v])=>[x0+x*v*len+y*u*w,y0+y*v*len-x*u*w])
 }
 const handle=[[-.48,.024],[-.55,.047],[-.58,.143],[-.476,.284],[-.429,.68],[-.47,.979],
   [.47,.979],[.429,.68],[.476,.284],[.58,.143],[.55,.047],[.48,.024]]
 const h=upright(3.69,-3.42,-2.12,2.64,.883)
 device(h(handle),.357,.072,amber)
 device(h([[-.28,.056],[-.247,.82],[.263,.82],[.289,.067]]),.464,.028,light)
 const hammer=[[-4.31,2.64],[-1.83,5.087],[-.056,3.53],[-1.022,2.642],[-2.61,1.027]]
 device(hammer,.48,.078,amber)
 device(hammer.map(([x,y])=>[x*.889-.237,y*.889+.36]),.597,.032,gold)
 const heel=upright(-3.96,-3.77,-1.77,-1.49,.942)
 device(heel(handle),.66,.063,amber)
 device(heel([[-.24,.083],[-.287,.229],[-.23,.717],[.239,.717],[.285,.229],[.243,.083]]),.759,.03,gold)
 device(heel([[-.58,.682],[-.58,.817],[.58,.817],[.58,.682]]),.827,.043,light)
 const blade=(t,w)=>{
   const angle=1.746-4.153*t
   const r=4.34-(.087+1.612*pow(t,.81))*w
   return [.109+r*cos(angle),.863+r*sin(angle)]
 }
 device([...loop(42,i=>blade(i/41,.04)),...loop(42,i=>blade(1-i/41,.96))],.71,.029,amber)
 device([...loop(42,i=>blade(.046+.919*i/41,.161)),
   ...loop(42,i=>blade(.965-.919*i/41,.89))],.781,.013,gold)
 grid(g,light,4,40,(u,v)=>{
   const [x,y]=blade(.09+.873*v,.226+.094*u)
   return [x,y,skin(x,y-C)+.916+.041*sin(PI*u)]
 })
 // The scroll folds back behind the central inscription. Each raised
 // letter follows the same slight camber as its supporting ribbon.
 function scroll(u,v,d){
   const a=(u-.5)*2
   return [a*6.28,-11.61+2.08*v+2.21*a*a+.32*sin(PI*a)**2,
     2.37+.67*(1-a*a)+.139*sin(PI*v)+.151*cos(a*3*PI)+d]
 }
 ribbon(scroll)
 for(const s of [-1,1]){
   grid(g,band,12,5,(u,v)=>{
     const [x,y,z]=scroll(s===1?1:0,v,0)
     return [x-s*(1.789*u-.39*sin(PI*u)),y+.937*u,z-2.47*u]
   },s<0)
 }
 inscribe(0,scroll)
}
