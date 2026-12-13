// A cypress branch atlas in physical proportions. Four separate ramification
// patterns. Each terminal spray carries overlapping pairs of scale leaves.
import {createCanvas} from '@napi-rs/canvas'
import sharp from 'sharp'
let seed=40288
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const W=704,H=1024,c=createCanvas(W*2,H*2),g=c.getContext('2d')
function stroke(x,y,xx,yy,width,r,g0,b,s){
 g.strokeStyle='rgb('+[r,g0,b].map(v=>Math.floor(v*s)).join(',')+')'
 g.lineWidth=width
 g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()
}
g.lineCap='round'
function grow(x,y,a,length,d,tint,force=0){
 const N=[15,11,10,8][d],step=length/N
 const bow=(rand()-.5)*.33
 for(let j=0;j<N;j++){
   const t=j/N,side=j%2?1:-1
   const x1=x+Math.sin(a)*step,y1=y-Math.cos(a)*step
   const k=(.87+.18*t+.11*rand())*tint
   if(d<3){
     const span=[9,4.6,2.4][d]*(1-t*.71)
     const lignin=d===0||d===1&&j<4
     stroke(x,y,x1,y1,span+1,45,50,28,k)
     stroke(x,y,x1,y1,span*.8,lignin?114:84,lignin?91:104,52,k)
     if(j>=1||d>=2){
       const child=[305,97,36][d]*Math.pow(1-t,.63)*(.63+.65*rand())
       const turn=a*(d===0?.78:.56)+side*(.32+rand()*.54+force)
       grow(x,y,turn,child,d+1,k*(.95+rand()*.17))
       if(d===0&&j<=11)grow(x,y,a-side*.23,child*.84,d+1,k*.93)
     }
   }else{
     // Leaves are a few millimetres long, with paler outer tips.
     const color=k*(.68+rand()*.49+.12*t)
     stroke(x,y,x1,y1,3.31-t*1.51,56,78,39,color)
     const X=x+Math.sin(a+side*.36)*(step+1.47),Y=y-Math.cos(a+side*.36)*(step+1.47)
     stroke(x+side*.46,y,X,Y,2.36-t*.72,97,125,59,color)
     stroke(x+side*.42,y-1,X,Y,.91,146,168,78,color)
   }
   a+=bow/N+(rand()-.5)*.092-.075*a*(d===0?1:.22)
   x=x1;y=y1
 }
}
for(let i=0;i<4;i++){
 g.save();g.translate((i%2)*W,Math.floor(i/2)*H)
 g.beginPath();g.rect(6,8,W-12,H-16);g.clip()
 grow(W*.5,H-13,0,H*.93,0,1.16,i*.037)
 g.restore()
}
const bmp=g.getImageData(0,0,c.width,c.height)
const im=sharp(bmp.data,{raw:{width:c.width,height:c.height,channels:4}})
await im.webp({quality:94,alphaQuality:98,effort:5}).toFile('public/textures/cypress.webp')
