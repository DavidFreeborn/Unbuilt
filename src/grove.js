// Deterministic planting plan shared with the plate / comparison builders.
export function grove(){
 let seed=1847
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const trees=[]
 for(const [n,r,y,gap,h,join=0] of [[165,120,9,.176,10],[154,114,9,.19,10.5,.5],[125,103,26,.79,10.4],[118,97,26,.84,9.6,.5],[112,86,48.05,.864,11.4]]){
   for(let i=0;i<n;i++){
     const a=(i+.5+join+.1*random())*Math.PI*2/n
     if(Math.min(a,Math.PI*2-a)<gap)continue
     trees.push({x:r*Math.sin(a),z:r*Math.cos(a),y,h:h*(.82+.29*random()),r:1.02+random()*.51,angle:6.283*random(),shape:Math.floor(random()*5)})
   }
 }
 return trees
}
