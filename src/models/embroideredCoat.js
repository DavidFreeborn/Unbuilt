import {casting} from './ornament.js'
import {arc,tau} from './modernism.js'
const {cos,sin,PI}=Math

// The decorated hem, stripes and floral scrolls all follow the deformed
// cloth. The folds continue through the pattern, down to the selvedge.
export function tunic(w,g,{satin,hem,rim,braid,bronze,ochre}){
 const {group,strand}=w
 const {loft,sweep,wrap,egg,section,beading}=casting(w)
 const skirt=[[.654,-.03,0,.256,.183],[.69,-.025,0,.254,.182],[.764,-.017,.003,.228,.164],[.88,0,0,.194,.145],[1.02,.008,-.009,.135,.12],[1.12,.018,-.002,.133,.11]]
 const cloth=(a,t,rise=0)=>{
   const [y,x,z,W,D]=section(skirt,t)
   const d=.79*sin(2.3*t+3*a)+1.38*t+.115*cos(5*a-1.65*t)
   const h=14*a+d
   const r=1+(.079-.044*t)*cos(h)-.024*cos(2*h+.51)+.047*cos(9*a-2*t)+.014*sin(a*17+t*6)
   const dy=(.017*cos(5*a)+.031*sin(a-.67))*(1-t)**2
   return [x+(W*r+rise)*sin(a),y+dy,z+(D*r+rise)*cos(a)]
 }
 wrap(g,satin,166,30,(a,t)=>cloth(a,t),false,true)
 wrap(g,rim,166,9,(a,t)=>cloth(a,.01+.294*t,.0027))
 for(const [t,d] of [[0,.006],[.058,.003],[.269,.0024],[.301,.0055],[.325,.0017]]){
   strand(g,arc(174,v=>cloth(tau*v,t,.003)),d,braid,5)
 }
 for(let i=0;i<28;i++){
   const a=tau*i/28
   const knot=(v,r)=>cloth(a+.098*r*cos(v),.171+.112*r*sin(v),.0052)
   for(const s of [-1,1]){
     const arcPoints=arc(6,t=>knot(PI*t,s))
     strand(g,arcPoints,.0027,hem,5)
   }
   egg(g,braid,...cloth(a,.17,.007),.0064,.0094,.0064,8)
 }
 // Upright palmettes spring from the border. The foils and their slim
 // ridges ride the same pleats as the central stalk.
 for(let i=0;i<14;i++){
   const a=tau*i/14
   const foil=(v,s,height)=>{
     const d=s*(.027*v+.115*sin(v*PI*.618)**2)
     const t=.32+v*height
     return cloth(a+d-.053*sin(2.74*t),t,.0036)
   }
   for(const s of [-1,0,1]){
     const h=s?.219:.326
     const profile=arc(9,t=>[...foil(t,s,h),.0008+(.0053+.004*(1-Math.abs(s)))*sin(t*PI)**.75])
     sweep(g,s?ochre:hem,profile,7,2)
   }
   for(const s of [-1,1]){
     const v=arc(9,t=>cloth(a+s*(.012+.061*sin(PI*t))-.053*sin(2.74*(.32+.3*t)),.32+.3*t,.0054))
     strand(g,v,.0026,braid,5)
   }
 }
 // Broad diagonal sashes, each band rolling under its neighbour. The
 // whole bundle compresses where it is caught by the clasp and hand.
 const belt=(a,t,h=0)=>{
   const b=a+.62
   const x=.008+.005*t,u=sin(a),v=cos(a)
   const f=.004*sin(4*a+t*11)+.0018*cos(7*a+22*t)
   return [x+(.15-.009*t+h+f)*u,.997+.141*t+.03*sin(b)-.008*cos(b*2),(.13-.011*t+f+h)*v]
 }
 wrap(g,rim,80,21,(a,t)=>belt(a,t),false,true)
 wrap(g,satin,96,9,(a,t)=>belt(a,.12*t-.111,-.025*(1-t)**2),false,true)
 for(let i=0;i<4;i++){
   const strip=(a,v,h=0)=>{
     const base=(i+.5)/4
     const f=base+.287*(v-.5)+.052*cos(a*2+i*1.85)+.037*sin(a-i)
     return belt(a,f,.013*sin(v*PI)**.51+h)
   }
   wrap(g,i%2?ochre:hem,91,11,(a,v)=>strip(a,v))
   for(const v of [.194,.335])strand(g,arc(76,t=>strip(t*tau,v,.0008)),.0019,braid,6)
 }
 const clasp=group(g,.355,.133,.061)
 clasp.position.y=1.092
 egg(clasp,bronze,0,0,0,.052,.064,.016,22)
 egg(clasp,rim,0,0,.005,.047,.059,.018,22)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   const petal=egg(clasp,hem,.027*sin(a),.034*cos(a),.017,.0081,.0177,.0068,10)
   petal.rotation.z=-a
   egg(clasp,braid,.044*sin(a),.054*cos(a),.008,.0049,.0054,.005,8)
 }
 egg(clasp,bronze,0,0,.021,.021,.027,.006,20)
 egg(clasp,braid,0,0,.024,.017,.022,.009,12)
 for(let k=0;k<2;k++){
   const sash=group(g,-.13)
   const y=k?.525:.634
   const rows=[[y,-.309+.094*k,.052+.183*k,.037,.015],[y+.17,-.283+.092*k,.058+.202*k,.047,.018],[.927,-.166+.044*k,.106+.09*k,.042,.018],[1.043,-.12,.106,.046,.03]]
   const point=(a,t)=>{
     const [y,x,z,u,v]=section(rows,t),r=1+.13*sin(4*a+t*6)+.03*sin(7*a+3*t)
     return [x+u*r*sin(a),y+.011*sin(a)*(1-t),z+v*r*cos(a)]
   }
   wrap(sash,hem,30,19,point,false,true)
   for(const a of [-1.01,-.81,.81,1.01])strand(sash,arc(24,t=>point(a,t)),.0022,rim,6)
   for(const t of [.042,.078,.134])strand(sash,arc(32,a=>point(tau*a,t)),.0025,rim,6)
   for(let i=0;i<11;i++){
     const [x,h,z]=point((i-5)*.249,0)
     const q=.064+.009*sin(i)
     sweep(sash,ochre,[[x,h+.006,z,.0018],[x,h-.008,z,.0033],[x+.003,h-q*.73,z,.0024],[x-.004,h-q,z,.001]],6,2)
     egg(sash,braid,x,h-.009,z,.0042,.0047,.0042,8)
   }
 }
}

