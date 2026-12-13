import {casting} from './ornament.js'
const {sin,cos,PI,sqrt}=Math,tau=2*PI

// The vessel is drawn in local millimetres. Its annular foot seats on
// the palm. The broad shoulder carries a narrow pierced-looking frieze.
export function oilLamp(w,g,{ochre,hem,rim,bronze,braid,hair}){
 const {group,strand}=w
 const {sweep,lathe,wrap,egg,beading,section}=casting(w)
 const lamp=group(g,-.3,.173,.549)
 lamp.position.y=1.5919
 lamp.scale.setScalar(.001)
 const ring=(r,y,d,m=hem,n=72)=>beading(lamp,m,0,y,0,r,d,n,8).rotation.x=PI/2
 const ray=(a,y,r)=>[r*sin(a),y,r*cos(a)]
 lathe(lamp,rim,[[.8,0],[0,22],[.4,28],[1.4,32],[2.5,35],[5,37],[8,37.2],[10,36.2],[12,34.7],[16,31.9],[20,30.3],
   [24,29.8],[29,30.4],[32,31],[36,37],[40,43],[42,47],[43,0]],96)
 ring(37,7,1.37,hem)
 ring(31.2,18.4,1.86,braid)
 ring(31,26.2,2.47,ochre)
 ring(42,38,1.75,braid)
 // Convex lobes are integral to the bowl, each rising to a pointed leaf.
 const bowl=[[34,28],[37,47],[41,61],[46,77],[52,90],[60,101],[67,110],[76,115],[83,115]]
 wrap(lamp,ochre,152,19,(a,t)=>{
   const [y,r]=section(bowl,t)
   const d=(.5+.5*cos(19*a+2.4*t))**.32
   return ray(a,y-1.72*d*sin(PI*t),r+sin(PI*t)*(5.1*d-3.5))
 })
 for(let i=0;i<19;i++){
   const P=(t,d=0)=>{
     const [y,r]=section(bowl,t)
     return ray((tau*i-2.4*t+d)/19,y-1.8*sin(PI*t),r+1.39*sin(PI*t))
   }
   const profile=Array.from({length:7},(_,j)=>[...P(j/6),.39+1.2*sin(PI*j/6)])
   sweep(lamp,hem,profile,6,2)
 }
 lathe(lamp,bronze,[[74,105],[76,115],[79,117],[96,117],[98,111],[100,108],[100,84]],84)
 for(const [r,y,d] of [[114,75,2.46],[117,79,1.57],[117,95,1.57],[114,98,2.46]])ring(r,y,d,braid)
 for(let k=0;k<36;k++){
   const a=tau*k/36
   const points=Array.from({length:9},(_,i)=>ray(a+.082*cos(tau*i/8),87+6.64*sin(tau*i/8),117.43))
   strand(lamp,points,1.12,hem,5)
   egg(lamp,braid,...ray(a,87,117.66),2.7,3.54,2.72,8)
 }
 // Separate chased lid with ribs and a small pierced grip.
 const lid=[[97,110],[101,107],[105,97],[109,92],[115,84],[121,71],[125,49],[130,39],[134,28],[135,0]]
 wrap(lamp,hem,144,18,(a,t)=>{
   const [y,r]=section(lid,t)
   return ray(a,y+2.95*(.5+.5*cos(24*a-1.35*t))**.53*sin(PI*t),r)
 })
 for(let i=0;i<24;i++){
   const a=tau*(i+.5)/24
   const P=t=>{
     const [y,r]=section(lid,t)
     return ray(a+1.35*t/24,y+1.37*sin(PI*t),r)
   }
   strand(lamp,Array.from({length:8},(_,j)=>P(j/8)),1.12,rim,5)
 }
 lathe(lamp,rim,[[127,30],[129,40],[133,40],[134,33],[136,29],[141,25],[144,13],[146,9],[149,7],[154,9],[157,12],[158,0]],64)
 ring(39,131,2.05,braid)
 ring(25,141,1.57,ochre)
 ring(10,154,1.31,braid)
 beading(lamp,braid,0,167,0,11.84,3.51,36,10)
 egg(lamp,ochre,0,181,0,4.84,6.8,4.84,14)
 // The section rotates from a wide root to a turned, hollow nozzle.
 const spout=[[59,74,16],[82,71,20],[101,72,24],[118,76,24.2],[137,84,23.4],
   [158,101,20.8],[182,123,16],[209,144,11.6],[232,155,9.2],[248,161,9.6],[258,164,12.3],[262,165,13.6]]
 function pipe(t,a,d){
   const [x,y,r]=section(spout,t)
   const [X,Y]=section(spout,Math.max(0,t-.005)),[U,V]=section(spout,Math.min(1,t+.005))
   const theta=Math.atan2(V-Y,U-X)
   const R=d??(r*(1+.056*sin(10*a+3*t)))
   return [x-sin(theta)*R*sin(a),y+cos(theta)*R*sin(a),R*cos(a)]
 }
 wrap(lamp,hem,72,91,(a,t)=>pipe(t,a),true)
 for(const [t,r] of [[.319,2.41],[.347,1.23],[.687,2.23],[.719,1.28],[.93,1.57],[1,2.19]]){
   strand(lamp,Array.from({length:29},(_,i)=>pipe(t,tau*i/28)),r,rim,7)
 }
 for(let i=0;i<6;i++){
   const points=Array.from({length:12},(_,j)=>{
     const t=.336+.356*j/11
     return [...pipe(t,tau*i/6-.46*t),1.37+1.01*sin(PI*j/11)]
   })
   sweep(lamp,braid,points,7,2)
 }
 wrap(lamp,bronze,40,4,(a,t)=>pipe(1-.063*t,a,10.62-1.7*t),true)
 wrap(lamp,braid,40,2,(a,t)=>pipe(1,a,13.47-3.1*t),true)
 sweep(lamp,hair,[[251,162,0,5.47],[261,166,0,5.74],[269,171,0,4.44],[273,179,-.88,3.77]],12,4)
 // A loop enclosing a returning scroll, with twisted chasing at the grip.
 const handle=[[-93,67,0,15],[-133,64,0,10],[-164,76,0,9],[-180,116,0,11],[-172,155,0,9],[-154,169,0,8],
   [-134,163,0,7],[-117,129,0,6],[-103,107,0,7],[-88,97,0,11]]
 sweep(lamp,ochre,handle,24,6,(a,t)=>1+.077*sin(6*a+23*t))
 for(const s of [-1,1]){
   const ridge=handle.map(([x,y,z,d])=>[x,y,z+.947*d*s,1.7])
   sweep(lamp,braid,ridge,7,3)
 }
 sweep(lamp,hem,[[-180,122,0,5.34],[-165,150,0,4.36],[-142,150,0,3.62],[-137,135,0,3.52],[-149,130,0,2.94],[-155,137,0,2.25]],12,5)
 egg(lamp,braid,-155,138,0,4.32,4.43,4.34,13)
 sweep(lamp,hem,[[-123,68,0,5.26],[-143,76,0,4.61],[-152,94,0,3.82],[-142,111,0,3.07],[-130,109,0,2.92],[-128,99,0,1.58]],11,4)
 egg(lamp,braid,-128,98,0,4.13,3.83,4.17,13)
}

export function pedestal(w,base,{hem,rim,bronze,braid}){
 const {wrap,beading,egg}=casting(w)
 wrap(base,rim,320,6,(a,t)=>{
   const d=.5+.5*cos(40*a)
   const R=2.082-.178*t+.062*d**.4*sin(PI*t)
   return [R*sin(a),.338+.243*t,R*cos(a)]
 })
 for(const [r,y,h] of [[2.28,.2,.032],[2.127,.345,.036],[1.949,.575,.032],[1.909,.66,.037]])
   beading(base,hem,0,y,0,r,h,112,7).rotation.x=PI/2
 for(let i=0;i<80;i++){
   const a=tau*i/80
   egg(base,braid,2.226*sin(a),.308,2.226*cos(a),.054,.053,.07,10)
 }
}
