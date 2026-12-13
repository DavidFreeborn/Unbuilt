// Orthographic prints. Project the same vertices used by the viewer, at a
// constant metre scale. A plan is a roof view, not a ground footprint.
import * as T from 'three'
import sharp from 'sharp'
import fs from 'node:fs'
const out='public/plates'
fs.mkdirSync(out,{recursive:true})

async function plate(batches,name,mode,angle,elevation,res){
 const d=new T.Vector3(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation))
 const right=new T.Vector3(Math.cos(angle),0,-Math.sin(angle))
 const up=new T.Vector3().crossVectors(d,right)
 const light=new T.Vector3(-.72,.7,.47).normalize()
 const lo=[Infinity,Infinity],hi=[-Infinity,-Infinity]
 for(const b of batches){
   const v=new T.Vector3()
   b.plate=new Float32Array(b.pos.length)
   b.pixels=new Float32Array(b.pos.length)
   for(let i=0;i<b.pos.length;i+=3){
     v.fromArray(b.pos,i)
     const x=v.dot(right), y=-v.dot(up)
     b.plate.set([x,y,v.dot(d)],i)
     lo[0]=Math.min(lo[0],x);lo[1]=Math.min(lo[1],y)
     hi[0]=Math.max(hi[0],x);hi[1]=Math.max(hi[1],y)
     const n=v.fromArray(b.normal,i)
     const intensity=(.52+.21*n.y+.99*Math.max(n.dot(light),0))
     for(let j=i;j<i+3;j++)b.pixels[j]=Math.pow(Math.max(0,b.rgb[j])*intensity,.48)*249
   }
 }
 if(mode==='front')hi[1]=0

 const width=hi[0]-lo[0],height=hi[1]-lo[1]
 const sc=res*2/Math.max(width,height)
 const w=Math.ceil(width*sc),h=Math.ceil(height*sc)
 const depth=new Float32Array(w*h).fill(-Infinity)
 const rgba=new Uint8ClampedArray(w*h*4)
 for(const b of batches){
   const {plate:p,index:t,pixels:c}=b
   for(let i=0;i<p.length;i+=3){
     p[i]=(p[i]-lo[0])*sc-.5;p[i+1]=(p[i+1]-lo[1])*sc-.5
   }
   for(let k=0;k<t.length;k+=3){
     const A=t[k]*3,B=t[k+1]*3,C=t[k+2]*3
     const x=p[A],y=p[A+1],z=p[A+2],bx=p[B],by=p[B+1],cx=p[C],cy=p[C+1]
     let u=bx-x,v=by-y,s=cx-x,a=cy-y
     const det=u*a-v*s
     if(Math.abs(det)<1e-6)continue
     const x0=Math.max(0,Math.ceil(Math.min(x,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(x,bx,cx)))
     const y0=Math.max(0,Math.ceil(Math.min(y,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(y,by,cy)))
     u/=det;v/=det;s/=det;a/=det
     for(let py=y0;py<=y1;py++){
       let f=(x0-x)*a-(py-y)*s,g=(py-y)*u-(x0-x)*v
       for(let px=x0,i=py*w+x0;px<=x1;px++,i++,f+=a,g-=v){
         if(f<0||g<0||f+g>1)continue
         const r=1-f-g, value=z*r+p[B+2]*f+p[C+2]*g
         if(depth[i]>=value)continue
         depth[i]=value
         for(let j=0;j<3;j++)rgba[4*i+j]=c[A+j]*r+c[B+j]*f+c[C+j]*g
         rgba[i*4+3]=255
       }
     }
   }
 }
 let seed=203
 for(let i=0;i<depth.length;i++){
   if(rgba[i*4+3]===0)continue
   const delta=Math.max(Math.abs(depth[i]-depth[i-1]),Math.abs(depth[i]-depth[i-w]))*sc
   const edge=.56+.44*Math.exp(-.009*delta*delta)
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const grain=9*(seed/4294967296-.5)
   const hatch=((i%w+Math.floor(i/w)*2)%8===0?-.18:.025)
   for(let j=0;j<3;j++){
      const value=rgba[4*i+j]
      rgba[4*i+j]=mode==='small'?Math.max(14,(value-108)*1.10+106+grain)*edge*(1+hatch*.46):value*edge+grain
   }
 }
 await sharp(rgba,{raw:{width:w,height:h,channels:4}}).resize({width:res,height:res,fit:'inside'}).webp({quality:90,alphaQuality:95}).toFile(out+'/'+name+'-'+mode+'.webp')
 return {width,height,left:lo[0],top:lo[1]}
}
export async function plates(name,list){
 if(name.startsWith('person-'))return fs.writeFileSync(out+'/'+name+'.json',JSON.stringify({front:await plate(list,name,'front',0,0,450)}))
 list=list.filter(part=>part.kind!=='cypress')
 const meta={}
 meta.front=await plate(list,name,'front',0,0,1152)
 meta.plan=await plate(list,name,'plan',0,Math.PI/2,800)
 const [az,el]=({ouaga:[-.59,.48],accra:[.52,.28],peak:[-.54,.29],skymile:[.24,.08],benard:[-.46,.30],melnikov:[-.17,.10],tatlin:[.22,.1],newton:[-.34,.26],soviets:[1.25,.078],air:[.51,.28],caracas:[-.6,.15],globe:[-.33,.23],illinois:[.53,.09],hassan:[.47,.47],fuji:[.49,.4],attraction:[.33,.11],capitol:[-.48,.33],crescent:[-.47,.25]})[name]??[-.5,.21]
 meta.small=await plate(list,name,'small',az,el,900)
 fs.writeFileSync(out+'/'+name+'.json',JSON.stringify(meta))
}