// Embroidery on the two cuffs and on the opening of the coat. The
// projection onto the curved lapel follows the surface of the casting.
export function lapel(w,g,f,L,s,field,{satin,hem,rim,braid,bronze,ochre}){
 const {wrap,egg,sweep,beading}=casting(w)
 const {strand}=w
 for(let j=0;j<12;j++){
   const a=j*tau/12
   const loop=t=>{
     const v=.5+.5*sin(t),r=.0516-.008*v,u=a+.232*cos(t)
     return [r*sin(u),.013+(L-.025)*v,r*cos(u)]
   }
   strand(f,arc(12,v=>loop(tau*v)),.00217,rim,6)
   egg(f,braid,...[.048*sin(a),L*.5,.048*cos(a)],.0039,.0062,.0039,10)
 }
 for(const [r,y] of [[.055,.008],[.046,L-.008]])beading(f,braid,0,y,0,r,.0037,36,6).rotation.x=PI/2
 const front=(t,v=0,d=0)=>{
   const w=Math.exp(-1*(t/.132)**2)
   const inner=.074-.067*sin(1.763*t)
   const X=-.016+s*((inner+.047*v)*(1-w)+(.027+.018*v)*w)
   const Y=1.481-.38*t-.007*v+.022*w
   let lo=.004,hi=.164
   for(let i=0;i<14;i++){
     const m=(lo+hi)/2
     if(field(X,Y,m)>0)hi=m
     else lo=m
   }
   return [X,Y,lo+.0033+d+.0033*sin(v*PI)]
 }
 // Broad border with braided edges.
 wrap(g,rim,32,76,(a,t)=>front(t,.5+.5*sin(a),.0082*cos(a)-.0082),s>0,true)
 for(const v of [0,.153,.867,1])strand(g,arc(52,t=>front(t,v)),v===0?.0048:.00271,braid,6)
 const decoration=(t,a,b)=>front(t+.031*sin(a),.5+.279*cos(a),b)
 for(let i=0;i<11;i++){
   const t=.109+.0815*i
   strand(g,arc(22,k=>decoration(t,k*tau,.00011)),.00194,hem,5)
   egg(g,braid,...front(t,.5,.0013),.0051,.0064,.0047,9)
 }
 if(s<0)return
 // The standing collar is part of the coat itself. Its rim follows the
 // same field as the lapels and folds back against the neck.
 const {section}=casting(w)
 const stations=[[1.477,.051],[1.492,.061],[1.503,.064],[1.511,.0625],[1.516,.061],
    [1.52,.059],[1.521,.055],[1.519,.051],[1.511,.047],[1.486,.043]]
 wrap(g,satin,84,28,(a,t)=>{
   const [y,r]=section(stations,t)
   return [-.017+r*sin(a),y-.002*cos(a),.009+r*cos(a)]
 })
 for(let j=0;j<5;j++){
   const y=1.423-.043*j,x=-.016
   let low=.01,high=.15
   for(let i=0;i<15;i++){
     const z=(low+high)/2
     if(field(x,y,z)>0)high=z
     else low=z
   }
   egg(g,rim,x,y,low-.003,.012,.012,.011,16)
   egg(g,hem,x,y,low+.005,.0075,.0075,.0051,12)
 }
}

