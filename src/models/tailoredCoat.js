// The garment is carved in one continuous surface. Distances are taken
// on the flat pattern in the armature's own coordinates before draping.
// Edge widths include the slight rounding of the folded sheet metal.
const {abs,min,max,exp,sin,cos,sqrt}=Math
const clamp=v=>min(1,max(0,v))
const curve=v=>clamp(v)**2*(3-2*clamp(v))
const mix=(a,b,t)=>a+(b-a)*t
const g=(d,s)=>exp(-d*d/(s*s))

// Signed distance to the edge of a cutting pattern. A rollover at
// the boundary can be carved into the cloth, including sharp corners.
function pattern(points){
 const lines=points.map(([x,y],i)=>{
   const [p,q]=points[(i+1)%points.length]
   const u=p-x,v=q-y
   return {x,y,u,v,q,r:1/(u*u+v*v)}
 })
 return (x,y)=>{
   let d=1e9,inside=false
   for(const s of lines){
     const dx=x-s.x,dy=y-s.y
     const t=clamp((dx*s.u+dy*s.v)*s.r)
     d=min(d,(dx-t*s.u)**2+(dy-t*s.v)**2)
     if((s.y>y)!==(s.q>y)&&dx<dy*s.u/s.v)inside=!inside
   }
   return (inside?1:-1)*sqrt(d)
 }
}
const lapel=pattern([[.01,58.2],[1.01,62.57],[2.16,67.4],[3.11,71.53],
  [3.76,74.83],[4.23,77.76],[4.99,79.76],[6.94,81.76],[12.68,80.11],
  [11.57,78.38],[10.44,77.32],[8.79,76.48],[10.86,76.28],[10.94,75.97],
  [8.19,73.04],[5.94,70.17],[4.01,67.41],[2.36,64.05]])
const shirt=pattern([[.91,79.18],[1.41,77.87],[1.92,76.51],[2.81,73.51],
  [3.17,73.88],[4.31,77.85],[4.41,79.18],[3.31,80.86],[1.22,81.05]])
const knot=pattern([[-.741,76.436],[-.992,76.86],[-1.398,78.04],[-1.428,78.72],[-1.13,79.51],
  [1.42,79.59],[1.482,78.81],[1.249,77.78],[.88,76.69],[.58,76.371],[.05,76.293]])
