// Fictional scale visitors. Construction and CC0 asset credits in research/people.md.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const patches=JSON.parse(gunzipSync(readFileSync(new URL('people-parts.json.gz',import.meta.url))))
const {sin,cos,PI,abs,max,min,pow,sqrt}=Math,TAU=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const X=V(1),Y=V(0,1),Z=V(0,0,1)
const lerp=(a,b,t)=>a+(b-a)*t
const clamp=x=>max(0,min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const dist=(x,s)=>Math.exp(-(x*x)/(s*s))
const vec=(data,i=0)=>V().fromArray(data,i).multiplyScalar(.00001)
function interp(rows,t){
 const u=clamp(t)*(rows.length-1),i=min(Math.floor(u),rows.length-2),f=u-i
 const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)]
 return b.map((v,j)=>v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j]))))
}
const project=(v,n)=>v.clone().addScaledVector(n,-n.dot(v)).normalize()
function align(axis,side){
 const y=axis.clone().normalize(),x=project(side,y),z=V().crossVectors(x,y)
 return new T.Matrix4().makeBasis(x,y,z)
}
const tone=c=>new T.Color(c)
// Each row describes one fictional adult. Face patch, outer and inner
// fabrics, trousers, complexion tint, hat, cut and dominant gesture.
const profiles={
 newton: ['pisa',0x354d55,0xd8bb87,0x37434e,0xf7dec9,'queue','habit',1],
 globe: ['delhi',0x382f2b,0x805943,0x393635,0xf5ddcd,'picture','walking',-1],
 benard: ['chichen',0x544f49,0xd3b181,0x423a35,0xd9af92,'boater','lounge',1],
 attraction:['pisa',0x312e30,0x756756,0x303238,0xeed2ba,'bowler','frock',0],
 tatlin:['pisa',0x554738,0x3a322c,0x363230,0xecd2c7,'cap','coat',-1],
 capitol:['giza',0xb9ab91,0x794335,0xab9c81,0xf1d2bc,'boater','lounge',0],
 melnikov:['delhi',0xe3d5b8,0x556759,0xcbb891,0xbb8c71,'panama','lounge',1],
 liverpool:['pisa',0x473e33,0x785635,0x50493d,0xf5e6df,'cap','double',-1],
 soviets:['chichen',0x4a4945,0x583621,0x393935,0xf5dbbe,'cap','coat',1],
 volkshalle:['giza',0x3d4348,0x64362e,0x363636,0xeed5c5,'felt','double',0],
 fuji:['kyoto',0x47453e,0x3d4042,0x42423e,0xeed1b3,'','stand',-1],
 air:['chichen',0x393f48,0x7c2423,0x393f48,0xeecfb7,'','narrow',0],
 caracas:['chichen',0xbcb197,0x55332b,0x685f52,0xd2a081,'','summer',-1],
 illinois:['giza',0x595d66,0x613124,0x5f6063,0xeecaad,'felt','narrow',1],
 crescent:['giza',0x907d65,0x343f4b,0x907d65,0xe3b499,'','lounge',1],
 governor:['delhi',0xece4ce,0x744629,0xe6ddc3,0xbf9981,'wrap','kurta',0],
 bhoj:['delhi',0xe6dac2,0xa75a2f,0xdbc59e,0xb48a73,'wrap','drape',-1],
 hassan:['giza',0xe5d5ae,0x986335,0xd8c6ae,0xd9ad90,'wrap','robe',1],
 ouaga:['delhi',0x6f8c96,0xedcfa8,0x393638,0x845d46,'','woven',0],
 accra:['chichen',0x394961,0xe6d2a9,0x302f33,0x8c624d,'','smock',-1],
 peak:['kyoto',0x644451,0xb69072,0x4f5968,0xecd4c0,'','tailored',1],
 skymile:['kyoto',0x26313b,0x697883,0x303645,0xf3d3b9,'','zip',0]
}
export function build({mat,variant}){
 const name=variant.replace('person-','')
 const [id,cloth,trim,trousers,complexion,hat,cut,gesture]=profiles[name]
 const ix=Object.keys(profiles).indexOf(name)
 const skirt=['walking','summer','tailored','woven'].includes(cut)
 const stanceGap=.025+.048*(sin(ix*12.4+.49)**2)
 const hair=cut==='habit'?0x958b7f:ix%4===0?0x483732:ix%3===0?0x302421:0x211916
 const yaw=.29*sin(ix*19+2),nod=-.081+.073*cos(ix*14),slope=.014*sin(ix*6.82+.6)
 const weight=.023*cos(ix*3.34)
 const india=hat==='wrap'&&cut!=='robe',egypt=cut==='robe',italy=false,maya=false,japan=false,tonga=false,friar=false,cast=false
 const lining=cut==='smock'||cut==='woven'?trim:cloth
 const group=new T.Group(),head=new T.Group()
 const offwhite=0xfff0d7,dark=0x241f1c
 const faceKind=id==='kyoto'||id==='giza'?'visitor-older':'visitor-young'
 const skin=tone(complexion)
 let parent=group,seed=711311+ix*316
 const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const blend=[['pisa','kyoto','delhi','giza','chichen'][(ix+2)%5],.10+.20*random(),.95+.1*random(),.971+.055*random()]
 const mixHead=src=>src[id].map((x,i)=>Math.round(lerp(x,src[blend[0]][i],blend[1])*(i%3===0?blend[2]:i%3===1?blend[3]:1)))
 const skull=mixHead(patches.head.positions),eyeCentre=vec(mixHead(patches.head.eyes))
 // Keep eyes attached to their sockets while varying jaw and chin.
 for(let i=0;i<skull.length;i+=3){
   const f=smooth((-skull[i+1]*.00001-.026)/.056)
   skull[i]*=1+(skirt?-.14:.067*sin(ix*3.52))*f
   skull[i+2]*=1+(skirt?-.045:.043*cos(ix))*f
 }
 function push(geo,c,kind='twill'){
   const material=mat(kind,c,kind==='twill'?.10:1,{roughness:kind==='plain'?.68:kind==='twill'?.92:.64})
   const o=new T.Mesh(geo,material);parent.add(o)
   return o
 }
 function mesh(pos,index,uv,col,c,kind,wrap=0){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(index);g.computeVertexNormals()
   if(wrap){
     const n=g.attributes.normal
     for(let i=0;i<n.count;i+=wrap+1){
       const a=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,i+wrap)).normalize()
       n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i+wrap,a.x,a.y,a.z)
     }
   }
   return push(g,c,kind)
 }
 // A patch gives a position, diffuse shading and optional metre UVs.
 // Closed seams share normals but retain independent texture coordinates.
 function grid(c,nu,nv,map,{kind='twill',width=1,height=1,wrap=false,flip=false}={}){
   const pos=[],uv=[],col=[],index=[]
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=i/nu,v=j/nv
     const [p,gain=1,a=u*width,b=v*height]=map(u,v,i,j)
     pos.push(p.x,p.y,p.z);uv.push(a,b)
     if(typeof gain==='number')col.push(gain,gain,gain)
     else col.push(gain.r,gain.g,gain.b)
     if(i<nu&&j<nv){
       const k=i+j*(nu+1),p=k+1,q=k+nu+1,r=q+1
       if(flip)index.push(k,q,p,p,q,r)
       else index.push(k,p,q,p,r,q)
     }
   }
   return mesh(pos,index,uv,col,c,kind,wrap?nu:0)
 }
 function line(c,points,r,kind='plain',sides=5){
   const start=points[1].clone().sub(points[0]).normalize()
   let radial=abs(start.x)<.82?X:Z
   const frames=points.map((p,i)=>{
     const tangent=points[min(points.length-1,i+1)].clone().sub(points[max(0,i-1)]).normalize()
     radial=project(radial,tangent)
     return [radial,V().crossVectors(tangent,radial)]
   })
   return grid(c,sides,points.length-1,(u,v,i,j)=>{
     const [a,b]=frames[j],q=typeof r==='number'?r:r(v)
     return [points[j].clone().addScaledVector(a,q*cos(TAU*u)).addScaledVector(b,q*sin(TAU*u))]
   },{kind,width:.032,height:.24,wrap:true})
 }
 function sample(n,path){return Array.from({length:n+1},(_,i)=>path(i/n))}
 function bead(c,p,w,h,d,kind='plain',n=10){
   const g=new T.SphereGeometry(1,n,max(5,Math.floor(n*.55)))
   if(kind==='twill'){
     const uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*TAU,uv.getY(i)*h*PI)
   }
   const o=push(g,c,kind);o.scale.set(w,h,d);o.position.copy(p);return o
 }

 // Refine larger quads over the head. Split both sides of an edge to avoid
 // cracks around the ears. The hands and feet retain their original resolution.
 function anatomy(part,positions,transform,face=false,small=false){
   const {quads:q,rgb}=part
   const raw=[],uvs=[],marks=[],adj=[],groups=[[],[]],pairs=new Set()
   for(let i=0;i<positions.length;i+=3){
     const p=vec(positions,i)
     raw.push(transform(p));adj.push(new Set())
     const u=face?(2048*part.uv[i/3*2]/65535-1488)/560:0
     const v=face?(2048*part.uv[i/3*2+1]/65535-460)/1072:0
     uvs.push([u,v]);marks.push(u>.008&&u<.99&&v>.008&&v<.992)
   }
   const edge=(a,b)=>min(a,b)*raw.length+max(a,b)
   for(let i=0;i<q.length;i+=4){
     const seq=q.slice(i,i+4)
     if(small&&seq.every(j=>positions[3*j+1]>8500))continue
     if(japan&&part===patches.leg&&seq.every(j=>positions[3*j+1]>22000))continue
     const mapped=face&&seq.every((a,k)=>marks[a]&&abs(uvs[a][1]-uvs[seq[(k+1)%4]][1])<.3)
     groups[+mapped].push(seq)
     if(face)seq.forEach((a,j)=>{
       const b=seq[(j+1)%4]
       adj[a].add(b);adj[b].add(a)
       if(raw[a].distanceToSquared(raw[b])>.0105**2)pairs.add(edge(a,b))
     })
   }
   const shared=new Map()
   const smoothPos=raw.map((v,i)=>{
     if(!face||!adj[i].size)return v
     const sum=V();adj[i].forEach(j=>sum.add(raw[j]))
     return v.clone().lerp(sum.divideScalar(adj[i].size),.23)
   })
   for(const [type,polys] of groups.entries()){
     if(!polys.length)continue
     const key=new Map(),verts=[],cmap=[],map=[],faces=[]
     function store(ids,k){
       if(key.has(k))return key.get(k)
       const p=V(),c=tone(0),uv=[0,0]
       for(const a of ids){
         p.add(smoothPos[a])
         uv[0]+=uvs[a][0];uv[1]+=uvs[a][1]
         const j=3*a
         const tint=type?tone(0xffffff):tone(0).setRGB(rgb[j]/255,rgb[j+1]/255,rgb[j+2]/255,T.SRGBColorSpace)
         if(!type&&face)tint.set(0xe3b799)
         if(!face&&part===patches.arm){
            const v=vec(positions,j)
            if(v.y<-.06){
              const nail=smooth((-v.y-.13)/.05)
              const fleck=.023*sin(v.z*710+v.y*480)+.03*cos(328*v.x+37*v.y)
              tint.multiplyScalar(.96+fleck+nail*.13)
            }
         }
         if(face){
           // Soft colour in the eye sockets, around the nose, cheeks and
           // ears. Slight shading under the chin continues down the neck.
           const p=vec(positions,j),x=abs(p.x),y=p.y
           const sun=dist(x-.042,.027)*dist(y+.032,.017)+.55*dist(x,.019)*dist(y+.038,.015)
           const under=dist(x-.03,.02)*dist(y+.01,.01)
           const shadow=dist(y+.115,.042)
           const lip=dist(x,.021)*dist(y+.068,.009)
           const ear=smooth((x-.069)/.017)*dist(y+.026,.035)
           const warm=(sun+lip*.63)*smooth((p.z-.026)/.031)+ear
           tint.r*=1+.056*warm
           tint.g*=1-.098*warm-.063*under
           tint.b*=1-.071*warm
           tint.multiplyScalar(1-.189*shadow-.092*under)
         }
         if(face&&japan){
           const p=vec(positions,j)
           const ang=Math.atan2(abs(p.x),p.z+.012)
           const line=.063-.082*smooth((ang-.43)/1.34)-.035*smooth((ang-1.8)/.91)
           // Slight stubble on a shaved scalp.
           const crown=smooth((p.y-line+.016)/.03)
           tint.multiplyScalar(1-.235*crown)
         }
         c.add(tint)
       }
       const r=1/ids.length,n=verts.length/3
       verts.push(...p.multiplyScalar(r).toArray());cmap.push(...c.multiply(skin).multiplyScalar(r).toArray())
       map.push(type?uv[0]*r:0,type?uv[1]*r:0)
       key.set(k,n)
       return n
     }
     for(const seq of polys){
       const ring=[]
       for(let j=0;j<4;j++){
         const a=seq[j],b=seq[(j+1)%4],k=edge(a,b)
         ring.push(store([a],-a-1))
         if(pairs.has(k))ring.push(store([a,b],k))
       }
       if(ring.length===4)faces.push(ring[0],ring[1],ring[2],ring[2],ring[3],ring[0])
       else {
         const k=store(seq,Symbol())
         ring.forEach((a,i)=>faces.push(k,a,ring[(i+1)%ring.length]))
       }
     }
     const surface=mesh(verts,faces,map,cmap,0xffffff,type?faceKind:'plain')
     if(face)for(const [k,i] of key){
       const n=surface.geometry.attributes.normal
       if(!shared.has(k))shared.set(k,[n,i])
       else{
         const [old,j]=shared.get(k)
         const ns=V().fromBufferAttribute(old,j).add(V().fromBufferAttribute(n,i)).normalize()
         old.setXYZ(j,ns.x,ns.y,ns.z);n.setXYZ(i,ns.x,ns.y,ns.z)
       }
     }
   }
 }
 // Eye globes, limbal rings and irises. The eyelids belong to the facial mesh.
 function eyes(){
   const e=eyeCentre
   for(const s of [-1,1]){
     const centre=e.clone();centre.x*=s
     const iris=italy?0x694830:japan?0x4b3626:0x513322
     const rings=[
       [.00001,.0149,0x120e0d],[.00268,.01477,0x16100d],
       [.00284,.01466,iris],[.00487,.0140,iris],
       [.0055,.0137,0x35261e],[.00589,.01347,0x211914],
       [.00607,.01326,0xa79788],[.009,.01155,0xd1c2b6],
       [.01222,.008,0xbfae9f],[.0144,.0028,0x955f52],[.0148,-.006,0x955f52]
     ]
     grid(0xffffff,28,rings.length-1,(u,v,i,j)=>{
       const [r,z,c]=rings[j]
       const p=V(r*sin(TAU*u),r*cos(TAU*u),z).applyAxisAngle(Y,yaw*.22-s*.012).applyAxisAngle(X,nod*.24).add(centre)
       const gain=tone(c).multiplyScalar((j===2||j===3?.76+random()*.62:1)*(1-.39*max(0,cos(TAU*u))))
       return [p,gain]
     },{kind:'plain',wrap:true})
     if(!cast)bead(0xf7ead9,centre.clone().add(V(-.0026,.00147,.01478)),.00068,.00051,.00028,'plain',8)
   }
 }
 const headAt=V(.011,1.567,.027)
 const rotation=new T.Quaternion().setFromEuler(new T.Euler(nod,yaw,-.026,'YXZ'))
 function poseHead(v){
   const t=smooth((v.y+.174)/.09)
   if(v.y<-.085){
     const f=smooth((-v.y-.085)/.059)*smooth((.055-v.z)/.04)
     const x=v.x,z=v.z+.026
     const r=Math.hypot(x,z)
     const scale=lerp(1,min(1,.053/r),f)
     v.x=x*scale;v.z=z*scale-.026
   }
   if(v.y<-.127){
     const f=smooth((-v.y-.127)/.034)
     const r=Math.hypot(v.x,v.z+.025)
     const scale=lerp(1,min(1,.054/r),f)
     v.x*=scale;v.z=(v.z+.025)*scale-.025
   }
   // Keep the base of the neck centred inside the collar.
   v.applyQuaternion(new T.Quaternion().slerp(rotation,t))
   if(v.y<-.106){
     const f=smooth((-v.y-.106)/.059)
     v.z+=.006*f
     v.y-=.021*f
   }
   return v.add(headAt)
 }
 anatomy(patches.head,skull,poseHead,true)
 parent=head
 head.position.copy(headAt);head.quaternion.copy(rotation);group.add(head)
 eyes()
 bead(0x3b211f,V(0,-.067,.064),.027,.016,.017,'plain',16)
 parent=group
 bead(tone(0xe3b799).multiply(skin),V(.01,1.405,.005),.053,.05,.059,'plain',20)
 // Separate stances place more weight on one foot. The splayed sandals and
 // leather soles share the instep and toe outline of the foot.
 function lower(s){
   const bare=cut==='drape'||cut==='robe'
   const foot=new T.Group()
   const stance=stanceGap
   foot.position.set((cast?.107:japan?.081:.097)*s,0,(weight>0?-1:1)*stance*s)
   foot.rotation.y=s*(.143+.069*(s*weight<0))-.038
   foot.scale.x=s
   group.add(foot);parent=foot
   const outline=[
     [-.079,.0002,0],[-.065,.031,0],[-.026,.042,0],[.018,.038,.003],
     [.072,.041,.005],[.114,.055,.002],[.149,.053,-.003],[.18,.034,-.016],
     [.198,.016,-.024],[.203,.00009,-.024]
   ]
   if(!tonga&&!friar)grid(dark,20,20,(u,v)=>{
     const [z,w,x]=interp(outline,v)
     return [V(x+w*sin(TAU*u),.008+.007*cos(TAU*u)+.004*dist(z-.2,.027),z)]
   },{kind:'plain',flip:true,wrap:true})
   if(bare) {
     anatomy(patches.leg,patches.leg.positions,p=>{
       const t=smooth((p.y-.07)/.76)
       p.x-=t*.016;p.z-=foot.position.z*t;p.y+=tonga||friar?0:.009
       return p
     })
     const cord=japan?0x9c733e:0x87502a
     function strap(points,w){
       if(tonga||friar)return
       line(cord,points,t=>w*(.97+.05*sin(34*t)),'twill',7)
       line(0xc09964,points.map(p=>p.clone().add(V(0,w*.66,.0022))),w*.28,'plain')
     }
     strap([V(-.033,.008,.047),V(-.045,.029,.056),V(-.034,.064,.072),V(-.021,.068,.101),V(-.02,.046,.134),V(-.021,.014,.144)],.0075)
     strap([V(.033,.008,.04),V(.043,.033,.057),V(.024,.069,.074),V(-.007,.069,.091),V(-.021,.068,.101)],.0077)
     if(maya)for(const d of [-1,1]){
       strap([V(d*.035,.009,.045),V(d*.036,.047,.036),V(.034*d,.089,.007),V(d*.025,.084,-.023),V(d*.018,.065,-.046),V(0,.065,-.051)],.0062)
     }
   }else{
     const tights=skirt?skin.clone().multiply(tone(0xd5ad8b)):cut==='habit'?0xeadfcf:trousers
     const legRows=[
       [.03,.032,.043,0],[.095,.034,.045,-.003],[.148,.037,.047,.001],
       [.177,.043,.049,-.005],[.20,.036,.051,-.002],[.32,.055,.063,-.011],
       [.46,.062,.076,.009],[.51,.052,.06,.013],[.59,.068,.072,.003],[.8,.074,.088,-s*.034]
     ]
     grid(tights,24,19,(u,v)=>{
       const [y,w,d,z]=interp(legRows,v*(skirt?.86:.63)),a=u*TAU
       const f=(italy?.001:.004)*sin(a*8+v*8)
       const fit=(skirt?.91:.78)-.19*smooth((y-.31)/.085)
       return [V(fit*(w+f)*sin(a),y+.006*sin(3*a+v*5),z+fit*(d+f)*cos(a))]
     },{width:.304,height:.8,wrap:true})
     const toe=skirt?0x292021:ix%3?0x2a2221:0x512f1c
     grid(toe,22,22,(u,v)=>{
       const [z,w,x]=interp(outline,v),t=TAU*u
       const edge=.016+.006*dist(z-.2,.02)
       const h=(.056+.058*dist(z-.003,.058)-.022*v)*smooth((1.04-v)*5)*smooth(v*7)
       const y=edge+(cos(t)<0?.005*cos(t):h*pow(cos(t),.73))
       return [V(x+w*sin(t),y+.0014*sin(47*v+2*sin(t))*(v>.4&&v<.8?1:.3),z)]
     },{kind:'plain',wrap:true,flip:true})
     grid(toe,24,5,(u,v)=>{
       const a=u*TAU
       const p=V((.038+.002*sin(4*a))*sin(a),.063+.048*v+.011*cos(a),-.005+.048*cos(a))
       return [p,1+.04*sin(5*a+v*3)]
     },{kind:'plain',wrap:true})
     line(0x361c17,sample(24,t=>V(.038*sin(TAU*t),.111+.011*cos(TAU*t),-.005+.048*cos(TAU*t))),.0038)
   }
   parent=group
 }
 for(const s of [-1,1])lower(s)

 // A dropped shoulder, a separate rotation of the forearm and an articulated
 // wrist. The centre of the palm and the fingertips turn in towards the body.
 function armPose(s){
   const held=gesture===s
   const shoulder=V(.154,1.332+s*slope,.001)
   const wave=sin(ix*3.81+s*.87)
   const elbow=held?V(.223,1.065+s*.018,.058):V(.206+.008*wave,1.066+s*.013,-.021+.024*wave)
   const wrist=held?V(.107+wave*.046,1.029+wave*.095,.197+.006*wave):V(.225+wave*.012,.814+s*.013,.073+.045*wave)
   const hand=held?V(.916,.26-wave*.48,.014):V(.066,1,-.084)
   const outward=held?V(.1,italy?s*.07:0,1):V(1,.039,.47)
   const elbowAxis=elbow.clone().sub(wrist)
   const armAxis=shoulder.clone().sub(elbow)
   const localFore=vec(patches.arm.elbow),localArm=vec(patches.arm.shoulder).sub(localFore)
   const upperFrom=align(localArm,X).transpose(),lowerFrom=align(localFore,X).transpose()
   const upperTo=align(armAxis,X),lowerTo=align(elbowAxis,held?V(.68,0,.74):outward)
   const handTo=align(hand,outward)
   function position(v){
     const t=smooth((v.y+.015)/.094),u=smooth((v.y-.192)/.107)
     const p=v.clone()
     if(p.y<-.042){
       const f=smooth((-p.y-.048)/.132)
       const thumb=smooth((p.z-.033)/.033)*smooth((-p.y-.042)/.044)
       p.z*=1-f*.285-.155*thumb
       p.x*=1-.36*thumb
       p.y*=1+.095*thumb
       const bend=(held?.011:.015)*f
       p.x-=bend;p.y+=.57*bend
     }
     const handPos=p.applyMatrix4(handTo).add(wrist)
     const low=v.clone().applyMatrix4(lowerFrom)
     low.y*=elbowAxis.length()/localFore.length()
     low.applyMatrix4(lowerTo).add(wrist)
     const high=v.clone().sub(localFore).applyMatrix4(upperFrom)
     high.y*=armAxis.length()/localArm.length()
     high.applyMatrix4(upperTo).add(elbow)
     const o=handPos.lerp(low,t).lerp(high,u)
     if(!maya&&v.y>-.022){
       const f=smooth((v.y+.022)/.063)
       o.lerp(low,f)
     }
     if(maya){
       const t=smooth((o.y-1.242)/.165)
       o.x-=t*.048
       o.z*=1-t*.39
     }
     return o
   }
   return {held,shoulder,elbow,wrist,position,handTo}
 }
 function arms(s){
   const part=new T.Group();part.scale.x=s
   group.add(part);parent=part
   const {shoulder,elbow,wrist,position,handTo}=armPose(s)
   if(!japan)anatomy(patches.arm,patches.arm.positions,position,false,!maya)
   if(!maya){
     const width=egypt?.083:skirt?.045:.05
     const points=[
       wrist.clone().lerp(elbow,japan?-.22:-.02),
       wrist.clone().lerp(elbow,.11),wrist.clone().lerp(elbow,.38),
       wrist.clone().lerp(elbow,.73),elbow.clone().lerp(wrist,.09).lerp(shoulder,.05),
       elbow.clone().lerp(shoulder,.29),elbow.clone().lerp(shoulder,.68),
       shoulder.clone(),shoulder.clone().add(V(-.047,.024,-.003))
     ]
     const sizes=[
       [width*.86,japan?.132:egypt?.088:.045],[width*.96,width*.86],[width*1.15,width],
       [width*1.18,width*.94],[max(.07,width),max(width*.93,.075)],
       [max(.068,width*.87),max(.072,width*.86)],[.064,.073],[.062,.065],[.046,.042]
     ]
     const rows=points.map((p,i)=>[...p.toArray(),...sizes[i]])
     const station=v=>{
       const [x,y,z,w,d]=interp(rows,v)
       const tangent=V().fromArray(interp(rows,v+.044)).sub(V().fromArray(interp(rows,v-.044))).normalize()
       const side=project(X,tangent),front=V().crossVectors(side,tangent)
       return {o:V(x,y,z),w,d,side,front}
     }
     const sleeve=(t,v,offset=0)=>{
       const {o,w,d,side,front}=station(v)
       const gravity=(japan?.132:egypt?.054:italy?.021:.009)*(1-smooth((v-.36)/.39))
       const fold=.0023*sin(7*t+v*5+.9*sin(3*t-8*v))+.0023*cos(4*t-v*7)+
           .0041*sin(40*v+2.2*cos(t)+.76*sin(t*3))*dist(v-.46,.235)+.003*sin(57*v-cos(t)*1.9)*dist(v-.17,.12)
       const q=o.addScaledVector(side,sin(t)*(w+fold+offset)).addScaledVector(front,cos(t)*(d+fold+offset))
       const below=clamp(.47-.48*(side.y*sin(t)+front.y*cos(t)))
       q.y-=gravity*below*(japan?1.66:1)
       return [q,1+fold*7]
     }
     grid(italy?lining:cloth,36,29,(u,v)=>sleeve(TAU*u,v),{width:.456,height:.64,wrap:true})
     grid(cloth,36,4,(u,v)=>{
       const [p]=sleeve(TAU*u,1)
       return [p.lerp(V(.118,1.348+s*slope,.003),v*.995),1-.34*v]
     },{width:.205,height:.05,wrap:true})
     if(!japan){
       grid(india?trim:italy?0x651d1b:lining,36,3,(u,v)=>sleeve(TAU*u,v*.064,.003),{width:.456,height:.026,wrap:true})
       grid(italy?offwhite:lining,36,3,(u,v)=>{
         const [p]=sleeve(TAU*u,0,.003)
         const axis=elbow.clone().sub(wrist).normalize()
         const core=wrist.clone().addScaledVector(axis,.011)
         return [p.lerp(core,v*.94).addScaledVector(axis,-.011*sin(PI*v)),1-.68*v]
       },{width:.456,height:.049,wrap:true,flip:true})
       if(italy){
         // White linen showing between the wrist and the wide doublet sleeve.
         const cuff=(u,v)=>{
           const a=u*TAU,slub=.0017*sin(10*a+v*2)+.004*(1-v)
           const p=V((.029+slub)*sin(a),-.019+.046*v,(.038+slub)*cos(a))
           return [p.applyMatrix4(handTo).add(wrist),.88+slub*19]
         }
         grid(offwhite,32,6,cuff,{width:.211,height:.041,wrap:true})
         line(0xcdb69f,sample(32,t=>cuff(t,.06)[0]),.0019,'twill',5)
       }
       if(india&&!friar)line(0x653029,sample(36,t=>sleeve(TAU*t,.037,.004)[0]),.002)
     }
   }
   parent=group
 }
 // Tailoring follows a bent leg from the ankle to the pelvis.
 const suit=!['kurta','robe','drape','woven','smock','stand','zip'].includes(cut)
 const long=cut==='drape'||cut==='robe'
 for(const s of [-1,1]){
   arms(s)
   if(long||skirt)continue
   const old=cut==='habit',wide=cut==='double'||cut==='lounge'||cut==='coat'
   const lo=old?.398:.088,ankle=(weight>0?-1:1)*stanceGap*s
   const rows=[[lo,.097,ankle,.066,.072],[lo+.026,.097,ankle,.062,.073],[lo+.088,.097,ankle,.071,.075],
    [max(.48,lo+.12),.088,ankle*.57+.019,.073,.085],[.651,.082,ankle*.35,.084,.094],
    [.79,.069,.001,.080,.101],[.898,.058,-.004,.072,.087],[.984,.048,.002,.060,.075]]
   grid(trousers,42,42,(u,v)=>{
     const [y,x,z,w,d]=interp(rows,v),a=TAU*u
     const crease=.007*pow(abs(cos(a)),20),pleat=.003*cos(a*6+s*v*3)+.005*sin(46*v+sin(3*a)*2.4)*dist(v-.46,.11)
     const r=pleat+(wide?.011*(1-v):0)+.006*sin(v*51+cos(a)*2)*dist(v-.12,.09)
     return [V(s*x+(w+r)*sin(a),y+.005*sin(a*2),z+(d+r+crease)*cos(a)),1+pleat*14]
   },{wrap:true,width:.54,height:.85})
   if(old)bead(trim,V(s*.079,.061,ankle+.072),.025,.009,.024)
 }
 if(skirt){
   const floor={walking:.092,summer:.348,tailored:.424,woven:.154}[cut]
   const width={walking:.354,summer:.315,tailored:.21,woven:.232}[cut]
   grid(cut==='summer'?0x476a6a:cloth,104,40,(u,v,i)=>{
     const a=u*TAU,h=floor+v*(.946-floor)
     const pleat=(1-v)*(.011*cos(a*14+v)+.007*sin(22*a-2*v))
     const w=(lerp(width,.14,v**.75)+pleat)*(1-.135*smooth((v-.68)/.32))
     const d=lerp(.69*width+.048,.102,v)+pleat
     return [V(w*sin(a),h+.011*sin(7*a)*(1-v),d*cos(a)-.029*(1-v)),cut==='woven'&&i%6<2?tone(trim):1+pleat*13]
   },{wrap:true,width:1.55,height:1.017-floor})
 }
 const hem={walking:.862,summer:.883,tailored:.794,stand:.741,coat:.486,habit:.548,frock:.63,smock:.674,woven:.73,kurta:.438,drape:.234,robe:.115,zip:.829}[cut]||.766
 const flare=long?.235:cut==='smock'?.25:hem<.7?.213:.185
 const folds=long||cut==='smock'?.014:.0043
 const torso=[[hem,flare,.157,folds],[(hem+.955)*.5,flare*.97,.149,folds],[.949,.169,.127,folds*.78],[1.062,skirt?.134:.155,.126,.0046],[1.184,.174,.139,.004],[1.302,.184,.133,.003],[1.358,.176,.102,.002],[1.393,.153,.071,.001],[1.42,.058,.058,0]]
 const dress=(a,v,offset=0)=>{
   const [y,w,d,f]=interp(torso,v)
   const wrinkle=f*(sin(a*11+v*3+cos(a*3+v*2))+.5*sin(a*16-5*v))+.005*sin(v*49+sin(a*3)*3)*dist(v-.41,.13)
   const r=offset+wrinkle
   return V((w+r)*sin(a)+weight*.58*sin(PI*v)+.01*v,y+.4*v*slope*sin(a)+.007*cos(4*a+v)*(1-v),(d+r)*cos(a)+.007*sin(v*11))
 }
 const front=(x,v,r=.003)=>dress(Math.asin(max(-.955,min(.955,x/interp(torso,v)[1]))),v,r)
 grid(cloth,120,46,(u,v,i)=>{
   const t=u*TAU
   const dye=(cut==='woven'||cut==='smock')&&(i%6===2||i%6===1)?tone(trim).multiplyScalar(.83):1
   return [dress(t,v),dye]
 },{wrap:true,width:1.13,height:1.42-hem})
 line(cloth,sample(105,u=>dress(u*TAU,.007,.001)),.0023,'twill')
 if(suit){
   grid(offwhite,56,6,(u,v)=>[V(.011+.069*sin(TAU*u),1.39+v*.037,.006+.068*cos(TAU*u))],{width:.43,height:.04,wrap:true})
   const habit=cut==='habit',lapel=cut==='double'?.132:cut==='narrow'?.085:.111
   grid(habit?trim:0xe8e1d1,30,31,(u,v)=>[front((u-.5)*(.012+.149*v),.47+.53*v,.006)],{width:.16,height:.3})
   if(!skirt)grid(habit?offwhite:trim,12,26,(u,v)=>[front((u-.5)*(.034+.025*(1-v)),habit?.71+.27*v:.49+.465*v,.011)],{width:.047,height:.26})
   if(skirt)bead(trim,front(0,.832,.017),.021,.022,.012,'twill')
   else bead(habit?offwhite:trim,front(0,.875,.016),habit?.048:.022,.029,.014,'twill')
   for(const s of [-1,1]){
     grid(cloth,15,35,(u,v)=>{
       const [a,b,t]=interp([[0,.013,.369],[.012,.064,.53],[.037,lapel,.68],[.055,lapel-.013,.747],[.061,.082,.753],[.062,.102,.785],[.058,.076,.895],[.042,.052,.976]],v)
       return [front(s*lerp(a,b,u),t,.009+.006*sin(u*PI)),1.14+.08*u]
     },{flip:s===-1,width:.088,height:.36})
     grid(offwhite,7,11,(u,v)=>[front(s*(.027+.041*v+u*v*.016),.746+.25*v,.013)],{flip:s===-1,width:.05,height:.079})
     grid(cloth,16,4,(u,v)=>[front(s*(.05+u*.088),.184+v*.052+u*.018,.006),.89+.21*v],{flip:s===-1,width:.10,height:.04})
     if(habit||cut==='double')for(let j=0;j<(habit?9:3);j++)bead(habit?0xb18b4e:0x241d18,front(s*.047,.18+j*(habit?.066:.116),.012),.008,.008,.005)
   }
 }
 if(!suit||cut!=='double'&&cut!=='habit'){
   const length=suit?.42:1
   line(cut==='zip'?trim:cloth,sample(56,u=>front(.005,u*length,.004)),.0031,'twill',5)
   for(let j=0;j<(suit?3:6);j++)bead(cut==='zip'?cloth:0x453629,front(.002,.171+j*(suit?.11:.14),.008),.007,.007,.004)
 }
 if(!suit){
   grid(cut==='zip'?trim:cloth,52,9,(u,v)=>[V(.011+.068*sin(TAU*u),1.39+v*.044,.005+.069*cos(TAU*u)),.9+.1*v],{width:.43,height:.049,wrap:true})
   if(long||cut==='kurta'||cut==='smock'){
     grid(trim,18,54,(u,v)=>[front(-.12+.075*u+.178*v,.16+v*.75,.013+.006*sin(11*u)),1+.12*cos(u*13)],{width:.081,height:.71})
     if(cut==='drape')grid(trim,106,10,(u,v)=>[dress(u*TAU,.236+v*.069,.011+.005*sin(v*14+sin(6*u)))],{width:1.16,height:.077,wrap:true})
   }
 }

 parent=head
 // A cropped scalp follows the geometry of the skull. The hairline recedes
 // at the temples and continues behind each ear to the nape of the neck.
 if(!japan){
   const src=skull
   const hairline=p=>{
     const a=Math.atan2(abs(p.x),p.z+.012)
     const h=.061-.028*smooth((a-.43)/.42)-.046*smooth((a-.89)/.45)
       +.028*dist(a-1.62,.16)-.045*smooth((a-1.66)/.81)
     return p.y-h-(india?.029*dist(a,.82):0)
   }
   const pos=[],colour=[],idx=[],uv=[],ids=new Map()
   const patch=patches.head.quads
   function point(p,key){
     if(ids.has(key))return ids.get(key)
     const n=pos.length/3
     ids.set(key,n)
     const radius=.0032+.0009*random()
     p.addScaledVector(V(p.x,p.y*.71,p.z+.012).normalize(),radius)
     pos.push(...p.toArray());uv.push((Math.atan2(p.x,p.z+.012)+PI)*.12,p.y*.4)
     const a=.72+random()*.63;colour.push(a,a,a)
     return n
   }
   for(let j=0;j<patch.length;j+=4){
     const q=patch.slice(j,j+4)
     const points=q.map(i=>vec(src,3*i)),cut=points.map(hairline)
     if(points.some(p=>abs(p.x)>.074&&p.y<.013)||cut.every(d=>d<0))continue
     const ring=[]
     for(let i=0;i<4;i++){
       const k=(i+1)%4
       if(cut[i]>=0)ring.push(point(points[i].clone(),q[i]))
       if((cut[i]<0)!==(cut[k]<0)){
         const p=points[i].clone().lerp(points[k],cut[i]/(cut[i]-cut[k]))
         const key=min(q[i],q[k])*12000+max(q[i],q[k])+10000
         ring.push(point(p,key))
       }
     }
     for(let i=1;i+1<ring.length;i++)idx.push(ring[0],ring[i],ring[i+1])
   }
   mesh(pos,idx,uv,colour,hair,'plain')
 }
 if(skirt){
   const curl=cut==='woven',len=cut==='tailored'?.197:curl?.087:.117
   for(let i=0;i<48;i++){
     const a=.83+i*4.63/47,k=random()
     const tuft=sample(19,t=>{
       const r=.063+.032*sin(t*2.32)+.006*cos(14*t+7*k)
       const b=a+.085*sin(t*4.1+k)+.054*cos(t*13.6)
       return V(r*sin(b),.083-t*(len+.036*k),-.016+(r+.023)*cos(b)-.019*t)
     })
     line(tone(hair).multiplyScalar(.72+k*.55),tuft,t=>.017*(1-.64*t),'plain',7)
   }
   if(curl||cut==='walking')bead(hair,V(.005,.064,-.101),.07,.067,.061)
   for(const s of [-1,1])bead(0xe6c786,V(s*.082,-.059,-.009),.006,.008,.006)
 }
 if(hat==='queue'){
   for(const s of [-1,1])for(let j=0;j<7;j++)line(hair,sample(19,t=>V(s*(.069+.012*sin(18*t+j)),.066-t*.117,.03-j*.016+.005*cos(13*t))),.013)
   line(hair,sample(10,t=>V(.01*sin(7*t),.016-.157*t,-.098-.029*t)),t=>.039-.026*t)
   bead(dark,V(.001,-.098,-.117),.046,.013,.021)
 }else if(hat&&hat!=='wrap'){
   const cap=hat==='cap',straw=hat==='boater'||hat==='panama',dome=hat==='bowler',tall=hat==='top'
   const tint=straw?0xcbb690:tall||dome?0x242125:cap?cloth:0x57493c
   const rim=hat==='picture'?.09:cap?.071:straw?.068:.046
   const crown=hat==='picture'?.084:tall?.147:cap?.062:.106
   const pt=(a,v,r=0)=>{
      const w=cap?1+.14*sin(PI*v):dome?sqrt(max(.0001,1-v*v)):tall?1-.085*sin(v*PI):1-.082*v
      const y=.049+.008*cos(a)+v*crown+(cap?.012*sin(a+.42)*v:0)
      return V((w*.091+r)*sin(a),y,(w*.112+r)*cos(a)-.012)
   }
   grid(tint,60,21,(u,v)=>[pt(u*TAU,v)],{wrap:true,width:.62,height:crown})
   for(const s of [-1,1]){
     grid(tint,60,7,(u,v)=>{
       const a=TAU*u,extra=rim*(cap?max(.01,cos(a))**3:1)
       const p=pt(a,.052,extra*v)
       p.y+=s*.0025+.008*v*v*(cap?-1:sin(a)**2*1.8-.54)
       return [p]
     },{width:.84,height:rim,wrap:true,flip:s===1})
   }
   grid(tint,60,10,(u,v)=>[pt(u*TAU,1).lerp(V(0,.049+crown+(cap?.026:straw?0:-.013),-.012),v)],{wrap:true,width:.49,height:.082})
   grid(cap?cloth:0x352d27,60,4,(u,v)=>[pt(TAU*u,.07+.24*v,.002)],{width:.63,height:.03,wrap:true})
 }else if(!hat){
   for(let j=0;j<80;j++){
     const a=TAU*random(),t=random()*.57
     line(tone(hair).multiplyScalar(.74+random()*.65),sample(12,u=>{
       const r=t+u*.53,f=a+.56*u
       return V(.080*sin(f)*sin(r),.118*cos(r)+.006,-.012+.103*cos(f)*sin(r))
     }),v=>.006*(1-v*.76))
   }
 }
 if(egypt||india){
   const scale=egypt?1:.81
   const centre=egypt?.085:.077
   const radii=egypt?[.126,.097,.134]:[.092,.061,.111]
   const shade=egypt?0xfff1d7:0xffebc5
   bead(shade,V(0,centre,-.014),...radii,'twill',32)
   // Individual sweeps of cloth wind across each other. Each wrap is
   // flattened into the preceding layer rather than a circular cord.
   for(let j=0;j<8;j++){
     const axis=j<5?1:-1
     const a0=j<5?j/5:(j-5)/5
     const shift=egypt?.054:.031
     const band=(angle,v)=>{
       const bend=axis*(egypt?.43:.45)*sin(angle)+(egypt?.09:.18)*cos(angle)
       const h=shift*(a0-.42)+bend*scale*.100+(v-.5)*scale*.046
       const w=sqrt(max(.16,1-(h/(radii[1]+.006))**2))
       const pleat=.002*sin(v*PI*5+sin(2*angle))+.0013*sin(6*angle+v*6)
       const extra=.011+pleat-.012*(2*v-1)**2+(j>=5?.007:.001*j)
       const x=w*(radii[0]+extra)*sin(angle)
       const z=w*(radii[2]+extra)*cos(angle)-.014
       return [V(x,centre+h+.012*cos(angle+.3),z),.97+pleat*38]
     }
     const colour=j%3===0?(egypt?0xe4d9c6:0xe4c994):shade
     grid(colour,48,7,(u,v)=>band(TAU*u,v),{wrap:true,width:.76,height:.047})
   }
   // Sample the jaw in the local face coordinates. Facial hair roots follow
   // the same cheek and chin surface as the individual beneath the beard.
   const raw=patches.head
   const surface=new T.BufferGeometry(),idx=[]
   surface.setAttribute('position',new T.Float32BufferAttribute(skull.map(x=>x*.00001),3))
   for(let i=0;i<raw.quads.length;i+=4){
     const [a,b,c,d]=raw.quads.slice(i,i+4)
     idx.push(a,b,c,c,d,a)
   }
   surface.setIndex(idx)
   const face=new T.Mesh(surface,new T.MeshBasicMaterial())
   const ray=new T.Raycaster()
   function hit(x,y){
     ray.set(V(x,y,.139),V(0,0,-1))
     const found=ray.intersectObject(face,false)
     return found.length?found[0].point.z:.03
   }
   const cache=new Map()
   function beard(u,v,r=0){
     const a=(u-.5)*2,k=abs(a),phase=sin(a*28+v*7)
     const root=-.081+.013*dist(k-.43,.21)+.057*smooth((k-.38)/.62)
     const tip=egypt?-.155+.068*k**2:-.133+.058*k**2
     const y=lerp(root,tip,v)
     const key=Math.round(1000*u)*1024+Math.round(1000*v)
     if(!cache.has(key)){
       const angle=a*1.31
       const dir=V(sin(angle),0,cos(angle))
       const oy=max(-.096,y)
       ray.set(dir.clone().multiplyScalar(.128).add(V(0,oy,.008)),dir.clone().negate())
       const found=ray.intersectObject(face,false)
       const anchor=found.length?found[0].point:V(.059*a,oy,.095-.053*a*a)
       // Turn in below the chin. The root follows the jaw, not a plane
       // projected in front of the face.
       const under=smooth((-y-.099)/.055)
       const x=lerp(anchor.x,.04*a,under)
       const z=lerp(anchor.z,.076-.036*k**2,under)
       cache.set(key,V(x,y,z))
     }
     const p=cache.get(key).clone()
     const grow=.00075+.007*smooth(v*2.3)
     const wave=.0012*sin(117*u+v*4)+.0007*phase
     const depth=grow+wave+r-.009*smooth((k-.914)/.086)
     p.z+=depth*cos(a*1.31);p.x+=depth*sin(a*1.31)
     return [p,.98+wave*129+.136*sin(284*u+4*v)]
   }
   grid(hair,64,11,(u,v)=>beard(u,v),{kind:'plain',flip:true})
   // Turn the lower edge in towards the jaw.
   grid(hair,64,5,(u,v)=>{
     const [p,g]=beard(u,1)
     p.z-=.048*v;p.y+=.042*v**2;p.x*=1-.66*v
     return [p,g]
   },{kind:'plain',flip:true})
   for(let i=0;i<73;i++){
     const t=.031+.938*(i+.36)/73,q=random()
     const c=tone(hair).multiplyScalar(.65+q*1.22)
     if(egypt&&q>.79)c.lerp(tone(0xaf9b8a),.14)

     const path=sample(9,v=>{
       const p=beard(t,v,.0008+.0013*sin(v*7+12*q))[0]
       p.z-=.004*dist(v,.13)
       p.x+=.0012*cos(14*v+t*17)
       p.y+=.003*cos(v*8+t*70)-.006*v*q
       return p
     })
     line(c,path,v=>.00023+.0014*sin(v*PI),'plain',4)
   }
   for(const s of [-1,1]){
     for(let j=0;j<24;j++){
       const a=j/23
       const path=sample(7,t=>{
         const x=s*(-.0002+.001*a+(.032+.006*a)*t)
         const y=-.054-.0078*a-.007*t-.013*t*t
         const z=hit(x,y)+(.0006+.0025*sin(PI*t)+.0011*sin(a*41+t*9))
         return V(x,y,z)
       })
       line(tone(hair).multiplyScalar(.74+.9*random()),path,u=>.00013+.00123*sin(u*PI)**.44,'plain',4)
     }
   }
   surface.dispose();face.material.dispose()
 }
 parent=group
 const widthFactor=skirt?.92:.967+.056*sin(ix*5.122)
 group.scale.set(widthFactor,1,.96+.09*cos(3.4*ix))
 group.rotation.y=.29*cos(ix*2.65+.28)
 const bounds=new T.Box3().setFromObject(group,true)
 group.scale.multiplyScalar(1.70/(bounds.max.y-bounds.min.y))
 group.position.y=-bounds.min.y*group.scale.y
 return group
}
