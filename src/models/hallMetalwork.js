import * as T from 'three'
import {casting} from './ornament.js'
const {PI,sin,cos,sqrt}=Math,tau=2*PI

// Form each pan and the four folded edges from the same corner vertices.
// The meridians are shared by adjoining runs. Coordinates use the centre
// of curvature of the dome as the datum, not texture space.
export function copperShell(w,{copper,seam,rim}){
 const {mesh,root,rand}=w
 const R=143,rise=158,top=Math.acos(23/R),count=96,rows=44,panels=3
 const da=tau/count,db=top/rows
 const pos=[],rgb=[],idx=[],norm=[]
 const tone=(m,t=1,a=1,b=1)=>[m.color.r*t,m.color.g*t*a,m.color.b*t*b]
 const edge=tone(rim,.91),lit=tone(seam,.93)
 const vector=(a,b)=>[sin(a)*cos(b),sin(b),cos(a)*cos(b)]
 function vertex(a,b,h,t,m,du=0,dv=0){
   const [x,y,z]=vector(a,b)
   const base=Math.atan2(R*y,rise*cos(b))
   const n=vector(a,base)
   pos.push(R*x+h*n[0],110+rise*y+h*n[1],R*z+h*n[2])
   norm.push(...vector(a+du/Math.max(.28,cos(b)),base+dv))
   rgb.push(...m)
 }
 const quad=(a,b,c,d,m)=>{
   const i=pos.length/3
   for(const [u,v,h,t,du,dv] of [a,b,c,d])vertex(u,v,h,t,m||t,du,dv)
   idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const knot=(k,j)=>k*da/panels+(k%panels?(j%2?.149:-.149)*da/panels:0)
 for(let j=0;j<rows;j++)for(let k=0;k<count*panels;k++){
   const lo=db*j,hi=lo+db
   // Constant panel edge positions within each course. The two-sided
   // tuck under the next course hides the slight change in seam spacing.
   const left=knot(k,j),right=knot(k+1,j)
   const e=Math.min(.00145,.049/(R*cos(hi))),x=left+e,z=right-e
   const r=rand(),patina=.881+.194*r
   const m=tone(copper,patina,.951+.091*rand(),.947+.089*rand())
   const l=tone(copper,patina*.87,.949+.101*r,.988)
   const h=.042+.029*rand(),drain=-.011
   // A shallow upstand on the inner edge and a folded lower lip shed
   // water onto the next pan. Each lip has distinct face normals.
   const A=[left,lo,drain],B=[right,lo,drain],C=[right,hi,drain],D=[left,hi,drain]
   const a=[x,lo+.00051,h,m,.018,.012],b=[z,lo+.00051,h,m,-.015,.008]
   const c=[z,hi-.00044,.031,l,-.006,-.012],d=[x,hi-.00044,.031,l,.009,-.009]
   quad(a,b,c,d)
   const normal=(A,u,v)=>[...A.slice(0,3),null,u,v]
   const fold=(a,b,c,d,u,v,m)=>quad(...[a,b,c,d].map(p=>normal(p,u,v)),m)
   fold(A,B,b,a,0,-.64,edge)
   fold(B,C,c,b,.78,0,lit)
   fold(C,D,d,c,0,.499,lit)
   fold(D,A,a,d,-.79,0,edge)
 }
 // A continuous underlap below each transverse seam closes the small
 // steps between two courses with differing widths of the starter pan.
 for(let j=1;j<rows;j++)for(let k=0;k<count*panels;k++){
   const a=da*k/panels,b=da*(k+1)/panels,y=db*j
   quad([a,y-.00052,-.049],[b,y-.00052,-.049],[b,y+.00051,-.049],[a,y+.00051,-.049],edge)
 }
 // Broad hollow ribs conceal the longitudinal expansion joints. Sections
 // keep their physical width towards the lantern and narrow at the head.
 for(let k=0;k<count;k++){
   const A=k*da
   for(let j=0;j<rows;j++){
     const p=(i,v)=>{
       const b=(j+v)*db,r=R*cos(b),f=.56+.44*cos(b)
       const profile=[[-.339,-.049,-.67],[-.229,.112,-.84],[-.158,.276,-.72],[-.107,.32,-.26],[.107,.32,.26],[.158,.276,.72],[.229,.112,.84],[.339,-.049,.67]]
       const [x,d,u]=profile[i]
       return [A+x*f/r,b,d*f,null,u,0]
     }
     for(let i=0;i<7;i++){
       const m=i===0||i===6?edge:i===1||i===5?tone(rim):i===3?lit:tone(copper,1.02)
       quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),m)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx)
 mesh(root,g,w.paint(0xffffff,'copper'),0,0,0)
}

// The paired shafts terminate in palm capitals. Each frond has two
// recurved edges, a raised midrib and pairs of angled leaflets, all
// meeting the same cast bell to avoid exposed sheet ends.
export function palmCapital(w,x,z,{light,bronze,metal,gold}){
 const {root,group,lathe,box,grid,paint}=w
 const g=group(root,0,z,x)
 // The full-size mould is fitted between the necking and lintel.
 // The tiny overlap seats the top course in the underside of the beam.
 g.scale.set(.465,.464,.465)
 g.position.y=39.009-60*g.scale.y
 const neck=[[2.885,54.276],[3.025,54.342],[3.113,54.401],[3.156,54.469],
   [3.169,54.531],[3.147,54.604],[3.09,54.678],[2.986,54.709],[2.973,54.776],
   [3.04,54.805],[3.104,54.924],[3.087,54.976],[3.105,55.034]]
 lathe(g,0,0,0,neck,metal,44)
 const profile=t=>3.081+.081*t+.721*Math.max(0,t)**2.06
 lathe(g,0,0,0,Array.from({length:12},(_,j)=>[profile(j/11),54.981+3.895*j/11]),bronze,44)
 for(const [lo,r,h,m] of [[54.746,3.021,.052,gold],[54.94,3.128,.098,metal],[55.036,3.154,.083,gold],[58.707,3.924,.162,metal],[58.865,3.944,.085,gold],[58.949,3.965,.118,bronze]]){
   lathe(g,0,0,0,[[r-.121,lo],[r,lo+.019],[r+.009,lo+h*.47],[r,lo+h-.018],[r-.129,lo+h]],m,44)
 }
 box(g,0,59.149,0,7.943,.218,7.943,light)
 box(g,0,59.349,0,7.781,.209,7.781,light)
 box(g,0,59.717,0,7.958,.563,7.958,light)
 // Each pinna grows out of the centre rib. The foot rises from
 // behind the bell, then folds outwards as it approaches the abacus.
 const amber=paint(0xaa8350,'gilt')
 const oldGold=paint(0x8c673d,'bronze')
 const centre=(a,v,d)=>{
   const r=profile(v)+d
   return [r*sin(a),54.982+3.895*v,r*cos(a)]
 }
 for(let k=0;k<12;k++){
   const angle=tau*k/12
   const shape=t=>sin(PI*t)**.57
   const depth=t=>.102+.083*t+.074*sin(PI*t)
   // The visible midrib is rolled from a narrow channel with a chase
   // either side. Its base turns back into the binding below.
   grid(g,gold,8,8,(u,t,i)=>{
     const x=2*u-1,v=.012+t*.956
     const a=angle+x*(.033-.016*t+.005*sin(PI*t))
     const q=[-.086,.107,.131,.084,.156,.084,.131,.107,-.086][i]
     const d=(depth(v)+q)*Math.min(1,10*t,10*(1-t))-.009
     return centre(a,v,d)
   })
   for(const s of [-1,1]){
     for(let j=0;j<5;j++){
       const base=.026+j*.157
       const span=.193+.022*sin(PI*j/5)
       const proj=(j+1)/5
       const width=.135+.108*sin(.76*PI*proj)
       // A stepped ridge on the upper side casts its own shadow.
       // Points at both ends are tucked into the bronze ground.
       grid(g,(j+k)%2===0?amber:oldGold,5,5,(u,t,i,l)=>{
         u=.5-.5*cos(PI*u)
         const rise=span*shape(u)*(.893+.09*cos(j))
         const spread=width*(.082+.918*u)
         const v=base+.178*u**.79+rise*(t-.385)+.054*sin(u*PI)+.039*proj
         const a=angle+s*(spread-.018*cos(t*PI)*sin(u*PI))
         const wave=sin(u*PI)**.45
         const peak=[-.231,.012,.072,.14,.068,-.231][l]
         const d=depth(v)*(1-.49*u)+peak*wave-.19*u**6
         return centre(a,v,d)
       },s<0)
     }
   }
   // A second, shorter wreath supports the flaring palms between the
   // ribs. The moulded edges of each leaf sink into the neck ring.
   grid(g,metal,8,4,(u,t,i)=>{
     const x=2*u-1,v=.011+.452*t
     const a=angle+PI/12+.137*x*(.076+.924*(1-t)**.78)
     const d=[-.126,.039,.082,.029,.157,.029,.082,.039,-.126][i]
     return centre(a,v,.035+d*shape(t))
   })
   // Inverted scallops return under the upper bead to close each bay.
   grid(g,metal,6,4,(u,t)=>{
     const a=angle+PI/12+.233*(2*u-1)*(.186+.814*t)
     const v=.781+.196*t
     return centre(a,v,.028+sin(PI*u)*sin(PI*t)*.161)
   })
 }
 // A ring of ribbed bronze bosses just above the polished granite.
 grid(g,oldGold,192,3,(u,t)=>{
   const a=u*tau,y=54.351+t*.333
   const r=3.129+.071*sin(PI*t)+.067*(.5+.5*cos(48*a))**.47*sin(PI*t)
   return [r*sin(a),y,r*cos(a)]
 })
 for(const [y,r] of [[54.365,3.182],[54.681,3.174],[58.765,3.948]]){
   lathe(g,0,0,0,[[r-.081,y-.045],[r+.017,y-.04],[r+.04,y],[r+.017,y+.04],[r-.089,y+.045]],gold,44)
 }
}

// A horizontal, stepped silhouette on the lantern, as in the model photo.
// The relief of the feathers and the graticule on the globe are inferred.
export function lanternEagle(w,{metal,bronze,dark}){
 const {group,root,lathe,grid}=w
 const {sweep,egg,loft,wrap,section,beading}=casting(w)
 const bird=group(root)
 bird.position.y=314.646964
 egg(root,metal,0,309.9,0,4.6,4.6,4.6,60)
 for(let j=-2;j<=2;j++){
   const y=j*1.52,r=sqrt(4.6**2-y*y)
   lathe(root,0,309.9,0,[[r-.147,y-.067],[r+.043,y-.043],[r+.043,y+.043],[r-.147,y+.067]],bronze,64)
 }
 for(let i=0;i<12;i++){
   const a=i*tau/12
   grid(root,bronze,4,24,(u,v)=>{
     const b=2.094*(v-.5),r=4.58+.052*sin(PI*u),angle=a+(u-.5)*.021/cos(b)
     return [r*sin(angle)*cos(b),309.9+r*sin(b),r*cos(angle)*cos(b)]
   })
 }
 const edge=w.paint(0x987950,'bronze'),shade=w.paint(0x45392e,'bronze'),polished=w.paint(0x8a7251,'bronze')
 // The casting meets the globe through a short, fluted pedestal.
 lathe(bird,0,0,0,[[2.61,-.951],[2.59,-.866],[2.58,-.744],[2.39,-.642],[2.37,-.592],[2.27,-.523],[2.24,-.44],[2.04,-.231],
   [1.91,-.121],[1.88,.036],[1.96,.118],[2.05,.163],[2.06,.221],[2.12,.244],[2.11,.324],[2.06,.366],[2.01,.426],[1.97,.484],[0,.484]],bronze,80)
 wrap(bird,metal,144,5,(a,t)=>{
   const r=2.284-.312*t+.054*sin(PI*t)*(.5+.5*cos(24*a))**.62
   return [r*sin(a),-.507+.65*t,r*cos(a)]
 })
 for(const [r,y,h] of [[2.55,-.768,.062],[2.273,-.492,.056],[2.106,.315,.056],[2,.476,.035]]){
   beading(bird,polished,0,y,0,r,h,72,6).rotation.x=PI/2
 }
 const body=[[.406,0,-.419,.319,.337],[.933,0,-.331,.697,.501],[1.488,0,-.102,.884,.683],
   [2.016,0,.031,1.098,.883],[2.692,0,.127,1.162,.959],[3.265,0,.212,1.008,.867],
   [3.696,0,.247,.81,.772],[4.018,0,.28,.739,.677],[4.363,0,.269,.623,.55]]
 loft(bird,bronze,body,46,4)
 // Contour feathers fan around the breast and continue over the back.
 // Short rows overlap the shoulders, the longest skirt the flanks.
 for(let row=0;row<7;row++){
   const n=row===0?10:row>4?16:20
   for(let i=0;i<n;i++){
     const a=(i+.5*(row%2))*tau/n
     const upper=.321+.102*row
     const len=.192+.026*cos(2*a+row)
     grid(bird,(row+i)%4?metal:polished,6,6,(u,t)=>{
       const x=u*2-1
       const v=upper-len*(1-t)+.017*x*x
       const [y,c,z,W,D]=section(body,v)
       const b=a+x*(PI*1.45/n)*(.154+.846*sin(PI*t*.854)**.59)
       const d=.061+.075*sin(t*PI)+.041*(1-x*x)-.143*x**6-.113*t**5
       return [(W+d)*sin(b),y+.079*x*x,z+(D+d)*cos(b)]
     })
   }
 }
 // The throat and back of the skull follow a continuous set of oval
 // sections. Eye sockets and the brow turn around the raised cheek.
 const head=group(bird,-1.298,.285)
 const skull=[[3.404,0,-.036,.651,.708],[3.797,0,.025,.725,.721],[4.068,0,.109,.732,.794],
   [4.266,0,.254,.718,.856],[4.496,0,.307,.711,.924],[4.778,0,.308,.669,.867],
   [5.029,0,.253,.545,.721],[5.204,0,.171,.392,.474],[5.309,0,.096,.211,.256],[5.353036,0,.085,.004,.007]]
 loft(head,metal,skull,52,5)
 // Hooked upper mandible. Sections turn along the culmen into the point.
 const bill=[[.715,4.382,.312,.351],[.926,4.445,.357,.356],[1.17,4.505,.314,.332],
   [1.404,4.502,.264,.262],[1.63,4.421,.189,.207],[1.792,4.243,.127,.146],
   [1.824,4.074,.081,.098],[1.786,3.956,.052,.061],[1.684,3.861,.006,.008]]
 wrap(head,polished,28,36,(a,t)=>{
   const [z,y,w,h]=section(bill,t)
   const q=Math.max(0,(t-.421)/.58),b=-q*2.29
   const x=w*sin(a),v=h*cos(a)
   return [x,y+v*cos(b),z-v*sin(b)]
 },true,true)
 sweep(head,bronze,[[0,4.09,.684,.195],[0,4.126,1.049,.207],[0,4.169,1.307,.151],[0,4.204,1.552,.081],[0,4.137,1.699,.008]],22,6)
 for(const sign of [-1,1]){
   const cheek=group(head)
   cheek.scale.x=sign
   sweep(cheek,shade,[[.339,4.296,.906,.021],[.305,4.252,1.144,.031],[.207,4.281,1.408,.021],[.143,4.261,1.57,.009]],9,5)
   egg(cheek,shade,.299,4.582,1.258,.033,.051,.091,14).rotation.x=.19
   sweep(cheek,metal,[[.388,4.813,.936,.028],[.354,4.744,1.086,.077],[.32,4.662,1.234,.037],[.23,4.673,1.32,.006]],10,5)
   const eye=group(cheek,1.087,.89,.536)
   eye.position.y=4.646
   egg(eye,shade,0,0,0,.18,.148,.044,24)
   egg(eye,edge,0,0,.017,.132,.123,.054,24)
   egg(eye,dark,0,-.004,.049,.073,.074,.037,20)
   egg(eye,polished,-.039,.026,.081,.015,.015,.008,10)
   sweep(eye,metal,[[-.156,-.043,-.067,.009],[-.102,-.11,.018,.025],[.014,-.138,.025,.027],[.132,-.092,.024,.028],[.172,-.01,-.024,.012]],9,4)
   sweep(eye,edge,[[-.15,.088,-.02,.02],[-.082,.074,.051,.03],[.016,.091,.054,.029],[.111,.107,.041,.035],[.18,.135,-.013,.017]],11,4)
   sweep(cheek,polished,[[.657,4.846,.448,.026],[.624,4.867,.636,.086],[.568,4.819,.807,.117],[.479,4.767,.953,.102],[.339,4.727,1.147,.041]],18,5)
   sweep(cheek,metal,[[.604,4.65,.737,.021],[.569,4.518,.789,.047],[.501,4.488,.899,.05],[.411,4.514,.985,.012]],12,5)
   for(let j=0;j<9;j++){
     const a=1.131+j*.225
     grid(cheek,j%3?metal:polished,7,9,(u,t)=>{
       const x=2*u-1,v=.303+.409*t-.098*sin(a)+.044*x*x
       const [y,c,z,W,D]=section(skull,v)
       const b=a+.183*x*sin(.23+t*2.63)**.67+.101*sin(PI*t)
       const h=.067+.051*sin(t*PI)-.117*x**4-.137*t**7
       return [(W+h)*sin(b),y+.07*x*x,z+(D+h)*cos(b)]
     })
   }
   const wing=group(bird)
   wing.scale.x=sign
   // Folded hocks and three arched toes. The pointed talons turn into
   // the rim. A fourth toe braces the foot behind the breast.
   sweep(wing,bronze,[[.52,1.756,-.111,.442],[.708,1.235,.147,.323],[.706,.863,.224,.204],[.69,.645,.497,.192]],18,5)
   for(let j=-1;j<=1;j++){
     const d=1-.107*Math.abs(j)
     sweep(wing,metal,[[.689,.726,.337,.119],[.716+.139*j,.658,.652,.139],[.731+.214*j,.589,.856,.114],[.73+.328*j,.603,1.171*d,.101],[.691+.407*j,.626,1.366*d,.073]],14,4,(a,t)=>1+.041*cos(43*t))
     sweep(wing,edge,[[.7+.337*j,.632,1.211*d,.082],[.702+.412*j,.617,1.391*d,.083],[.718+.424*j,.577,1.473*d,.04],[.721+.413*j,.479,1.494*d,.011]],12,4)
   }
   sweep(wing,bronze,[[.641,.803,.231,.118],[.675,.603,-.053,.111],[.673,.537,-.243,.077],[.638,.468,-.348,.016]],11,3)
   spreadWing(w,wing,{bronze,metal,edge,polished,shade})
 }
}

// A primary feather has one closed section passing from the upper vane
// to the lower vane. Its quill is integral with the relieved surface.
function spreadWing(w,g,{bronze,metal,edge,polished,shade}){
 const {sweep,wrap}=casting(w)
 const shoulder=[[.672,3.076,.014,.783],[1.448,3.392,.046,.794],[3.682,3.714,0,.678],
   [6.914,4.056,-.076,.546],[10.813,4.379,-.089,.317],[11.696,4.427,-.048,.259],[12.428,4.015,-.041,.091],[12.79,3.713,-.026,.015]]
 sweep(g,bronze,shoulder,24,6)
 for(let tier=0;tier<4;tier++){
   const n=[15,16,17,19][tier]
   for(let j=0;j<n;j++){
     const t=j/(n-1),start=[1.04,1.307,1.24,1.138][tier]+t*[10.891,10.91,10.467,10.039][tier]
     const y=3.487+1.018*t+.127*sin(PI*t)+.106*tier*(1-t)+.073*(tier-1)
     const length=[2.511-.947*t+.226*sin(PI*t),2.009-.784*t,1.497-.574*t,1.128-.438*t][tier]
     const lean=[.36+1.527*t,.321+1.106*t,.225+.728*t,.138+.428*t][tier]
     const width=[.505,.493,.448,.383][tier]*(1-.139*t)
     const scale=sqrt(lean*lean+length*length)
     for(const side of (tier?[1,-1]:[1])){
       const material=[metal,bronze,polished,metal][tier]
       const surface=(a,t0)=>{
         const v=.5-.5*cos(t0*PI)
         const u=sin(a),q=cos(a)
         const R=width*(.017+.983*sin(PI*(.004+.996*v))**.426)*(1-.124*v)
         const h=R*u
         const x=start+lean*v+h*length/scale-.136*sin(PI*v)
         const Y=y+.064*sin(PI*v)-length*v+.67*h*lean/scale+.029*tier*(1-t)
         const line=.081*Math.exp(-78*u*u)
         const d=(.068+line+.019*cos(5*u))*q
         let z=tier?(.442+.179*tier-.448*t)*(.352+.657*(1-(1-v)**2)):.036*t
         if(tier===3){
           const top=.442-.352*t
           z=top+(.592-.104*t)*(1-(1-v)**3)
         }
         return [x,Y,side*(z+d*Math.pow(R/width,.45))]
       }
       wrap(g,material,tier===0?20:14,tier===0?18:14,surface,side>0,true)
       for(const face of tier===0?[0,PI]:[0]){
         const profile=Array.from({length:9},(_,k)=>[...surface(face,k/8),.029-.00297*k])
         sweep(g,edge,profile,6,1)
       }
     }
   }
 }
}