const pressed=(d,w)=>curve(.5+.5*d/w)
export function tailoring(u,y){
 const sign=Math.tanh(1.14*u)
 let x=abs(u)
 let relief=0,tone=1
 // Broad creases around the hips. A recessed top welt and turned
 // underside give the flaps a shadow without making separate blocks.
 if(y>47.1&&y<55.11&&x<15.2){
   const Y=y-51.98+.181*(x-6.72)-.26*sign
   const cut=min(x-5.11,13.62-x)
   const e=min(cut,-Y,2.03+Y)
   const m=pressed(e,.184)
   relief=m*(.172+.153*g(Y+1.46,.68))-.116*g(Y-.125,.143)*pressed(cut,.26)
   tone=1-.313*g(e+.087,.155)
 }
 if(y<57.31||x>15.96)return [relief,tone]
 // A small pull towards the raised hand; twist the lapel and shoulder
 // around it without breaking the stitch line at the gorge.
 const tug=sign>0?g(y-68.17,4.43)*g(x-3.52,4.03):0
 x+=.19*tug
 y+=.26*tug+.111*sign*g(y-75.1,6.13)
 const open=min((y-58.62)*.24+.00231*(y-63)**2+.104*sign,g(y-79.23,3.43)*1.31+4.46)
 const front=pressed(open-x+.32,.19)*curve((y-58.31)/2.82)
 const collar=curve((y-72.57)/2.3)
 const chest=front*(.045*sin(4*x+.221*y)+.053*sin(1.63*u+.111*y)+.091*g(x-2.1,.54))
 relief+=front*.189+chest
 tone=mix(tone,1.593,front)
 // Four-in-hand knot; a hollow fans into the tie blade as it comes
 // away from the cinch and runs down beneath the waistcoat.
 if(x<3.33&&y>62.8){
   const t=clamp((y-65.43)/11.56)
   const a=u+.25*sin(t*3.03)-.22
   const w=1.39+.243*sin(4.53*t)-.376*t*t
   const e=min(w-abs(a),77.59-y,y-62.81)
   const tie=pressed(e,.213)
   const tuck=g(y-75.17,2.31)*(.196*g(a-.49,.23)-.244*g(a-.031,.183)+.126*g(a+.47,.26))
   relief=mix(relief,.484+.171*g(a+.16,.68)+tuck+.057*cos(a*4.3-t*6.76),tie)
   tone=mix(tone,.388,tie)-.185*g(e+.113,.123)
   if(y>75.49){
     const d=knot(u+.118*cos(1.34*y),y)
     const k=pressed(d,.287)
     const tuck=y-77.44-.31*u
     relief=mix(relief,.819+.334*g(u,1.37)+.185*g(tuck,.741)-.046*g(tuck+.727,.161),k)
     tone=mix(tone,.489+.113*g(tuck,.541),k)-.121*g(d+.146,.131)
   }
 }
 if(y>72.92&&x<5.12){
    const d=shirt(x,y)
    const k=pressed(d,.274)
    relief=mix(relief,.724+.111*g(d-.113,.181)+.197*g(x-2.52,.61),k)
    tone=mix(tone,1.69-.26*g(d-.19,.072),k)-.181*g(d+.124,.115)
 }
 if(y<72.89){
   // The two halves of the waistcoat close at a curved V. Taper the
   // lower point into the jacket's centre button. Fade the side seams
   // under the lapel to keep the joint continuous at a grazing angle.
   const d=(65.33+1.38*sqrt(x*x+.054)-.023*x*x-y)*.606
   const m=pressed(d,.179)*front
   relief=mix(relief,.827+.114*g(d-.14,.174)+.041*sin(3.07*u+y*.331)-.063*g(x,.101),m)
   tone=mix(tone,.736-.297*g(x,.087)+.074*g(d-.107,.131),m)-
     .24*front*g(d+.092,.118)
 }
 if(sign>0&&x>6.8&&y>65.81&&y<71.5){
    const a=y-68.65-.141*(x-7.33)-.067*sin(x*.82)
    const cut=min(x-7.38,13.7-x)
    const e=min(cut,-a,.829+a)
    const k=pressed(e,.137)
    relief+=k*(.196+.093*g(a+.24,.303))-.141*g(a-.075,.091)*pressed(cut,.193)
    tone-=.361*g(a-.081,.103)*pressed(cut,.18)+.131*g(e+.131,.141)
 }
 if(x<13.1&&y>57.74){
   // Draw the gorge inboard of the sleeve seam on the raised arm.
   const along=x+(1.38-.538*sign)*curve((x-3.84)/5.15)*curve((y-67.43)/7.27)
   const d=lapel(along,y)
   const height=curve((y-58.2)/3.47)
   const m=pressed(d,.244)*height
   const rise=curve((y-67)/8.61)
   const inner=1-curve((x-open-.23)/3.09)
   const edging=.114*g(d-.196,.196)-.078*g(d-.398,.113)
   const gorge=(y-76.43-.227*(8.72-along))+.091*cos(1.09*x)
   const line=curve((x-4.38)/1.02)*curve((9.3-along)/.98)
   const roll=.594+.143*rise+.187*inner+.194*g(d-.76,.775)+edging+
      .105*sin(x*.68+y*.431)+.089*cos(x*1.16-.24*y)-.128*line*g(gorge,.184)+
      .221*g(y-78,.96)*collar
   relief=mix(relief,roll,m)
   const seam=.65+.35*cos(y*12.3+along*5.29)
   tone=mix(tone,1.035-.29*seam*g(d-.397,.092)-.38*line*g(gorge,.106),m)
   tone-=.219*height*g(d+.151,.139)
   if(sign>0&&x>5.12&&y>73.21){
     const slot=g(y-75.12-.288*(along-7.29),.116)*curve((along-6.372)/.318)*curve((8.32-along)/.286)
     relief-=.158*slot
     tone-=.406*slot
   }
 }
 const neckline=curve((81.56-y)/1.45)
 const edge=curve((15.4-x)/1.038)*curve((y-57.69)/1.13)
 return [edge*neckline*relief,mix(1,max(.229,tone),neckline*edge)]
}
