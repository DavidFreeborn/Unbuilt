// Split the overview only where a single row would leave most of the
// screen empty. All rows share one orthographic scale and camera tilt.
// A zoom returns to the continuous strip centred on the picked object.
export function folded(view,overlap,missing=false){
 const {h,width,items,left,tilt,fit}=view
 if(overlap||items.length<2)return
 if(!missing&&(items.length<8||h<285||width>940&&tilt<1))return
 // A short phone in landscape may fit every silhouette but lose half
 // the labels. Reserve a caption under every slot before scaling the rows.
 const short=h<285
 const capacity=Math.max(4,Math.floor(width/(short?52:58)))
 const count=Math.max(missing?2:1,Math.ceil(items.length/Math.min(short?12:h>580?8:10,capacity)))
 if(count<2)return
 const rows=[],labelSpace=short?35:41
 let total=0,maxWidth=0
 for(let i=0;i<count;i++){
   const members=items.slice(Math.round(i*items.length/count),Math.round((i+1)*items.length/count))
   const up=Math.max(...members.map(m=>m.top)),down=Math.max(...members.map(m=>m.bottom))
   total+=up+down
   maxWidth=Math.max(maxWidth,Math.max(...members.map(m=>m.radius*2+10))*members.length)
   rows.push({members,up,down})
 }
 // The useful cell width has to accommodate the largest base in a row.
 const pp=Math.min(width/maxWidth,(h-16-labelSpace*count)/total)
 if(pp<=0||(!missing&&pp<fit*1.13))return
 const positions=new Map()
 const gap=(h-total*pp-labelSpace*count)/count
 let y=0
 for(const row of rows){
   const step=width/row.members.length
   row.y=y+gap*.55+row.up*pp
   row.label=row.y+row.down*pp+4
   row.members.forEach((m,i)=>positions.set(m,{x:left+step*(i+.5),y:row.y,width:step}))
   y+=gap+labelSpace+pp*(row.up+row.down)
 }
 return {positions,rows,ppm:pp}
}
