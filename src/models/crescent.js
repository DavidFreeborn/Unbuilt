import {lampBearer} from './lamp.js'
import * as T from 'three'
import {studio,PI,tau,radial,cos,sin,arc} from './modernism.js'

// Wright, Architectural Forum, May 1958. The two circles on the plan are
// offset along the stage axis. The proscenium runs between them. Section
// taken from the main pool. Excludes the free-standing mast and car park.
export function build({mat}){
 const w=studio(mat,1957)
 const {root,group,box,mesh,paint,cylinder,shell,strut,panel,glazing,rail,bronze,steel,glass,deep,rand,strand}=w
 const sandstone=paint(0xcab699,'ashlar'),limestone=paint(0xe3d1b2,'limestone')
 const ivory=paint(0xf0dec0,'plaster'),gold=paint(0xd2a451,'gilt'),brass=paint(0xaa814d,'bronze')
 const copper=paint(0x806147,'copper'),tile=paint(0x4b6962,'roof'),teal=paint(0x526760,'metal')
 const clay=paint(0xae7458,'brick'),black=paint(0x343535,'metal')
 const disc=(g,r,y,h,m,R=r)=>cylinder(g,0,y+h/2,0,r,h,m,168,R)
 const ring=(g,r,y,t,m,n=100)=>mesh(g,new T.TorusGeometry(r,t,7,n),m,0,y,0).rotation.x=PI/2
 const bead=(g,x,y,z,r,m)=>mesh(g,new T.SphereGeometry(r,r>.4?14:8,r>.4?10:6),m,x,y,z)
 const hall=group(root,0,13)
 const stage=group(root,0,-32)
 const centre=x=>43-39*(x/86)**2
 const depth=x=>-.003*(x-40)**2
 const hallZ=hall.position.z,archZ=-2
 // The two lower chords strike neighbouring facets of the curved foyer.
 // Intersect their actual centre lines with each bay. The oblique cut of
 // a round member is an ellipse. Form its sleeve along that same tangent.
 function archSocket(f,a,z,width,hi,k){
   const sign=Math.sign(sin(a)),offset=x=>archZ-hallZ+depth(x)+k*.918
   let x=32
   for(let i=0;i<8;i++)x=(z-offset(x)*cos(a))/Math.abs(sin(a))
   const u=sign*x*cos(a)-offset(x)*sin(a),v=centre(x)-5.24
   const dz=-.006*(x-40),normal=sign*sin(a)+dz*cos(a)
   const du=(sign*cos(a)-dz*sin(a))/normal,dv=-78*x/86**2/normal
   const h=(hi-16.13-.106)/5,lo=hi-h,side=Math.sign(u)
   glazing(f,0,(lo+16.13)/2,z,width,lo-16.13,4,4,bronze,glass,.106,.21)
   // A wider opaque panel on the thrust side replaces the cut transom.
   const joint=side*(Math.abs(u)-.96),near=-side*width/2
   glazing(f,(near+joint)/2,(hi+lo)/2,z,Math.abs(joint-near),h,3,1,bronze,glass,.106,.21)
   const left=Math.min(joint,side*width/2),right=Math.max(joint,side*width/2)
   const point=(t,r,d)=>{
     const c=cos(t),s=sin(t),scale=Math.sqrt(1+du*du)
     return [u+d*du+r*c*scale,v+d*dv+r*(du*dv*c+Math.sqrt(1+du*du+dv*dv)*s)/scale,d]
   }
   const plate=new T.Shape()
   plate.moveTo(left,lo)
   plate.lineTo(right,lo);plate.lineTo(right,hi);plate.lineTo(left,hi);plate.closePath()
   const hole=new T.Path()
   for(let i=0;i<48;i++){
     const [x,y]=point(i*tau/48,.406,0)
     if(i===0)hole.moveTo(x,y)
     else hole.lineTo(x,y)
   }
   hole.closePath();plate.holes.push(hole)
   mesh(f,new T.ExtrudeGeometry(plate,{depth:.094,bevelEnabled:false}),teal,0,0,z-.047)
   for(const end of [left+.048,right-.048])box(f,end,(lo+hi)/2,z+.032,.096,h,.16,bronze)
   for(const y of [lo+.043,hi-.044])box(f,(left+right)/2,y,z+.026,right-left-.17,.086,.14,bronze)
   const socket=group(f,0,z),band=shell(socket)
   const profile=[[.276,-.09],[.475,-.09],[.475,.084],[.44,.124],[.393,.124],[.37,.22],[.275,.22]]
   for(let i=0;i<48;i++)for(let j=0;j<profile.length-1;j++){
     const P=(t,n)=>point(t*tau/48,...profile[n])
     band.face(j===2||j===5?brass:bronze,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1))
   }
   band.close()
   for(const t of [.125,.375,.625,.875]){
     const [x,y]=point(t*tau,.59,0)
     bead(socket,x,y,.052,.054,brass)
   }
 }
 // The stone podium carries the glass foyer behind a continuous arcade.
 for(const [g,r,hi,n] of [[hall,42,34.4,36],[stage,27,31.4,24]]){
   disc(g,r+1,0,g===hall?1.32:1.27,sandstone)
   disc(g,r,.96,14.9,sandstone,r-.42)
   for(const [y,m,h,extra] of [[2.1,copper,.22,.1],[14.46,limestone,.76,.18],[15.22,bronze,.38,.48],[15.6,limestone,.53,.85]]){
     disc(g,r+extra,g===hall?y:y-.031,h,m)
   }
   disc(g,r-7.21,16.13,hi-16,black)
   const bay=tau/n,axis=r-1.25,w=2*axis*Math.tan(bay*.5)
   for(let j=0;j<n;j++){
     const a=j*bay
     if((g===hall&&cos(a)<-.78)||(g===stage&&cos(a)>.50))continue
     const f=group(g,a)
     const gWidth=2*(r-6.52)*Math.tan(bay/2)
     const bayNumber=Math.min(j,n-j)
     if(g===hall&&(bayNumber===11||bayNumber===12)){
       archSocket(f,a,r-6.52,gWidth-.061,hi,bayNumber===11?1:-1)
     }else glazing(f,0,(hi+16.13)/2,r-6.52,gWidth-.061,hi-16.13,4,5,bronze,glass,.106,.21)
     box(f,-gWidth/2,(hi+16.13)/2,r-6.5,.145,hi-16.13,.25,brass)
     for(const x of [-2.1,0,2.1]){
       if(g===hall&&Math.abs(sin(a))<.26&&cos(a)>0){
         glazing(f,x,17.93,r-6.23,2.07,3.6,2,1,brass,deep,.1,.25)
         box(f,x+.18,17.85,r-6.01,.05,1,.1,gold)
         for(const v of [17.48,18.21])box(f,x+.18,v,r-6.14,.046,.041,.187,gold)
       }
     }
     if((cos(a)<.95||g!==hall)&&!(g===stage&&cos(a)<-.95))rail(f,0,16.13,r+.24,2*(r+.24)*Math.tan(bay/2),1.06,bronze)
     const rise=3.48,y=hi-rise
     for(const [radius,b,t,m,R] of [[.57,16.13,.23,limestone,.57],[.45,16.36,.47,copper,.34],[.29,16.83,y-16.83,limestone,.32],[.32,y-.25,.48,bronze,.48],[.54,y+.23,.29,limestone,.54]]){
       cylinder(f,-w/2,b+t/2,axis,radius,t,m,32,R)
     }
     const profile=arc(32,t=>[-w/2+w*t,y+(rise-.4)*(1-(2*t-1)**2)])
     panel(f,0,0,axis-.49,[...profile,[w/2,hi+.5],[-w/2,hi+.5]],.98,limestone,0)
     strand(f,profile.map(([x,v])=>[x,v+.035,axis+.47]),.104,brass)
     for(let i=0;i<3;i++){
       const angle=PI*i*2/3
       bead(f,-w/2+.38*cos(angle),hi-1.21+.38*sin(angle),axis+.5,.16,gold)
     }
     box(f,0,hi-.12,axis,w,.15,1.25,copper)
     if(j%3===0){
       cylinder(f,-w/2,hi+1.58,axis,.31,3.4,copper,10,.04)
       bead(f,-w/2,hi+3.34,axis,.12,gold)
     }
     if(g===stage||Math.abs(sin(a))>.3){
       box(f,0,11.13,r-.1,w*.89,1.49,.19,bronze)
       glazing(f,0,11.11,r+.01,w*.84,1.23,5,1,brass,deep,.064,.11)
     }
   }
   disc(g,r+.26,hi,.72,limestone)
   disc(g,r+.71,hi+.72,.29,brass)
   disc(g,r+.23,hi+1.01,.21,copper)
   ring(g,r+.29,hi+1.37,.17,limestone)
 }
 disc(stage,25,32.53,2.2,clay)
 disc(stage,25.2,34.73,.53,copper)
 disc(stage,24,35.26,2.25,tile,9)
 disc(stage,9,37.51,1.52,deep)
 disc(stage,9.35,39.03,.42,copper)
 disc(stage,8.85,39.45,.78,teal,.1)
 for(let i=0;i<36;i++){
   const f=group(stage,tau*i/36)
   box(f,0,38.26,9.06,.11,1.6,.2,brass)
   strut(f,[0,35.3,24],[0,37.6,9],.067,copper)
 }
 // Raised approach spanning the short distance from the omitted car park.
 box(hall,0,7.86,47.96,17,15.72,19.5,sandstone)
 box(hall,0,15.92,50.24,17.6,.398,15.58,limestone)
 for(let i=0;i<88;i++){
   const h=16.088*(i+1)/88
   box(hall,0,h/2,90.52-i*.375,22-i*.05,h,.38,limestone)
 }
 for(const s of [-1,1]){
   rail(group(hall,PI/2,49.98,8.49*s),0,16.13,0,15.94,1,bronze)
   const ramp=group(hall,0,90.7,0)
   ramp.rotation.x=Math.atan(16.13/33)
   const r=group(ramp,s*.066)
   box(r,s*10.75,.87,-18.68,.4,1.08,36.6,limestone)
   box(r,s*10.75,1.46,-18.68,.43,.18,36.6,copper)
   for(let i=0;i<6;i++){
     box(r,s*10.75,1.01,-2.7-i*6.1,.63,1.58,.62,sandstone)
     box(r,s*10.75,1.84,-2.7-i*6.1,.75,.12,.73,bronze)
   }
 }
 // A shallow dome with standing seams. The crown is an open framework of
 // diminishing circles as in the watercolour, not a second columned gazebo.
 const {face,close}=shell(hall)
 const dome=(a,t)=>radial(a,35.62+15.9*(1-(1-t)**1.8),40.12-25*t)
 for(let i=0;i<144;i++){
   const a=tau*i/144,b=tau*(i+1)/144
   const color=paint([0xd1bf9f,0xd6c5a6,0xd3c3a5,0xd1bfa2][Math.floor(rand()*4)],'roof')
   for(let j=0;j<14;j++){
     const t=j/14,u=(j+1)/14
     face(color,dome(a,t),dome(b,t),dome(b,u),dome(a,u))
   }
   strand(hall,arc(9,t=>dome(a,t)),i%3===0?.086:.047,i%3===0?brass:bronze,4)
 }
 close()
 disc(hall,18.81,51.09,.64,bronze)
 disc(hall,17.3,51.73,.64,brass)
 disc(hall,16.7,52.37,.18,limestone)
 const hoop=(g,x,y,r,z,w,m,n=44)=>mesh(g,new T.TorusGeometry(r,w,7,n),m,x,y,z)
 for(const [r,y,R,n] of [[25,48.34,4.93,16],[15,57.79,6.34,8],[10,67.3,3.99,8],[6.7,73.29,2.62,8],[4.2,77.88,1.65,8]]){
   for(let j=0;j<n;j++){
     const f=group(hall,j*tau/n)
     const l=group(f,0,r)
     l.position.y=y
     l.rotation.x=-.45
     hoop(l,0,0,R,0,.42,copper)
     hoop(l,0,0,R-.52,0,.17,gold)
     if(r===15){
       hoop(l,0,0,R-.24,.33,.047,brass,88)
       hoop(l,0,0,R+.24,.33,.047,brass,88)
       for(let k=0;k<8;k++){
         const a=k*PI/4
         hoop(l,R*cos(a),R*sin(a),.239,.432,.046,gold,21)
         cylinder(l,R*cos(a),R*sin(a),.412,.266,.082,bronze,24).rotation.x=PI/2
       }
     }
     for(let k=0;k<8;k++){
       const a=k*PI/4
       bead(l,R*cos(a),R*sin(a),.38,.17,brass)
     }
   }
 }
 const crownPath=[[30,44],[24,48.6],[18.91,52.8],[14.3,57.6],[11.5,63.9],[8.6,70],[5.3,76],[3.75,80],[1.02,89],[.18,99.7]]
 for(let i=0;i<8;i++)strand(hall,crownPath.map(([r,y])=>radial((i+.5)*PI/4,y,r)),.43,copper,7)
 for(const [r,y] of [[20,52.1],[12,63.7],[8,70.6],[4.18,79.6],[2.56,83],[1.6,86]])ring(hall,r,y,.24,gold)
 disc(hall,2.83,81,9,bronze,.83)
 disc(hall,.84,90,11,gold,.045)
 // Gilded figure with lamp in the great middle roundel.
 lampBearer(w,hall)
 // Two open wings. Brass relief panels descend along the curved lower
 // flanges, emerging below the top of the arcade on either side of it.
 const span=group(root,0,archZ)
 for(const s of [-1,1]){
   const wing=group(span)
   wing.scale.x=s
   for(const side of [-1,1]){
     for(const k of [-1,1])strand(wing,arc(48,t=>{
       const x=19+65.1*t
       return [x,Math.max(1.06,centre(x)+side*5.24),depth(x)+k*.918]
     }),.34,copper)
   }
   for(let j=0;j<5;j++){
     const x=40+j*10.22,y=centre(x),z=depth(x),f=group(wing,.006*(x-40),z,x)
     f.position.y=y
     for(const k of [-1,1]){
       hoop(f,0,0,4.98,1.33*k,.46,limestone)
       hoop(f,0,0,4.39,1.33*k,.19,brass)
       hoop(f,0,0,3.95,1.33*k,.16,bronze)
       const med=group(f,k===1?0:PI,k*1.32)
       cylinder(med,0,0,-.2,3.93,.47,black,44).rotation.x=PI/2
       // Abstract relief on the bronze discs, leaving the narrative open.
       for(let n=0;n<8;n++){
         const leaf=group(med)
         leaf.rotation.z=n*PI/4+j*.29
         // Fluted leaves and chased outlines wrap a common bronze boss.
         // Two levels of relief fill the spandrels between the larger leaves.
         const emboss=(part,y,h,b,m,z)=>{
           const pos=[],idx=[],rows=12,columns=10
           for(let row=0;row<=rows;row++)for(let i=0;i<=columns;i++){
             const t=row/rows,u=2*i/columns-1
             const r=.018+.981*sin(PI*t)**.71
             const d=.12*(1-u*u)+.056*cos(u*PI*3)+.042*cos(u*PI*2)
             pos.push(u*b*r,y+t*h,z+.165*r+r*d-.28*Math.abs(u)**8)
             const p=row*(columns+1)+i
             if(i&&row)idx.push(p-2-columns,p-1-columns,p,p-2-columns,p,p-1)
           }
           const geom=new T.BufferGeometry()
           geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
           geom.setIndex(idx)
           geom.computeVertexNormals()
           mesh(part,geom,m,0,0,0)
         }
         const small=group(leaf)
         small.rotation.z=PI/8
         emboss(small,1.72,1.97,.41,bronze,.023)
         emboss(leaf,.78,2.86,.684,n%2===0?brass:teal,.079)
         for(const s of [-1,1]){
           const p=arc(9,t=>[s*.628*sin(PI*t)**.71, .78+2.86*t,.064+.12*sin(PI*t)])
           strand(leaf,p,.047,gold,5)
         }
         bead(leaf,0,2.1,.465,.184,gold)
         bead(small,0,2.62,.36,.124,brass)
       }
       hoop(med,0,0,.83,.23,.17,brass,22)
       bead(med,0,0,.19,.54,bronze)
       hoop(med,0,0,.54,.38,.072,gold,26)
       for(let i=0;i<12;i++)bead(med,.676*sin(i*PI/6),.676*cos(i*PI/6),.325,.11,gold)
     }
     for(let k=0;k<10;k++){
       const a=k*tau/10
       strut(f,[4.97*cos(a),4.97*sin(a),-1.3],[4.97*cos(a),4.97*sin(a),1.3],.18,copper)
     }
   }
   for(let i=0;i<5;i++){
     box(wing,82,.3+i*.58,-5.8,16.4-.74*i,.6,10.7-i*1.18,i%2?sandstone:limestone)
     box(wing,38+i*3,1.44*(5-i),-3,8,2.88*(5-i),12,sandstone)
     box(wing,38+i*3,2.88*(5-i),-3,8.3,.21,12.35,brass)
   }
 }
 return root
}
