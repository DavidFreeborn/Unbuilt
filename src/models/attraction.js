import {casting} from './ornament.js'
import * as T from 'three'
import {studio,tau,PI,sin,cos,radial,arc} from './modernism.js'

// Fig. 8 and figs. 12–16, Luque-Sala & del Blanco García (2023).
// Build separate shells about inclined axes, with reveals returned through
// their thickness. Each piece of glazing is recessed in its own opening.
export function build({mat}){
 const {root,group,mesh,cylinder,paint,strut,box,shell,panel,rand,glazing,strand}=studio(mat,1952)
 const ivory=paint(0xe2dbcc,'stone'),sand=paint(0xcabda5,'stone'),edge=paint(0xf1e5cd,'marble')
 const copper=paint(0x916a46,'copper'),gold=paint(0xc1a065,'gold'),teal=paint(0x458584,'glass')
 const panes=[0x465659,0x486477,0x526969,0x65583d,0x4a6669].map(v=>paint(v,'glass'))
 const plinth=paint(0xb6aa97,'ashlar'),bronze=paint(0x554536,'bronze')
 const sphere=(g,x,y,z,r,m,n=10)=>mesh(g,new T.SphereGeometry(r,n,n*.75|0),m,x,y,z)
 const seal=paint(0x292623,'metal')
 const crown=group(root)
 crown.position.y=3.5
 // Raised lobed platform and four stairways. The profile is defined once,
 // then offset vertically to keep the ledges continuous at the corners.
 const rim=(u,r,y)=>radial(u,y,r+4*cos(4*u)-1.35*cos(8*u))
 const plate=shell(root)
 const profile=[[86,0],[86,.35],[85.4,.35],[85.4,.62],[84.4,3.03],[84.4,3.17],[85,3.17],[85,3.5]]
 for(let j=0;j<256;j++){
   const a=j*tau/256,b=(j+1)*tau/256
   const loc=(u,i)=>rim(u,...profile[i])
   for(let i=0;i<7;i++)plate.face(i===3?plinth:ivory,loc(a,i),loc(b,i),loc(b,i+1),loc(a,i+1))
   plate.face(sand,loc(a,7),loc(b,7),[0,3.5,0])
 }
 plate.close()
 for(let j=0;j<4;j++){
   const g=group(root,j*PI/2)
   for(let i=0;i<20;i++)box(g,0,(i+1)*.0875,96.17-.4*i,23.4-i*.17,(i+1)*.175,.41,ivory)
   box(g,0,1.745,86.7,20.22,3.49,3.66,ivory)
   for(const s of [-1,1])strut(g,[s*11.61,.54,96],[s*9.9,3.81,88.5],.36,sand,7)
 }
 const curve=(r,h,y)=>r*Math.acosh(1+(1-y/h)*(Math.cosh(3.3)-1))/3.3
 // Keep the plan of all twelve intersecting towers available when setting
 // the reveals. A bay shared with a neighbouring shaft must be masonry.
 const towers=[[0,0,39,280,0,'core']]
 const high=[179,198,171,194]
 for(let j=0;j<4;j++){
   towers.push([j*PI/2,42.2,j===2?15.9:22.8,high[j],7.45,'inner'])
   towers.push([(j+.5)*PI/2,44.8,14.6,136,5.15,'outer'])
   if(j!==2)towers.push([j*PI/2,66.7,j===0?15.4:10.1,j===0?117:94,4.15,'balcony'])
 }
 function tower(spec){
   const [angle,dist,R,h,drift,type]=spec
   const g=group(crown,angle)
   const body=group(g,0,dist)
   const {face,close}=shell(body)
   const centre=type==='core',small=type==='balcony'
   const n=centre?36:small?14:type==='outer'?20:28
   const p=(u,y,d=0)=>{
     // Centreline leans in. Floor courses stay level, correcting the foot of
     // the rotated shell to the common plinth.
     const [x,,z]=radial(tau*u/n,0,curve(R,h,y)+d)
     return [x,y,z-drift*y/h]
   }
   const sill=19,spring=small?Math.floor(h*.8):type==='outer'?87:142
   for(let j=0;j<n;j++){
     const exposed=cos((j+.5)*tau/n)>-.52||centre
     const wall=(a,b,m=ivory)=>face(m,p(j,a),p(j+1,a),p(j+1,b),p(j,b))
     function aperture(a,b,shape,kind){
       // Check the entire width at both bed joints, accounting for the
       // lean of each shell and the depth of the splayed stone reveals.
       const half=kind==='diamond'?.428:.235
       for(const other of towers){
         if(spec===other||other[3]<=a)continue
         const [axis,D,rad,H,offset]=other
         const local=axis-angle
         for(const y of [a,(a+b)/2,Math.min(b,H)]){
           if(y>H)continue
           const d=D-offset*y/H
           const x=d*sin(local),z=d*cos(local)-dist
           const [x0,,z0]=p(j+.5-half,y),[x1,,z1]=p(j+.5+half,y)
           const dx=x1-x0,dz=z1-z0
           const f=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)))
           if(Math.hypot(x0+f*dx-x,z0+f*dz-z)<curve(rad,H,y)+.7){
             wall(a,b)
             return
           }
         }
       }
       // Adjacent courses share the same straight bed joint, even where
       // a diamond has a midpoint vertex and the blank course has none.
       const f=(x,y,d=0)=>{
         const A=p(j,a,d),B=p(j+1,a,d),C=p(j,b,d),D=p(j+1,b,d)
         return A.map((v,i)=>(1-y)*(v*(1-x)+x*B[i])+y*(C[i]*(1-x)+x*D[i]))
       }
       // Every ring lies in one plane parallel to the wall facet. Offsetting
       // each corner radially changes the tilt of a tapered opening, so use
       // one rigid displacement along the centreline of the bay instead.
       const axis=radial((j+.5)*tau/n,0,1)
       const point=(x,y,d)=>f(x,y).map((v,i)=>v+d*axis[i])
       let rim=shape.map(([x,y])=>{
         const k=.5/Math.max(Math.abs(x-.5),Math.abs(y-.5))
         return f(.5+(x-.5)*k,.5+(y-.5)*k)
       })
       function rebate(scale,depth,material){
         const band=shape.map(([x,y])=>point(.5+(x-.5)*scale,.5+(y-.5)*scale,depth))
         for(let i=0;i<band.length;i++){
           const k=(i+1)%band.length
           face(material,rim[i],rim[k],band[k],band[i])
         }
         rim=band
       }
       const lancet=kind==='diamond'
       rebate(1,0,ivory)
       rebate(.963,.036,lancet?copper:edge)
       rebate(.918,.032,lancet?bronze:sand)
       rebate(.891,-.036,edge)
       rebate(.845,-.375,sand)
       rebate(.803,-.375,bronze)
       rebate(.78,-.344,copper)
       rebate(.749,-.346,lancet?gold:copper)
       rebate(.728,-.396,bronze)
       rebate(.712,-.48,seal)
       const tint=panes[Math.floor(rand()*panes.length)]
       if(!lancet)face(tint,...rim)
       else{
         const focus=point(.5,.5,-.48)
         for(let i=0;i<rim.length;i++)face(tint,rim[i],rim[(i+1)%rim.length],focus)
         if(centre){
           strut(body,point(.5,.16,-.404),point(.5,.84,-.404),.071,copper,10)
           strut(body,point(.185,.5,-.404),point(.815,.5,-.404),.077,copper,8)
           sphere(body,...point(.5,.5,-.325),.184,gold,16)
         }
       }
     }
     const diamond=[[.5,.055],[.728,.272],[.918,.5],[.728,.728],[.5,.945],[.272,.728],[.082,.5],[.272,.272]]
     const square=[[.275,.275],[.725,.275],[.725,.725],[.275,.725]]
     if(!small)wall(0,sill,sand)
     else if(j<6){
       // Symmetric pairs leave the axial doorway and stair unobstructed.
       const f=group(body,(j%2?1:-1)*[.78,1.54,2.19][j>>1])
       cylinder(f,0,sill/2,R*.74,1.27,sill,ivory,12,.91)
       cylinder(f,0,.71,R*.74,1.53,1.42,plinth,12)
       cylinder(f,0,sill-1.34,R*.74,1.05,2.68,sand,12,2.03)
     }
     if(centre){
       const rows=[[19,144,0],[144,161,0],[161,183,2],[183,195,0],[195,226,5],[226,235,0],[235,261,5],[261,269,0]]
       for(const [a,b,k] of rows){
         if(!k){
           for(let l=0;l<6;l++)wall(a+(b-a)*l/6,a+(b-a)*(l+1)/6)
         }else for(let l=0;l<k;l++)aperture(a+(b-a)*l/k,a+(b-a)*(l+1)/k,diamond,'diamond')
       }
       for(let l=0;l<10;l++)wall(269+l*(h-269)/10,269+(l+1)*(h-269)/10)
       if(j%2===0)strand(body,arc(20,t=>p(j,125+t*151,.05)),.28,edge,5)
     }else{
       const count=small?7:Math.max(12,Math.round((spring-sill)/5.6))
       for(let l=0;l<count;l++){
         const a=sill+(spring-sill)*l/count,b=sill+(spring-sill)*(l+1)/count
         if(exposed)aperture(a,b,square,'pane')
         else wall(a,b,sand)
       }
       const nTop=small?3:6
       for(let l=0;l<nTop;l++){
         const a=spring+(h-spring)*l/(nTop+1),b=spring+(h-spring)*(l+1)/(nTop+1)
         if(exposed&&l>0)aperture(a,b,diamond,'diamond')
         else wall(a,b)
       }
       for(let l=0;l<9;l++)wall(h-(h-spring)/(nTop+1)*(1-l/9),h-(h-spring)/(nTop+1)*(1-(l+1)/9))
     }
   }
   close()
   if(!small){
     const courses=centre?[161,183,195,226,235,261,269]:[19,spring]
     for(const y of courses){
       const z=-drift*y/h,r=curve(R,h,y)
       cylinder(body,0,y-.025,z,r+.16,.19,sand,n,r+.25)
       cylinder(body,0,y+.095,z,r+.26,.081,copper,n,r+.19)
     }
   }
   if(small){
     cylinder(body,0,sill/2,0,R*.48,sill,plinth,48)
     // The first floor closes the soffit over the arcade. Higher balconies
     // occupy the eight outer facets. Their ends and both guard returns
     // die into the jambs of this tower, clear of the next tower's glass.
     const limit=4*tau/n,segments=64
     for(let j=0;j<=7;j++){
       const y=sill+(spring-sill)*j/7,z=-drift*y/h,r=curve(R,h,y)
       const floor=group(body,0,z)
       floor.position.y=y
       if(j===0)cylinder(floor,0,-.05,0,r+.18,.69,sand,n)
       const profile=[[r-.73,-.42],[r+1.5,-.42],[r+2.18,.32],[r+2.23,.42],[r+2.23,.49],[r+2.14,.57],[r+2.14,.65],[r-.73,.65]]
       const slab=shell(floor)
       const P=(i,k)=>radial(limit*(2*i/segments-1),profile[k][1],profile[k][0])
       for(let i=0;i<segments;i++)for(let k=0;k<profile.length;k++){
         const l=(k+1)%profile.length
         slab.face(k<2?sand:k===3?copper:edge,P(i,k),P(i+1,k),P(i+1,l),P(i,l))
       }
       for(let k=1;k<profile.length-1;k++){
         slab.face(sand,P(0,0),P(0,k),P(0,k+1))
         slab.face(sand,P(segments,0),P(segments,k+1),P(segments,k))
       }
       slab.close()
       const railR=r+1.92,posts=2*Math.ceil(limit*railR/1.66)
       for(const [lift,tube] of [[1.09,.043],[1.68,.084]]){
         const line=arc(segments,t=>radial(limit*(2*t-1),lift,railR))
         strand(floor,line,tube,bronze,10)
         for(const s of [-1,1])strut(floor,radial(limit*s,lift,r-.36),radial(limit*s,lift,railR),tube,bronze,10)
       }
       for(let i=0;i<=posts;i++){
         const [x,,z]=radial(limit*(2*i/posts-1),0,railR)
         cylinder(floor,x,1.16,z,.051,1.09,bronze,9)
         cylinder(floor,x,.716,z,.107,.144,copper,12)
       }
     }
   }
   // The three inner entrances formerly inside the satellites now open
   // through their outer plinths. All eight approaches start at +3.50 m.
   if(small||type==='outer'||(type==='inner'&&R<20)){
     const door=group(body,0,(small?R*.48:R)-.62)
     const scale=small?.72:1
     const frame=arc(40,t=>[4.27*scale*(t*2-1),17*scale*(1-Math.abs(t*2-1)**2.8)])
     panel(door,0,0,-2.71,frame,3.54,bronze,.035)
     strand(door,frame.map(([x,y])=>[x,y+.34,.9]),.24,ivory,10)
     glazing(door,0,.8+5.92*scale,1.04,5.4*scale,11.84*scale,4,4,copper,panes[0],.17,.32)
     for(let i=0;i<4;i++){
       const h=.16*(i+1)
       box(door,0,h/2,3.76-i*.39,(7.21-i*.15)*scale,h,.392,edge)
     }
     box(door,0,.4,1.627,6.6*scale,.8,1.538,edge)
   }
 }
 for(const spec of towers)tower(spec)
 // Fig. 15: the star encloses an occupied lookout. Its glazed equator
 // is divided into curved, leaded lights above a fluted metal drum.
 const lantern=group(crown,.18)
 lantern.position.y=285.54
 const {lathe,wrap,beading}=casting({mesh,group,strand})
 const copperDark=paint(0x705337,'bronze'),beaten=paint(0xb18448,'gold')
 const fillet=paint(0xdabb7a,'gold'),verdigris=paint(0x4b766e,'copper')
 const green=[0x4b807c,0x426f70,0x3f655e,0x447b75].map(c=>paint(c,'glass'))
 lathe(lantern,verdigris,[[-8.73,0],[-8.73,6.75],[-8.59,7.13],[-8.43,7.21],[-8.26,7.15],[-7.82,6.41],[-7.42,5.5],[-7,4.37],[-6.44,3.58],[-5.92,3.36],[-5.3,3.24],[-4.4,3.24],[-4.32,3.54],[-4.13,3.54],[-4.11,3.35],[-3.74,3.6],[-3.49,3.92],[-3.48,0]],96)
 for(const [y,r,t] of [[-8.42,7.17,.12],[-5.97,3.38,.123],[-4.32,3.55,.088],[-3.52,3.89,.19]])beading(lantern,gold,0,y,0,r,t,96).rotation.x=PI/2
 for(let j=0;j<32;j++){
   const f=group(lantern,j*tau/32)
   strand(f,[[0,-8.49,7.11],[0,-7.85,6.51],[0,-7,4.45],[0,-6.44,3.7],[0,-5.95,3.51]],.088,j%2?copper:gold,8)
   strut(f,[0,-5.98,3.21],[0,-4.26,3.25],.106,copper,8)
 }
 const R=5.24
 const yR=y=>Math.sqrt(R*R-y*y)
 const globe=shell(lantern)
 const ys=[-3.56,-3.18,-2.55,-2.18,-.87,.69,1.93,2.46,3.23,3.84,4.4,4.93,5.17,5.239]
 for(let j=0;j<48;j++){
   const a=tau*j/48,b=a+tau/48
   const ball=(t,y,d=0)=>radial(a+t*(b-a),y,yR(y)+d)
   for(let k=1;k<ys.length;k++){
     const y=ys[k-1],Y=ys[k]
     const m=k<3||k>9?(j%3?verdigris:copper):green[(j+Math.floor(k/2))%4]
     globe.face(m,ball(0,y),ball(1,y),ball(1,Y),ball(0,Y))
     if(j%2===0||k<=3||k>=8)strut(lantern,ball(0,y,.025),ball(0,Y,.025),j%6===0?.079:.042,j%6?copperDark:gold,7)
     if(k===3||k===7||k===9){
       strut(lantern,ball(0,y,.04),ball(1,Y,.04),.045,fillet,6)
       strut(lantern,ball(1,y,.04),ball(0,Y,.04),.045,fillet,6)
     }
   }
 }
 globe.close()
 for(const y of ys.slice(0,-1)){
   beading(lantern,Math.abs(y)>2?gold:copperDark,0,y,0,yR(y),Math.abs(y)>2?.078:.047,96,7).rotation.x=PI/2
 }
 // Metalwork on each ray has an open lozenge between its curving edges,
 // a glazed lancet held by a pair of mullions and a finial. Inclining the
 // upper rays leaves a continuous ring of viewing windows below.
 function ray(a,tilt,L){
   const f=group(lantern,a)
   f.rotation.order='YXZ'
   f.rotation.x=tilt
   const D=L-5.04
   const pylons=[[4.86,.65],[5.04,1.26],[5.19,1.3],[5.32,1.12],[5.49,1.065],[5.54,.87]]
   lathe(f,copperDark,pylons,32)
   for(const [y,r] of [[5.16,1.3],[5.51,1.037]])beading(f,fillet,0,y,0,r,.083,32,7).rotation.x=PI/2
   for(let k=0;k<6;k++){
     const h=group(f,k*PI/3)
     strand(h,[[0,5.4,1.11],[0,5.94,1.03],[0,5.1+D*.48,.62],[0,5.1+D*.81,.22],[0,L-.11,.068]],.066,fillet,7)
   }
   // The foot of each hollow ray is bound to the lantern by a
   // scalloped collar. Paired volutes support an inset strip of glass.
   wrap(f,beaten,96,10,(a,t)=>{
     const r=1.285-.113*t+.05*sin(PI*t)*cos(12*a)
     return [sin(a)*r,5.174+t*.22,cos(a)*r]
   })
   for(let k=0;k<6;k++){
     const p=group(f,(k+.5)*PI/3)
     const plate=group(p,0,1.243)
     plate.position.y=5.258
     for(let j=0;j<2;j++){
       const s=j?1:-1
       strand(plate,[[s*.394,-.013,-.048],[s*.278,.011,-.019],[s*.231,.075,.028],[s*.146,.123,.047],[0,.079,.05]],.026,fillet,6)
       strand(p,[[0,5.452,1.045],[s*.087,5.543,1.101],[s*.239,5.625,1.053],[s*.265,5.82,.968],[s*.181,5.904,.952],[s*.088,5.88,.968],[s*.098,5.788,1.003],[s*.163,5.787,.998]],.023,gold,7)
       sphere(p,s*.161,5.795,.999,.041,verdigris,10)
     }
     const boss=sphere(plate,0,.044,.057,.124,fillet,12)
     boss.scale.set(1,.89,.76)
     const g=sphere(plate,0,.045,.13,.075,verdigris,14)
     g.scale.set(1,1,.62)
     strand(p,[[0,5.91,1.09],[0,6.03,1.067],[0,6.24,1.019],[0,6.53,.962]],.028,copperDark,7)
   }
   const {face,close}=shell(f)
   const sections=[[5.35,1.09],[5.94,1.03],[5.1+D*.48,.62],[5.1+D*.81,.22],[L-.11,.068]]
   for(let k=0;k<6;k++){
     const a=k*PI/3
     const point=(j,u,o=0)=>radial(a+u*PI/3,sections[j][0],sections[j][1]*(1+o))
     for(let j=0;j<4;j++){
       const A=point(j,0),B=point(j,1),C=point(j+1,1),E=point(j+1,0)
       const p=point(j,.5,.037),q=point(j+1,.5,.037)
       face(j===0||j===3?gold:green[0],A,p,q,E)
       face(j===0||j===3?beaten:green[2],p,B,C,q)
       strut(f,p,q,.044,gold,6)
     }
   }
   close()
   lathe(f,gold,[[L-.31,.12],[L-.22,.166],[L-.149,.15],[L,.022],[L,0]],18)
 }
 ray(0,0,10.96)
 for(let j=0;j<4;j++){
   ray(PI/4+j*PI/2,PI/2,10.71)
   ray(j*PI/2,.825,10.87)
   ray(j*PI/2,2.29,10.12)
 }
 return root
}