export function boot(w,g,{rim,bronze,hem,braid}){
 const {wrap,section,loft,sweep}=casting(w)
 // Each section follows the upturned toe of the same shoe.
 const rows=[[-.069,.041,.003,.006],[-.064,.054,.027,.038],[-.044,.055,.045,.048],[.009,.056,.047,.051],[.059,.05,.051,.043],[.104,.044,.051,.038],[.145,.04,.043,.031],[.167,.042,.031,.023],[.183,.054,.022,.016],[.19,.074,.014,.008],[.184,.093,.008,.005],[.173,.104,.0006,.0008]]
 const point=(a,t)=>{
   const [z,y,W,H]=section(rows,t)
   return [W*sin(a),y-H*cos(a),z]
 }
 wrap(g,rim,32,44,point,false,true)
 loft(g,bronze,[[.001,0,.05,.048,.125],[.012,0,.05,.053,.132],[.017,0,.05,.051,.13]],32,2)
 loft(g,rim,[[.049,0,.006,.047,.074],[.078,0,.002,.045,.061],[.106,0,.003,.043,.057],[.142,0,0,.047,.058]],32,4)
 for(const side of [-1,1]){
   const vine=arc(24,u=>[...point(PI+side*(1-u)*1.07,.29+.62*u),.0025+.001*sin(PI*u)])
   sweep(g,hem,vine,7,1)
 }
 const trim=(a,t)=>[.05*sin(a),.099+t*.043,.062*cos(a)]
 wrap(g,bronze,36,2,trim)
 for(const t of [0,.23,.95])w.strand(g,arc(34,u=>trim(tau*u,t)),.0032,braid,6)
 w.strand(g,arc(100,u=>trim(u*tau,.61+.272*sin(u*tau*14))),.00263,hem,6)
}
