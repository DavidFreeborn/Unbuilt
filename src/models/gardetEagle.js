import * as T from 'three'
import {casting} from './ornament.js'
const {PI,sin,cos,sqrt,abs,exp,max,min}=Math,tau=2*PI
const clamp=v=>min(1,max(0,v))
const v3=a=>new T.Vector3(...a)
const sample=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n))
const bell=x=>exp(-x*x)

// Study after the workshop photograph of Georges Gardet's eagle. One
// leg takes the weight on the crag. The raised foot seizes the snake.
// Coordinates are relative to the bed of the rock, in metres.
export function gardet(w,root){
 const {group,mesh,paint}=w
 const {wrap,section,sweep,loft,egg}=casting(w)
 const g=group(root)
 g.position.y=59.25
 // Preserve the documented height from the foot of the rock to the
 // outside of the highest feather, including the relief of the vane.
 g.scale.y=5.75/5.84542942
 const cast=paint(0x7d6648,'bronze'),bronze=paint(0x70583e,'bronze')
 const quill=paint(0x977b52,'bronze'),edge=paint(0xa98957,'bronze')
 const ground=paint(0x60503b,'bronze'),oxide=paint(0x564a3d,'bronze'),shade=paint(0x392e27,'bronze')
 const green=paint(0x526052,'bronze'),dark=paint(0x24201b,'bronze')
 // A feather is a shallow solid lens folded about its longitudinal shaft.
 // The shaft curves out of plane and its tip turns back to the vane.
 function feather(parent,m,pts,width,N,M,signed=1,shaft=false,split=0){
   const curve=new T.CatmullRomCurve3(pts.map(v3))
   const P=(a,t)=>{
     const c=curve.getPoint(t),d=curve.getTangent(t)
     const right=new T.Vector3(-d.y,d.x,0).normalize()
     const outward=right.clone().cross(d).negate().normalize().multiplyScalar(signed)
     const u=sin(a),v=cos(a),x=2*t-1
     const f=.019+.981*max(0,1-x*x)**.413
     const widthScale=f*(.912+.149*t)*width*(1+.076*u)
     const cut=1-split*bell((t-.78+.089*u)*14)*u**6-.11*bell((t-.46+.096*u)*23)*u**6
     const rib=.216+.142*bell(8*u)+.045*abs(sin(37*t-5*abs(u)))
     return c.addScaledVector(right,widthScale*u*cut)
       .addScaledVector(outward,widthScale*(v*rib-.23*u*u)).toArray()
   }
   wrap(parent,m,N,M,(a,t)=>P(a,.5-.5*cos(PI*t)),signed>0,true)
   if(shaft)sweep(parent,quill,sample(13,t=>[...P(0,.04+.91*t),width*(.042-.032*t)]),6,1)
 }
 // Feather tracts follow the cast surface instead of parallel rows in
 // space. Each new layer eclipses the roots of the previous one.
 function down(parent,rows,start,end,n,width,length,offset,material=cast){
   const skin=(a,t,d)=>{
     const [y,x,z,W,D]=section(rows,clamp(t))
     return [x+(W+d)*sin(a),y,z+(D+d)*cos(a)]
   }
   for(let j=0;j<n;j++){
     const angle=tau*(j+offset)/n
     const base=start+.015*sin(j*7+offset),top=end+.013*sin(j*3.13)
     const r=width*(.92+.112*cos(7*j+offset))
     const u0=(angle%tau+tau)%tau
     const index=12,across=9,pts=[],tri=[]
     for(let v=0;v<=index;v++)for(let i=0;i<=across;i++){
       const t=.5-.5*cos(PI*v/index),x=2*i/across-1
       const a=u0+r*x*(.062+.938*sin(PI*t)**.41)+.046*(1-t)*sin(u0*3)
       const q=base+(top-base)*t
       const lift=length*(.51+.36*sin(t*PI)-.34*t+.079*cos(3*PI*x)-.53*x**6-.21*t**5)
       const point=skin(a,q,lift+.012*sin(PI*t))
       point[1]+=.071*x*x*sin(PI*t)+.016*sin(a*5)+.042*cos(j*.814)*t
       pts.push(...point)
       if(v&&i){
         const d=v*(across+1)+i,b=d-across-1
         tri.push(b-1,b,d,b-1,d,d-1)
       }
     }
     const shape=new T.BufferGeometry()
     shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
     shape.setIndex(tri)
     shape.computeVertexNormals()
     mesh(parent,shape,j%5?material:bronze,0,0,0)
   }
 }
 const rock=[[0,0,0,1.337,1.19],[.118,0,0,1.283,1.133],[.613,.017,0,1.18,1.041],
   [1.163,.03,.04,1.037,.926],[1.403,.096,.02,.91,.779],[1.496,.035,.008,.721,.642],[1.51,0,0,.311,.371]]
 loft(g,ground,rock,54,5,(a,t)=>[1+.031*sin(4*a+2*t)+.024*cos(11*a-3*t)+.012*sin(21*a+5*t),.058*sin(a*8+5*t)*sin(PI*t)])
 // Tail in a receding fan visible between the legs and from the rear.
 for(let j=-6;j<=6;j++){
   const t=j/6
   feather(g,bronze,[[.057*t,2.437,-.46],[.353*t,2.162,-.774],
     [.658*t,1.749,-1.127],[.876*t,1.343+.173*t*t,-1.761+.19*t*t]],.159,16,16,-1,true,.21)
 }
 const trunk=[[1.789,.051,-.404,.169,.268],[2.024,.088,-.316,.479,.584],[2.29,.045,-.16,.661,.716],
   [2.648,.018,-.052,.763,.801],[2.947,0,.031,.784,.755],[3.176,-.092,.131,.691,.668],
   [3.377,-.22,.207,.52,.544],[3.594,-.316,.317,.393,.414],[3.823,-.388,.393,.334,.372],[3.946,-.409,.443,.304,.261]]
 loft(g,bronze,trunk,60,5)
 for(let j=0;j<8;j++){
   const t=.049+.092*j
   down(g,trunk,t,t+.222,18+(j<5?4:0),j<5?.244:.22,.107+.024*cos(j),j*.52)
 }
 for(const s of [-1,1]){
   const joint=group(g)
   joint.scale.x=s
   const lifted=s===-1
   const Y=lifted?2.033:1.494,X=lifted?.571:.48,Z=lifted?.667:.469
   const leg=[[Y+.048,X,Z,.11,.132],[Y+.258,X+.04,Z-.045,.159,.155],
     [Y+(lifted?.339:.4),X+.035,Z-.169,.198,.204],[lifted?2.506:2.46,.507,lifted?.353:.141,.263,.276],
     [2.671,.451,.009,.297,.338],[2.824,.365,.035,.243,.296]]
   loft(joint,cast,leg,32,4)
   for(let j=0;j<4;j++)down(joint,leg,.016+j*.16,.356+j*.16,10,.4,.067,.44*j)
   // Knuckled toes fold around the rock or across the snake. The rear
   // digit opposes the three front toes, with a tightly hooked claw.
   for(let k=-1;k<=2;k++){
     const rear=k===2,p=rear?-.27:.188*k,q=rear?-.278:.285-.035*abs(k)
     const toe=[[X,Y+.171,Z-.11,.104],[X+p*.44,Y+.092,Z+.18*q,.091],
       [X+p*.89,Y+.079,Z+.746*q,.076],[X+p*1.32,Y+.045,Z+q,.053]]
     sweep(joint,quill,toe,16,6,(a,t)=>1+.05*cos(29*t)*(.5+.5*cos(a)))
     const P=new T.CatmullRomCurve3(toe.map(v3))
     for(let i=2;i<8;i++){
       const t=i/8,a=P.getPoint(t),r=.099-.036*t
       const scute=egg(joint,cast,a.x,a.y+r*.799,a.z,r*.79,r*.318,r*.433,10)
       scute.rotation.y=Math.atan2(p,q)
     }
     const claw=[[X+p*1.09,Y+.076,Z+.831*q,.057],[X+p*1.35,Y+.052,Z+q,.055],
       [X+p*1.436,Y-.019,Z+q*1.18,.039],[X+p*1.421,Y-.142,Z+q*1.251,.021],[X+p*1.34,Y-.196,Z+q*1.17,.002]]
     sweep(joint,edge,claw,14,5)
   }
   wing(joint,s)
 }
 // A raised and twisted head. The socket and the cere are separate from
 // the mandibular edge so the bill can close around the snake.
 const head=group(g,-1.136,.419,-.435)
 head.position.y=3.818
 head.rotation.order='YXZ'
 head.rotation.x=-.453
 const skull=[[-.543,-.063,-.194,.134,.143],[-.399,-.019,-.121,.331,.306],[-.278,.026,-.047,.379,.388],
   [-.09,.008,.04,.362,.438],[.079,0,.081,.359,.469],[.24,0,.072,.336,.418],
   [.369,0,.015,.241,.328],[.445,0,-.018,.146,.197],[.482,0,-.009,.021,.026]]
 loft(head,cast,skull,48,5)
 for(let j=0;j<3;j++)down(head,skull,.044+.109*j,.361+.074*j,14,.255,.055,j*.54)
 const bill=[[.266,.054,.203,.179],[.448,.065,.177,.173],[.583,.088,.137,.147],
   [.716,.079,.119,.121],[.823,.027,.087,.099],[.878,-.078,.069,.083],[.861,-.195,.043,.052],[.781,-.261,.005,.007]]
 wrap(head,quill,34,39,(a,t)=>{
   const [z,y,W,H]=section(bill,t),pitch=-2.41*clamp((t-.4)/.6)
   return [W*sin(a),y+H*cos(a)*cos(pitch),z-H*cos(a)*sin(pitch)]
 },true,true)
 sweep(head,cast,[[0,-.146,.26,.108],[0,-.174,.405,.1],[0,-.184,.573,.075],[0,-.179,.732,.037],[0,-.156,.761,.004]],20,7)
 for(const s of [-1,1]){
   const side=group(head)
   side.scale.x=s
   const eye=group(side,.923,.367,.275)
   eye.position.y=.133
   egg(eye,shade,0,0,0,.097,.078,.031,23)
   egg(eye,quill,0,0,.011,.072,.063,.037,22)
   egg(eye,dark,0,0,.034,.039,.039,.027,21)
   egg(eye,edge,-.018,.016,.059,.007,.008,.004,10)
   sweep(eye,cast,[[-.098,.012,-.006,.004],[-.078,-.043,.008,.011],[-.008,-.067,.008,.014],[.048,-.061,.013,.019],[.119,.017,-.024,.014]],13,5)
   sweep(side,edge,[[.121,.177,.521,.012],[.197,.181,.428,.042],[.267,.207,.333,.058],[.334,.236,.177,.045],[.314,.232,-.015,.008]],18,6)
   sweep(side,cast,[[.136,.119,.539,.007],[.143,.092,.586,.025],[.13,.092,.64,.024],[.116,.129,.686,.004]],10,5)
   egg(side,shade,.143,.111,.599,.012,.027,.041,16)
   for(let j=0;j<8;j++){
     const a=1.181+j*.247,x=sin(a),z=cos(a)
     feather(side,cast,[[.244*x,.29,.039+.299*z],[.338*x,.186,.04+.419*z],[.356*x,.036,.038+.479*z],
       [.371*x,-.115,.019+.442*z],[.403*x-.012,-.286-.049*sin(2*j),-.056+.448*z]],.081,12,12,Math.sign(z)||1)
   }
 }
 function wing(side,sign){
   // The humerus rises to a deep elbow. Primaries fan back from the
   // wrist in a different plane from the shorter secondaries.
   const spread=sign>0?1:.953
   const stations=[[.419,2.938,-.072,.384],[.889,3.251,-.141,.423],
     [1.229,3.775,-.269,.374],[1.575,4.276,-.144,.367],[2.183,4.687,.109,.303],
     [2.891,4.973,.027,.241],[3.485,5.106,-.253,.116],[3.824,5.191,-.405,.045]]
   sweep(side,bronze,stations,26,5)
   const base=t=>section(stations,t)
   const primaries=[
     [5.314,5.732,-1.119],[5.126,5.445,-1.236],[4.993,5.071,-1.253],[4.816,4.679,-1.135],
     [4.577,4.291,-1.03],[4.303,3.984,-.964],[4.064,3.683,-.952],[3.802,3.404,-.904],
     [3.573,3.131,-.84],[3.377,2.842,-.797],[3.226,2.548,-.774]]
   const vanes=[]
   for(let i=0;i<11;i++){
     const t=i/10,[X,Y,Z]=primaries[i],u=.698-t*.312
     const [x,y,z]=base(u)
     const pts=[[x,y,z],[.64*x+.36*X,.64*y+.36*Y+.09,.76*z+.24*Z-.12],
       [.31*x+.69*X,.31*y+.69*Y+.077,.23*z+.77*Z],[X*spread,Y-(sign<0?.188:0),Z]]
     vanes.push(pts)
     feather(side,i%3===0?bronze:cast,pts,.223+.043*t,20,26,1,true,.21)
   }
   for(let i=0;i<12;i++){
     const t=(i+1)/12,[x,y,z]=base(.386-.365*t)
     const X=3.22-2.466*t,Y=2.55-1.09*Math.sin(t*PI*.568),Z=-.815-.227*t
     const pts=[[x,y,z],[.709*x+.291*X,.749*y+.251*Y,z-.131],
       [.288*x+.712*X,.342*y+.658*Y,.56*z+.469*Z],[X,Y,Z]]
     vanes.push(pts)
     feather(side,i%2?cast:bronze,pts,.237,18,21,1,true,.27)
   }
   // Successive coverts follow the same fan, each row flexing into the
   // next. There is a second, darker layer on the rear of the wing.
   for(const face of [-1,1])for(let rank=0;rank<3;rank++){
     const n=[22,19,18][rank]
     for(let k=0;k<n;k++){
       const u=(k+.41*rank)/(n-.009),q=u*(vanes.length-1),j=Math.min(vanes.length-2,Math.floor(q))
       const path=vanes[j].map((v,i)=>v3(v).lerp(v3(vanes[j+1][i]),q-j).toArray())
       const curve=new T.CatmullRomCurve3(path.map(v3))
       const len=.743-.181*rank+.051*sin(k*2.367)+.024*cos(k*.887)
       const pts=sample(6,t=>{
         const p=curve.getPoint(t*len)
         p.z+=face*((.166+.094*rank)*(.276+.705*sin(PI*t*.738))+.11*(1-u))
         p.y+=.014*rank+.053*sin(PI*t)
         return p.toArray()
       })
       feather(side,rank===2?cast:k%3===0?bronze:cast,pts,.228-.025*rank,16,16,face,rank<2,.22)
     }
   }
   // Short broad scapulars cover the change of direction at the wrist.
   for(const face of [-1,1])for(let i=0;i<20;i++){
     const t=.045+.797*i/20,[x,y,z,r]=base(t)
     feather(side,i%4===0?cast:bronze,[[x-.055,y+.79*r,z+.62*r*face],[x+.019,y+.33*r,z+1.037*r*face],
       [x+.166,y-.028,z+(r+.069)*face],[x+.457+.067*cos(4.2*i),y-.361-.119*cos(4.2*i),z+(r+.041)*face]],.17,16,17,face,true,.17)
   }
 }
 snakeAndRock()
 function snakeAndRock(){
   // A coiled body, held at the raised claw, passes through the bill.
   const local=new T.Vector3(0,-.119,.724).applyEuler(head.rotation).add(head.position)
   const axis=new T.Vector3(1,.086,0).applyEuler(head.rotation)
   const bite=t=>local.clone().addScaledVector(axis,t).toArray()
   const snake=[[-.567,.766,.764,.006],[-.594,.816,.988,.035],[-.324,1.158,1.076,.064],[-.328,1.54,1.041,.082],
     [-.588,1.84,.972,.092],[-.619,1.983,.874,.092],[-.867,2.369,.799,.095],[-1.194,2.795,.74,.099],
     [-1.457,3.359,.665,.104],[-1.313,3.831,.637,.108],[...bite(-.214),.107],[...bite(0),.104],[...bite(.205),.099],
     [-.839,4.286,1.092,.082],[-.729,4.58,1.178,.078],[-.756,4.822,1.178,.069],[-.925,4.931,1.207,.061]]
   sweep(g,quill,snake,80,38,(a,t)=>1+.036*(cos(12*a+431*t)+cos(12*a-431*t)))
   sweep(g,edge,[[-.847,4.9,1.206,.051],[-.989,4.945,1.211,.101],[-1.114,4.993,1.191,.081],[-1.228,5.016,1.162,.046],[-1.244,5.014,1.157,.007]],19,6)
   sweep(g,cast,[[-.923,4.899,1.197,.067],[-1.012,4.858,1.191,.046],[-1.12,4.763,1.18,.029],[-1.207,4.73,1.179,.011]],12,5)
   for(const z of [-1,1]){
     egg(g,cast,-1.057,4.999,1.199+.077*z,.044,.04,.023,16)
     egg(g,dark,-1.057,4.999,1.199+.092*z,.024,.023,.012,12)
     egg(g,shade,-1.198,5.038,1.167+.04*z,.01,.007,.011,10)
     sweep(g,bronze,[[-1.143,4.927,1.171,.009],[-1.232,4.882,1.166,.008],[-1.321,4.865,1.16+.022*z,.006],[-1.363,4.866,1.16+.053*z,.001]],8,4)
     sweep(g,edge,[[-1.16,4.976,1.18+.031*z,.014],[-1.17,4.931,1.178+.037*z,.009],[-1.161,4.884,1.174+.042*z,.001]],8,3)
   }
   // Prickly pear pads rise at the side of the crag, below the snake.
   for(const [x,y,z,h,r,a,b] of [[-.86,1.142,.596,.446,.235,.772,-.05],[-.77,1.356,.401,.519,.302,.543,-.45],[-.566,1.711,.657,.326,.273,-.31,-.15],[-1.108,1.577,.611,.368,.208,.675,.61],[-.859,1.051,.887,.39,.26,1.019,-.51],[-1.36,1.177,.306,.311,.19,1.132,-.07],[-1.116,1.986,.628,.242,.16,-.486,.73]]){
     const pad=group(g,b,z,x)
     pad.position.y=y
     pad.rotation.z=a
     egg(pad,green,0,0,0,r,h,.137,24)
     for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
       const u=i*.34,v=(j+.26*sin(i*2))*.369
       if(u*u+v*v>.811)continue
       egg(pad,ground,u*r,v*h,.133*sqrt(1-u*u-v*v),.022,.019,.018,8)
     }
   }
 }
}
