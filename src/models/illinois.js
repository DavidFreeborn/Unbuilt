// The Illinois, 1956. Use 528 ten-foot storeys, plus the 400-foot
// aerial labelled in the perspective of the five-storey podium.
import * as T from 'three'
import {studio,tau} from './monumental.js'

export function build({mat}){
 const {root,group,mesh,cylinder,box,gate,paint}=studio(mat)
 const copper=paint(0x946838,'bronze'),pale=paint(0xd3b881,'metal')
 const shadow=paint(0x393b3c,'iron'),saffron=paint(0xd6a661,'gold')
 const glass=[0x486473,0x526b73,0x506570,0x536975].map(hex=>paint(hex,'glass'))
 const trim=paint(0xbc9865,'metal'),concrete=paint(0xaaa69e,'concrete')
 const floor=3.048, roof=528*floor
 const joint=paint(0x746e60,'iron'),silver=paint(0xb7b1a3,'metal')
 const paving=paint(0xb2a893,'granite'),facia=paint(0x967141,'bronze')
 function strut(g,a,b,width,depth,m){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a))
   const p=box(g,...a,width,v.length(),depth,m)
   p.position.addScaledVector(v,.5)
   p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 }
 // The triangular plan contracts in stages at the service terraces.
 const levels=[[5,79],[100,68],[200,54],[300,41],[400,28],[500,13.1],[528,5.8]]
  for(let j=1;j<levels.length;j++){
    const [start,r0]=levels[j-1],[end,r1]=levels[j]
    const radius=i=>r0+(r1-r0)*(i-start)/(end-start)
    for(let i=start;i<end;i++){
       const r=radius(i), t=radius(i+1), service=i===end-1
       cylinder(root,0,(i+.5)*floor,0,r,floor,glass[(i*7+Math.floor(i/5))%4],3,t)
       // Window walls sit well behind the projecting gold parapets.
       cylinder(root,0,(i+.86)*floor,0,t+(service?4.2:2.4),service?.84:.57,service?copper:trim,3)
       cylinder(root,0,(i+.951)*floor,0,t+(service?4.36:2.58),.154,saffron,3)
       cylinder(root,0,(i+.747)*floor,0,t+(service?4.2:2.32),.14,shadow,3)
       cylinder(root,0,(i+.14)*floor,0,r+.32,.114,pale,3)
       if(service)cylinder(root,0,(i+.16)*floor,0,r+3,.38,saffron,3)
       for(let k=0;k<3;k++){
          const face=group(root,(k+.5)*tau/3),z=t*.5+1.22,w=t*1.71
          box(face,0,(i+.827)*floor,z,w,.062,.14,facia)
          box(face,0,(i+.777)*floor,z,w,.055,.14,pale)
          box(face,0,(i+.189)*floor,.5*r+.18,w,.091,.12,joint)
          if(i%5===0)for(let u=-1;u<=1;u++){
            box(face,w*.31*u,(i+.857)*floor,z+.043,.13,.52,.17,saffron)
          }
       }
    }
    for(let k=0;k<3;k++){
      const wing=group(root,k*tau/3),face=group(root,(k+.5)*tau/3)
      const count=Math.ceil(r0*.862/2.53)
      for(let i=-count;i<=count;i++){
         const point=(n,r)=>[i*.851*r/count,n*floor,.5*r+.14]
         strut(face,point(start,r0),point(end,r1),i%4?.13:.26,i%4?.31:.68,i%4?trim:pale)
         if(i%4===0)strut(face,[i*.851*r0/count,start*floor,.5*r0+.506],[i*.851*r1/count,end*floor,.5*r1+.506],.093,.153,facia)
      }
      // A separate upright lift group emerges through each raked face.
      // 19 + 19 + 18 enclosures, divided between five service zones.
      if(j<6){
        const liftCount=[0,k===2?5:6,5,4,2,2][j]
        const width=liftCount*2.61,front=.5*r1+4.38
        const lo=floor*start,hi=floor*end
        box(face,0,.5*(hi+lo),front-3,width,hi-lo,6,shadow)
        for(let l=0;l<liftCount;l++){
          const u=(l-(liftCount-1)/2)*2.61
          box(face,u,.5*(hi+lo),front-.45,2.48,hi-lo,1.36,copper)
          for(const s of [-1,1]){
            box(face,u+s*1.03,.5*(hi+lo),front+.39,.28,hi-lo,.52,pale)
            box(face,u+s*.65,.5*(hi+lo),front+.31,.19,hi-lo,.22,saffron)
          }
          box(face,u,hi+.31,front-.17,2.52,.71,1.62,trim)
        }
        for(let i=start;i<end;i+=2){
          const y=i*floor
          box(face,0,y,front+.62,width,.22,.26,trim)
          box(face,0,y-.218,front+.478,width+.23,.1,.51,joint)
          for(const s of [-1,1])box(face,s*width/2,y,front-2.01,.28,.21,5.11,copper)
        }
        box(face,0,hi+.76,front-2.22,width+1.34,.24,6.3,pale)
        box(face,0,hi+.98,front-2.31,width+.86,.19,5.82,copper)
      }
      // The three corner ribs are deeper than the façade mullions.
      for(const side of [-1,1]){
         const at=(i,r)=>[side*r*.053,i*floor,r*.95+1.6]
         strut(wing,at(start,r0),at(end,r1),.84,3,pale)
      }
      strut(wing,[0,start*floor,r0+1.8],[0,end*floor,r1+1.8],1.8,4.8,copper)
      for(const s of [-1,1])strut(wing,[s*.83,start*floor,r0+4.16],[s*.83,end*floor,r1+4.16],.26,.35,saffron)
      if(j<6){
        const y=end*floor
        box(wing,0,y-1,r1+3,5,2,13,shadow)
        box(wing,0,y-.25,r1+3.5,6,.55,14,saffron)
        strut(wing,[0,y-32,r1+4],[0,y-.75,r1+10],.8,.9,copper)
      }
    }
 }
 for(let k=0;k<3;k++){
   const wing=group(root,k*tau/3)
   // One continuous slab for all wings. Their tapered edges intersect
   // on each bisector, avoiding three coplanar roof surfaces at the core.
   function plate(y,h,length,w,end,m){
      if(k)return
      const shape=new T.Shape()
      const Z=w/(Math.sqrt(3)+(w-end)/length)
      for(let j=0;j<3;j++){
        const a=tau*j/3,c=Math.cos(a),s=Math.sin(a)
        for(const [x,z] of [[-Z*Math.sqrt(3),Z],[-end,length],[end,length]]){
          const X=x*c+z*s,Y=x*s-z*c
          if(!j&&z===Z)shape.moveTo(X,Y)
          else shape.lineTo(X,Y)
        }
      }
      shape.closePath()
      const slab=mesh(root,new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),m,0,y,0)
      slab.rotation.x=-Math.PI/2
   }
   for(let i=0;i<5;i++){
      const l=184-i*7,y=i*floor
      plate(y,2.77,l-4,58,15,i?glass[0]:glass[2])
      plate(y,.18,l-3.8,58.5,15.31,shadow)
      plate(y+2.72,.328,l,62,17,pale)
      plate(y+3.039,.051,l-.3,61.72,16.95,paving)
      const deck=y+floor
      // Keep the rail against the edge of the deck it protects, and
      // continue it around the inclined sides back to the re-entrant.
      const L=l-.59
      const at=z=>61.41-44.78*z/L
      const crossing=61.41/(Math.sqrt(3)+44.78/L)
      for(const sign of [-1,1]){
        for(const [h,t,d,m] of [[.157,.13,.15,facia],[.66,.072,.09,trim],[1.12,.122,.13,pale]]){
          strut(wing,[sign*at(crossing),deck+h,crossing],[sign*at(L),deck+h,L],t,d,m)
          if(sign===1)box(wing,0,deck+h,L,at(L)*2,t,d,m)
        }
        const n=Math.round((L-crossing)/1.74)
        for(let j=0;j<n;j++){
          const z=L-(L-crossing)*j/n
          box(wing,sign*at(z),deck+.58,z,.082,1.12,.096,copper)
        }
      }
      for(let j=-9;j<=9;j++)box(wing,at(L)*j/10,deck+.58,L,.083,1.12,.096,copper)
      if(i===4){
        // Shallow joints and long bronze cover strips follow the podium.
        for(let j=0;j<38;j++){
          const z=39+3*j
          box(wing,0,deck+.044,z,2*at(z),.021,.089,joint)
        }
        for(const s of [-1,1]){
          for(const x of [7.28,13.74])box(wing,s*x,deck+.055,115,.128,.059,78,copper)
          box(wing,s*3.18,deck+.32,106.21,5.05,.61,7.81,concrete)
          box(wing,s*3.18,deck+.69,106.21,4.92,.18,7.63,joint)
          box(wing,s*3.18,deck+.85,106.21,4.74,.19,7.46,pale)
          for(let n=-2;n<=2;n++)for(const q of [-1,1]){
             cylinder(wing,s*3.18+q*1.92,deck+.99,106.21+n*1.43,.12,.27,joint,6)
          }
        }
      }
      plate(y+2.46,.25,l-.1,62,17,copper)
      plate(y+2.29,.17,l-.27,61.91,16.77,shadow)
      for(const sign of [-1,1]){
         for(let n=1;n<=57;n++){
            const t=n/57
            box(wing,sign*(58-43*t),y+1.29,(l-4)*t,n%4?.19:.43,2.53,n%4?.29:.55,trim)
            box(wing,sign*(58.23-43*t),y+2.19,(l-4)*t,.24,.22,1.78,shadow)
         }
         for(let b=0;b<3;b++)strut(wing,[sign*58.14,y+1.48+b*.29,0],[sign*15.15,y+1.48+b*.29,l-4],.094,.12,trim)
      }
      if(i===0){
         for(let j=-3;j<=3;j++)gate(wing,j*3.92,.02,l-3.61,3.28,2.25,glass[2],saffron,shadow,1)
         box(wing,0,2.57,l-1.43,31.42,.39,5.36,trim)
         box(wing,0,2.35,l-.84,30.88,.14,4.29,copper)
         for(const s of [-1,1]){
           box(wing,s*14.27,1.18,l-1.12,.49,2.36,.53,concrete)
           box(wing,s*14.27,.24,l-1.12,.73,.48,.76,joint)
           box(wing,s*14.27,2.19,l-1.12,.76,.21,.71,pale)
         }
         for(let j=-6;j<=6;j++)box(wing,2.25*j,2.27,l-.76,.137,.16,3.73,pale)
         for(let j=-3;j<=3;j++)box(wing,3.92*j,2.18,l-.17,2.07,.087,.21,silver)
         box(wing,0,.075,l-.66,32.63,.15,6.27,paving)
         box(wing,0,.05,l+2.89,33.36,.10,.91,concrete)
      }else{
         for(let n=-8;n<=8;n++)box(wing,n*1.84,y+1.25,l-3.92,.149,2.5,.35,pale)
         for(let j=1;j<3;j++)box(wing,0,y+j*.89,l-3.86,30,.13,.21,copper)
         box(wing,0,y+.32,l-3.81,30,.085,.15,copper)
      }
   }
   for(const s of [-1,1]){
      strut(wing,[s*2.771,15.36,106.59],[s*1.1,122,74.7],3.1,4.3,pale)
      strut(wing,[s*2.771,15.36,107.59],[s*1.1,122,75.7],1.3,4.6,copper)
   }
 }
 cylinder(root,0,7.56,0,76,15.11,shadow,3)
 cylinder(root,0,roof+14,0,3.8,28,copper,9,2.05)
 cylinder(root,0,roof+73.96,0,2.05,95.92,trim,9,.34)
 for(let j=0;j<10;j++)cylinder(root,0,roof+6+j*11,0,4-j*.29,.94,copper,9)
 for(let k=0;k<3;k++){
   const g=group(root,tau*k/3)
   for(let j=0;j<14;j++){
     const r=3.13-j*.19
     strut(g,[-.77,roof+j*8.2+3,r],[.77,roof+j*8.2+10,r-.24],.14,.14,shadow)
   }
 }
 return root
}
