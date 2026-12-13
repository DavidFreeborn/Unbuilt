// Kéré Architecture. Dimensions calibrated against the two sections.
// The ridge is offset in both axes. Each public tread has a real soffit.
import * as T from 'three'
import {workshop} from './workshop.js'
export function build({mat}){
 const {root,mesh,box,cylinder,rand}=workshop(mat,194)
 const clay=mat('concrete',0xbf8860),core=mat('concrete',0xa16449),slab=mat('stone',0xe3c7a4),pale=mat('plaster',0xf2dfc2)
 const glass=mat('glass',0x344245),shade=mat('wood',0x643a29),brass=mat('bronze',0xa36743)
 const steps=[0xd9bc98,0xd9b78f,0xdfc19f,0xd5b596,0xe1c5a6].map(c=>mat('stone',c))
 const herb=[0x6b7736,0x8b893d,0x8c9861,0xa79a66,0x5e6a38].map(c=>mat('foliage',c))
 const pick=a=>a[Math.floor(rand()*a.length)]
 const cx=31,cz=-37
 function post(a,b,r,m,n=16){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a))
   const p=cylinder(root,...a,r,v.length(),m,n)
   p.position.addScaledVector(v,.5)
   p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   if(a[1]===0){
     // Cut inclined members on the horizontal bearing plane at grade.
     // Otherwise the lower rim projects below the chart's baseline.
     p.updateMatrix()
     const g=p.geometry.applyMatrix4(p.matrix),pts=g.attributes.position
     const axis=new T.Vector3(...b).sub(new T.Vector3(...a))
     for(let i=0;i<pts.count;i++){
       const point=new T.Vector3().fromBufferAttribute(pts,i)
       if(point.distanceToSquared(new T.Vector3(...a))>=point.distanceToSquared(new T.Vector3(...b)))continue
       point.addScaledVector(axis,-point.y/axis.y)
       pts.setXYZ(i,point.x,0,point.z)
     }
     p.position.setScalar(0);p.quaternion.identity()
   }
 }
 // Raised debating chamber, screen wall and open ground floor.
 for(let j=0;j<7;j++){
   const y=4.74+3.83*j,span=116-j*11.1,depth=72-j*8.28
   const left=60-span,back=-54+j*1.12
   const right=60-j*.84,front=back+depth
   const w=right-left
   if(back+depth>-.6){
     const b=-.6
     box(root,left+w/2,y-.3,(back+b)/2,w,.6,b-back,core)
     interval(left,right,22,9.9,(a,e)=>box(root,(a+e)/2,y-.3,(front+b)/2,e-a,.6,front-b,core))
   }else box(root,left+w/2,y-.3,back+depth/2,w,.6,depth,core)
   if(j<6){
     // Set the glazed return behind the garden. A sill and head rail
     // close the gap between the windows and the next slab or roof.
     const length=Math.min(w-12.8,53),centre=right-3.4-length/2
     const edge=Math.min(-1.1,front-7.5),rear=back+1.4
     box(root,centre,y+1.615,(edge+rear)/2,length,3.23,edge-rear,glass)
     for(const h of [.12,2.71,3.115])box(root,centre,y+h,edge+.04,length+.14,h===2.71?.085:.23,.21,shade)
     const bays=Math.ceil(length/1.58)
     for(let i=0;i<=bays;i++){
       const x=centre+length*(i/bays-.5)
       box(root,x,y+1.616,edge+.012,.102,3.23,.182,brass)
       if(i%3===0)box(root,x,y+1.616,edge+.185,.14,3.23,.286,shade)
     }
     for(let i=0;i<length*2;i++)box(root,right-3.4-i*.5,y+1.615,rear-.2,.12,3.23,.64,shade)
     for(let i=0;i<(edge-rear)/.68;i++)box(root,right-3.09,y+1.615,rear+i*.68,.83,3.23,.135,shade)
   }
   for(let i=0;i<w-3;i+=7.5)for(let k=0;k<depth-3;k+=7.5){
     const x=right-1.8-i,z=back+1.8+k
     if(Math.abs(x-22)<10.25&&z>-.91)continue
     box(root,x,y-(j===0?2.37:1.91),z,.62,j===0?4.74:3.84,.62,clay)
   }
 }
 // Cut the circular forum out of the flight. A second opening faces the west terraces.
 function interval(start,end,c,r,cb){
   if(end<=start)return
   if(r<=0||end<=c-r||start>=c+r)return cb(start,end)
   if(c-r>start)cb(start,c-r)
   if(c+r<end)cb(c+r,end)
 }
 // A continuous sloping edge beam receives the cut ends of the stairs.
 // All offsets are vertical to preserve the horizontal tread surfaces.
 const n=170
 const rise=z=>(1+(55.1-z)/.47)*29.58/n
 const at=(a,r)=>[22+r*Math.sin(a),9+r*Math.cos(a)]
 const ring=(profile,m)=>{
   const points=[],indices=[],parts=160
   for(let k=0;k<profile.length-1;k++){
     const base=points.length/3
     for(let i=0;i<=parts;i++){
       for(const [r,h] of profile.slice(k,k+2)){
         const [x,z]=at(i*2*Math.PI/parts,r)
         points.push(x,rise(z)+h,z)
       }
       const j=base+i*2
       if(i)indices.push(j-2,j,j-1,j,j+1,j-1)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals()
   mesh(root,g,m,0,0,0)
 }
 // The circle is tangent to the inside edge of each tread. The covered
 // bearing varies with the chord, eliminating sawtooth ends in the void.
 ring([[8.81,.125],[8.81,-1.53],[8.9,-1.62],[9.48,-1.62],[9.66,-1.44],[9.66,-.51],[9.45,-.21],[9.45,.125],[8.81,.125]],clay)
 ring([[8.765,.215],[8.765,.095],[9.51,.095],[9.51,.215],[9.45,.24],[8.805,.24],[8.765,.215]],slab)
 for(const h of [-.16,-1.38])ring([[8.795,h],[8.795,h-.036],[8.835,h-.036],[8.835,h],[8.795,h]],brass)
 for(let k=0;k<8;k++){
   const [x,z]=at((k+.5)*Math.PI/4,9.2),h=rise(z)-1.35
   cylinder(root,x,h/2,z,.36,h,clay,40,.295)
   cylinder(root,x,h-.376,z,.31,.72,core,40,.44)
   cylinder(root,x,.19,z,.476,.38,slab,40)
 }
 for(let i=0;i<72;i++){
   const a=i*Math.PI/36,b=a+Math.PI/36
   const pt=(u,h)=>{const [x,z]=at(u,8.97);return [x,rise(z)+h,z]}
   if(i%2===0)post(pt(a,.22),pt(a,1.32),.029,brass)
   for(const h of [.59,.94,1.32])post(pt(a,h),pt(b,h),h===1.32?.05:.016,h===1.32?shade:brass)
 }
 for(let i=0;i<n;i++){
   const y=29.58*(i+1)/n,z=55.1-.47*i
   const left=-62+Math.max(0,(y-7.4)*2.94),right=62-y*.263
   const rad=Math.sqrt(Math.max(0,8.93**2-Math.max(0,Math.abs(z-9)-.235)**2))
   interval(left,right,22,rad,(a,b)=>{
     const width=b-a
     // A single mitred nosing on each slab. The old stripes and joint
     // inserts had coincident top faces. Actual expansion joints now
     // separate panels and rest on a continuous darker substrate.
     const ht=Math.min(.734,y)
     // The substrate carries the expansion joints through the nosing.
     // Its rear edge meets the next riser at the same z.
     box(root,(a+b)/2,y-ht*.5-.047,z,width,ht-.094,.47,clay)
     let start=a
     for(let x=(Math.floor(a/5.8)+1)*5.8;x<b+5.8;x+=5.8){
       const end=Math.min(x,b)
       if(end-start>.04){
         const w=end-start-.009,c=(start+end)*.5
         box(root,c,y-.047,z-.026,w,.094,.418,pick(steps))
         box(root,c,y-.05225,z+.209,w,.0835,.052,slab)
       }
       start=end
     }
     if(i%5===0&&i>=8){
       box(root,(a+b)/2,y-1.01,z,width,.58,.29,clay)
       if(i%15===0)for(let k=Math.ceil((a+1)/7.5)*7.5;k<b-.65;k+=7.5){
         if(Math.hypot(k-22,z-9)<10)continue
         // A bearing cannot be inferred from the storey number. Each
         // column is continuous to grade through any intervening slabs.
         const h=y-1.25
         box(root,k,h/2,z,.39,h,.39,clay)
         box(root,k,h-.16,z,.67,.39,.49,core)
       }
     }
   })
 }
 // Porous inclined screen round the two high sides.
 for(let i=0;i<=158;i++){
   const z=-54.2+i*.69
   const h=Math.max(.04,Math.min(29.58,(55-z)*.37))
   const top=62-h*.263
   post([62,0,z],[top,h,z],.131,clay,24)
   if(h>.75){
     for(const t of [.27,h-.155]){
       const x=62-t*.263
       post([x+.022,t-.084,z],[x-.022,t+.084,z],.159,brass,24)
     }
     if(i>0)post([top,h-.04,z],[62-Math.min(h+.255,29.58)*.263,Math.min(h+.255,29.58)-.04,z-.69],.123,core)
   }
   if(i%5===0)post([61.6,0,z],[61.6-h*.263,h,z-2.7],.12,core)
 }
 for(let i=0;i<=179;i++){
   const x=-61.9+.69*i,h=Math.min(28.65,(62-x)*3.8,7.35+Math.max(0,x+62)*.329)
   post([x,0,-55],[x,h,-55+.216*h],.123,clay)
   if(i%4===0)post([x,0,-54.5],[x+3,h,-54.5+.216*h],.092,core)
 }
 // Farm strips between two smaller flights. The foliage is confined to the building.
 const leaf=mat('foliage',0xffffff,1,{side:T.DoubleSide})
 const pos=[],rgb=[],index=[]
 // Curved blades grow from shared roots. Vary their pitch, hue and
 // height across the rows, leaving narrow paths between planted beds.
 function plant(x,y,z,scale,colour){
   for(let i=0;i<7;i++){
     const angle=2.39996*i+x,span=(.22+rand()*.24)*scale,width=(.043+rand()*.035)*scale
     const dx=Math.cos(angle),dz=Math.sin(angle),rise=(.18+rand()*.46)*scale,base=pos.length/3
     for(let k=0;k<=3;k++){
       const t=k/3,w=width*[.23,1,.72,.03][k],u=t*t*span
       for(const s of [-1,1]){
         pos.push(x+u*dx+s*dz*w,y+rise*t*(1.65-1.04*t),z+u*dz-s*dx*w)
         rgb.push(...colour.clone().multiplyScalar(.44+.64*t).toArray())
       }
       if(k){
          const a=base+2*k
          index.push(a-2,a-1,a,a,a-1,a+1)
       }
     }
   }
 }
 for(let j=0;j<6;j++){
   const x=-62+11*j,y=7.41+3.69*j,z=34.9-10*j,back=-55+.216*y
   box(root,x+5.5,y-.48,(z+back)/2,11.05,.96,z-back,slab)
   // Bring the last farm walk round to the summit, clear of the
   // descending public steps. Shorten only this last bed to suit.
   const last=j===5,bed=last?18.2:23.2,mid=back+3.4+bed/2
   box(root,x+5.52,y+.05,mid,7.8,.38,bed,clay)
   for(let row=0;row<8;row++){
     const at=x+2.24+row*.93
     box(root,at,y+.241,mid,.68,.091,bed-.34,core)
     for(let t=0;t<51;t++){
       const c=pick(herb).color
       plant(at+rand()*.19,y+.28,back+4+t*.432*bed/23.2+rand()*.17,.91+rand()*.48,c)
     }
   }
   // Fit each flight between the actual slab edges, including the
   // 275 mm previously left open beyond the highest tread.
   const going=((last?10.2:10.975)-2.3)/21
   for(let k=0;k<21;k++){
      const h=(last?3.72:3.69)*(k+1)/21
      for(const row of [back+1.6,back+bed+5.2])box(root,x+2.3+going*(k+.5),y+h*.5,row,going,h,2.2,pale)
   }
   for(let i=0;i<(last?12:15);i++)box(root,x+(last?10.07:10.85),y+1.69,back+3.7+i*1.54,.26,3.45,1.42,shade)
 }
 const beds=new T.BufferGeometry()
 beds.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 beds.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 beds.setIndex(index)
 beds.computeVertexNormals()
 mesh(root,beds,leaf,0,0,0)
 // In the section published by Kéré Architecture the stepped face
 // meets a level crown. Continue the last tread around the light well.
 // The exact landing width, bearing lines and railing are inferred.
 const terrace=(x0,x1,z0,z1)=>{
   box(root,(x0+x1)/2,29.27,(z0+z1)/2,x1-x0,.62,z1-z0,slab)
 }
 terrace(3.2,17.85,-48.98,-24.565)
 terrace(44.15,54.22,-48.98,-24.565)
 terrace(17.85,44.15,-48.98,-47.4)
 terrace(17.85,44.15,-26.6,-24.565)
 // Roof over the event space. Keep the crossing laths inside the
 // summit and support them from the surrounding structure.
 for(let j=-32;j<=32;j++){
   for(const side of [-1,1]){
     const d=j*(side>0?.41:.322),span=side>0?10.6:13.4
     const rad=Math.sqrt(Math.max(0,3.98**2-d*d))
     const h=30.01+.81*(d/21)**2
     interval(-span,span,0,rad,(a,b)=>{
       if(side>0)box(root,cx+d,h,cz+(a+b)/2,.162,.31,b-a,brass)
       else box(root,cx+(a+b)/2,h-.265,cz+d,b-a,.238,.15,shade)
     })
   }
 }
 for(let i=0;i<64;i++){
    const p=a=>[cx+4*Math.sin(a*Math.PI/32),29.5,cz+4*Math.cos(a*Math.PI/32)]
    post(p(i),p(i+1),.23,brass)
 }
 // Bear the perimeter on the recessed upper floor and the western
 // return on the lower 23.89 m level beyond its edge.
 for(const x of [6,17.3,31,44.7,52])for(const z of [-47.08,-37,-25.53]){
   if(x===31&&z===-37)continue
   const floor=x===6?23.89:27.72
   box(root,x,(floor+28.96)/2,z,.29,28.96-floor,.29,brass)
 }
 // Low guard returns protect the open edges and the lattice. Leave
 // both western garden flights free where they arrive on the terrace.
 function rail(x,z,X,Z){
   const n=Math.ceil(Math.hypot(X-x,Z-z)/1.63)
   for(let i=0;i<=n;i++){
     const a=x+(X-x)*i/n,b=z+(Z-z)*i/n
     post([a,29.52,b],[a,30.43,b],.035,brass,10)
   }
   for(const h of [29.97,30.42])post([x,h,z],[X,h,Z],.042,shade,12)
 }
 rail(3.35,-48.81,54.05,-48.81)
 rail(54.05,-48.81,54.05,-24.72)
 rail(3.35,-46.56,3.35,-27.22)
 for(const x of [17.52,44.48])rail(x,-47.66,x,-26.34)
 for(const z of [-47.66,-26.34])rail(17.52,z,44.48,z)
 return root
}