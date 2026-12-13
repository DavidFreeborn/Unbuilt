// Pair unretouched viewer captures from the numbered camera catalogue.
import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
GlobalFonts.registerFromPath('public/fonts/eb-garamond-v33-normal-latin.woff2','Garamond')
const rows=[
 ['benard-Nopal','Mexico City  ·  The eagle and serpent'],
 ['bhoj-Shaft','Bhojpur  ·  The relief on the shaft'],
 ['soviets-Sleeve','Moscow  ·  Hand and lapels'],
 ['attraction-Casements','New York  ·  The hotel casements'],
 ['hassan-Inlay','Rabat  ·  The fountain bowl'],
 ['soviets-Terraces','Moscow  ·  Terraces beneath the statue'],
 ['crescent-Bearer','Baghdad  ·  The lamp bearer'],
 ['melnikov-Ramp','Santo Domingo  ·  Joints in the lighthouse wall'],
 ['capitol-Coping','Canberra  ·  Copper capping']
]
const W=824,H=Math.round(W*948/1514),gap=14,margin=32
for(const [name,page] of [['sculpture',rows.slice(0,3)],['surfaces',rows.slice(3,6)],['fittings',rows.slice(6)]]){
 const canvas=createCanvas(W*2+gap+margin*2,90+page.length*(H+84)+18),c=canvas.getContext('2d')
 c.fillStyle='#f8f6ee';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle='#123249';c.strokeStyle='#123249'
 for(const [i,label] of ['Fifth edition','Sixth edition'].entries()){
   c.font='46px Garamond, Georgia';c.fillText(label,margin+i*(W+gap),62)
 }
 c.fillRect(margin,84,canvas.width-margin*2,2)
 for(const [i,[file,caption]] of page.entries()){
   const y=90+i*(H+84)
   c.font='36px Garamond, Georgia';c.fillText(caption,margin,y+47)
   for(const [j,prefix] of ['before-','after-'].entries()){
     const image=await loadImage('verification/details/'+prefix+file+'.webp')
     c.drawImage(image,margin+j*(W+gap),y+66,W,H)
   }
 }
 writeFileSync('verification/'+name+'.jpg',canvas.toBuffer('image/jpeg',94))
}