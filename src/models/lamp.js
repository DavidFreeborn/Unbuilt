import {tunic,boot} from './embroideredCoat.js'
import {oilLamp,pedestal} from './lampMetalwork.js'
import {face} from './faceCast.js'
import {drapedArms} from './drapery.js'
// A gilded figure in the cupola. Wright specifies the lamp and its bearer.
// The costume, gesture, face and the form of the vessel are interpretations.
import {casting} from './ornament.js'
import {cos,sin} from './modernism.js'

export function lampBearer(w,hall){
 const {group,paint}=w
 const {lathe,loft}=casting(w)
 const ochre=paint(0xc89244,'gilt'),skin=paint(0xdba754,'gilt'),satin=paint(0xbf8538,'gilt')
 const braid=paint(0xf4cb77,'gilt'),hem=paint(0xe6b768,'gilt'),hair=paint(0x805123,'bronze')
 const bronze=paint(0x78512d,'bronze'),rim=paint(0xae7337,'gilt')
 const base=group(hall,0,13.34,-.37)
 base.position.y=52.55
 lathe(base,bronze,[[0,0],[0,2.33],[.13,2.36],[.2,2.25],[.29,2.25],[.36,2.07],[.56,1.89],[.66,1.9],[.69,0]],64)
 lathe(base,braid,[[.22,2.24],[.23,2.27],[.28,2.27],[.3,2.22]],64)
 pedestal(w,base,{hem,rim,bronze,braid})
 const g=group(base,.085)
 g.position.y=.685
 g.scale.setScalar(5.17)
 const gather=(a,t,y)=>[1+.072*sin(9*a-.96*cos(t*5))+.039*sin(14*a+t*4)-.039*cos(6*a+y*20)+.083*sin(41*t+4.3*sin(2*a+1.61*t))*Math.exp(-1*((t-.35)/.182)**2)+.046*sin(33*t+6*cos(a))*Math.exp(-1*((t-.62)/.092)**2)]
 for(const s of [-1,1]){
   const X=s>0?.153:-.164,Z=s>0?-.092:.107
   const foot=group(g,s*.29,Z,X)
   boot(w,foot,{rim,bronze,hem,braid})
   loft(g,ochre,[[.113,X,Z,.045,.054],[.142,X,Z,.05,.059],[.156,X,Z,.063,.069],[.19,X,Z,.092,.104],
     [.245,X,Z,.104,.101],[.356,X*.98,Z*.92,.097,.108],[.455,X*.91,Z*.9+.05,.089,.105],
     [.518,X*.86,Z*.82+.057,.093,.098],[.6,X*.76,Z*.69+.05,.113,.123],[.83,X*.58,Z*.29,.108,.117],[.93,s*.073,0,.083,.09]],72,5,gather)
 }
 tunic(w,g,{satin,hem,rim,braid,bronze,ochre})
 drapedArms(g,w,{satin,hem,skin,braid,rim,ochre,bronze},casting(w))
 // MakeHuman CC0 head patch shared with the main sculpture set. Shift
 // the gaze towards the lamp and turn the neck with the raised shoulder.
 const head=group(g,1.08,.023,-.013)
 head.position.y=1.662
 head.rotation.order='YXZ'
 head.rotation.x=-.042
 head.rotation.z=-.039
 face(w,head,{skin,hem,ochre,braid,hair,rim,bronze})
 oilLamp(w,g,{ochre,hem,rim,bronze,braid,hair})
}
