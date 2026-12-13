import * as T from 'three'

// Infilling at the ends of the evergreen boughs. A leading shoot bears
// lateral twigs in different planes, each with opposed, decussate leaves.
// Distances are metres in the crown's own planting coordinates.
export function sprigs(shape){
 const position=[],color=[],anchor=[],index=[],V=T.Vector3
 let seed=45824+shape*17903
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const p=(start,D,x)=>new V().copy(start).addScaledVector(D,x)
 let joint
 const point=(v,c,m)=>{
   position.push(v.x,v.y,v.z)
   color.push(c[0]*m,c[1]*m,c[2]*m)
   anchor.push(joint.x,joint.y,joint.z)
   return position.length/3-1
 }
 // Clusters of peltate scales on woody cones.
 function fruit(o,D,S,R){
   const seed=[.228,.137,.064]
   const n=6
   for(let j=0;j<3;j++)for(let i=0;i<n;i++){
     const a=(i+j*.5)*Math.PI*2/n,light=.73+rand()*.34
     const radial=S.clone().multiplyScalar(Math.sin(a)).addScaledVector(R,Math.cos(a))
     const tangent=S.clone().multiplyScalar(Math.cos(a)).addScaledVector(R,-Math.sin(a))
     const centre=p(o,D,.014*(j-1))
     const peak=point(p(centre,radial,j===1?.019:.014),seed,light)
     for(let k=0;k<6;k++){
       const theta=k*Math.PI/3
       const v=p(p(centre,D,.0095*Math.cos(theta)),tangent,.0094*Math.sin(theta))
       const r=.014-Math.abs(v.y-o.y)*.46
       const b=point(p(v,radial,r),seed,light*.39)
       index.push(peak,b,k===5?peak+1:b+1)
     }
   }
 }
 function shoot(base,up,right,face,tone,width){
   const stem=[.089,.091,.029],scale=[.068,.13,.027]
   const offset=.52+.29*rand()
   joint=p(base,up,offset)
   const D=up.clone().normalize(),turn=rand()-.5
   const tip=p(p(base,up,1.013),right,width*.4*turn)
   for(let side of [face,right]){
     const a=point(p(joint,side,.005),stem,tone)
     point(p(joint,side,-.005),stem,tone)
     point(tip,scale,tone*1.45)
     index.push(a,a+1,a+2)
   }
   for(let k=0;k<10;k++){
     const t=(k+rand()*.49)/10,start=joint.clone().lerp(tip,t)
     const angle=2.39996*k+turn
     const S=right.clone().multiplyScalar(Math.cos(angle)).addScaledVector(face,Math.sin(angle))
     const R=new V().crossVectors(D,S).normalize()
     const axis=D.clone().multiplyScalar(.68+rand()*.41).addScaledVector(S,.26+.72*rand()).normalize()
     const L=(.059+rand()*.093)*(1.17-.67*t)
     const intensity=(.87+.49*rand())*tone
     const end=p(start,axis,L)
     let c=point(p(start,R,.0034),scale,intensity*.47)
     point(p(start,R,-.0034),scale,intensity*.47);point(end,scale,intensity*.95)
     index.push(c,c+1,c+2)
     for(let j=0;j<8;j++){
       const v=j/8,side=j%2?R:S
       const b=p(start,axis,v*L),r=.0034*(1-.34*v)
       const light=intensity*(.68+.74*v)*(.9+.31*rand())
       const a=point(p(b,side,r),scale,light*.59)
       point(p(b,side,-r),scale,light*.59)
       for(const s of [-1,1]){
         const towards=j%2?S:R
         const edge=p(p(b,axis,.21*L),towards,s*r*1.63)
         point(edge,scale,light*(s<0?.84:1.19))
       }
       index.push(a,a+1,a+2,a,a+3,a+1)
     }
     if(k===2&&rand()<.21)fruit(p(start,axis,L*.81),D,S,R)
   }
 }
 function finish(){
   const g=new T.BufferGeometry()
   for(const [name,data] of Object.entries({position,color,anchor}))g.setAttribute(name,new T.Float32BufferAttribute(data,3))
   g.setIndex(index);g.computeVertexNormals()
   return g
 }
 return {shoot,finish}
}

// Keep the whole crown and its cast shadow intact. As a viewer approaches,
// resolve the thin tips about their own branch junction. The final stretch
// from 6 to 13 m is continuous, with no texture or geometry allocation.
export function undergrowth(trees,res,templates,list){
 const mat=res.own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 anchor;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     vec3 eye=(instanceMatrix*vec4(0.,5.2,0.,1.)).xyz-cameraPosition;
     eye.y=sign(eye.y)*max(abs(eye.y)-5.5,0.);
     vec3 transformed=mix(position,anchor,smoothstep(6.,13.,length(eye)));`)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*.18;
     #include <opaque_fragment>`)
 }
 const manager=templates.map((g,k)=>{
   const row=trees.filter(t=>t.shape===k)
   const mesh=res.own(new T.InstancedMesh(g,mat,row.length))
   mesh.count=0
   mesh.frustumCulled=false
   mesh.raycast=()=>{}
   mesh.receiveShadow=true
   mesh.name='sprigs'
   list.push(mesh)
   const d=new T.Object3D()
   for(const t of row){
     d.position.set(t.x,t.y,t.z);d.rotation.y=t.angle
     d.scale.set(t.r,t.h/10.4,t.r);d.updateMatrix()
     t.matrix=d.matrix.clone()
   }
   return camera=>{
     const {x,y,z}=camera.position
     let i=0
     for(const t of row){
       const vy=Math.max(0,Math.abs(t.y+t.h*.5-y)-5.5)
       if((t.x-x)**2+vy**2+(t.z-z)**2<169)mesh.setMatrixAt(i++,t.matrix)
     }
     mesh.count=i
     if(i)mesh.instanceMatrix.needsUpdate=true
   }
 })
 list.update=camera=>{for(const step of manager)step(camera)}
}
