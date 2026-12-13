// Stone carving for the speculative Bhumija completion at Bhojpur.
// Profiles reference Malwa examples. Dimensions are in each niche's frame.
import * as T from 'three'
import {studio} from './visions.js'
import {maskWorkshop} from './kirtimukha.js'

const paired=lines=>[-1,1].flatMap(sign=>lines.map(line=>line.map(([x,y,r])=>[x*sign,y,r])))
const bellArch=[
  [[-.326,.092,.033],[-.366,.339,.071],[-.319,.56,.072],[-.208,.72,.066],[0,.883,.075],
    [.208,.72,.066],[.319,.56,.072],[.366,.339,.071],[.326,.092,.033]],
  ...paired([
    [[.315,.224,.037],[.496,.49,.065],[.672,.651,.082],[.847,.633,.087],
      [.742,.52,.051],[.649,.371,.058],[.69,.282,.038],[.758,.326,.015]],
    [[.325,.113,.039],[.21,.166,.059],[.201,.282,.049],[.253,.276,.018]],
    [[0,.884,.041],[.135,.96,.067],[.292,.892,.04],[.223,.827,.019]]
  ])
]
const pipalLeaf=[
  [[-.077,.08,.044],[-.247,.336,.068],[-.335,.55,.071],[-.282,.741,.059],[-.129,.782,.054],
    [0,.953,.052],[.129,.782,.054],[.282,.741,.059],[.335,.55,.071],[.247,.336,.068],[.077,.08,.044]],
  ...paired([
    [[.177,.083,.063],[.392,.282,.077],[.558,.516,.081],[.581,.699,.072],[.492,.768,.069],
      [.425,.688,.05],[.471,.604,.016]],
    [[.456,.092,.083],[.617,.207,.09],[.776,.404,.071],[.801,.561,.054],[.743,.541,.025]],
    [[0,.217,.049],[.062,.451,.045],[.141,.521,.067],[.144,.375,.019]],
    [[.003,.548,.049],[.026,.658,.037],[.141,.72,.027]]
  ])
]
const shaftLeaf=paired([
  [[.044,.08,.054],[.181,.311,.09],[.282,.546,.117],[.227,.74,.062],[0,.92,.039]],
  [[.033,.227,.023],[.062,.457,.052],[.041,.722,.018]],
  [[.204,.175,.025],[.427,.425,.073],[.484,.585,.011]]
])
const anthemion=[
  [[-.37,.053,.026],[-.21,.15,.074],[.0,.166,.058],[.21,.15,.074],[.37,.053,.026]],
  ...paired([[[.02,.117,.033],[.165,.34,.087],[.239,.669,.079],[.194,.822,.092],
    [.103,.782,.065],[.097,.595,.026]],[[.211,.159,.011],[.448,.376,.06],[.486,.802,.016]]])
]
const cache=new Map()

// Roll the stone along a cubic spline. The transverse section is convex,
// with a narrow crest and a chamfer returning into the cut stone bed.
// Normal vectors follow the actual tangent, even between the sampled rings.
function carved(lines,quality){
  if(!cache.has(lines))cache.set(lines,new Map())
  const byQuality=cache.get(lines)
  if(byQuality.has(quality))return byQuality.get(quality)
  const coords=[],normals=[],indices=[],colours=[]
  const section=quality>1?[-1,-.411,.353,1]:[-1,0,1]
  for(const line of lines){
    const spline=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p)),false,'centripetal')
    const count=Math.ceil((line.length-1)*(quality===3?2.34:quality===2?1.56:quality===1?1.46:1))
    for(let i=0;i<=count;i++){
      const u=i/count,p=spline.getPoint(u),v=spline.getTangent(u)
      const length=Math.hypot(v.x,v.y),nx=-v.y/length,ny=v.x/length
      const d=p.z*(i===0||i===count?.28:1)
      for(let j=0;j<section.length;j++){
        const s=section[j],f=Math.sqrt(Math.max(0,1-s*s)),a=coords.length/3
        // The perimeter of every stroke penetrates the bed, including
        // both terminal sections. There are no open ends over the face.
        const h=i===0||i===count||!f?-.045:d*(1.059*f-.056)
        coords.push(p.x+nx*s*d,p.y+ny*s*d,h)
        normals.push(nx*s*.964,ny*s*.964,Math.sqrt(1-(s*.964)**2))
        const c=.729+.301*f
        colours.push(c,c,c)
        if(i&&j){
          const b=a-section.length
          indices.push(b-1,a-1,a,b-1,a,b)
        }
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.setIndex(indices)
  geo.name='cut moulding '+quality
  byQuality.set(quality,geo)
  return geo
}

export function carvings(mat){
  const shop=studio(mat,1074)
  const {mesh,box,group,chamfer}=shop
  const {shaft,tablet,jamb,colonnette}=maskWorkshop(shop)
  function relief(g,x,y,z,w,h,lines,m,depth=1,quality=0){
    const geo=carved(lines,quality)
    const stamp=mesh(g,geo,m,x,y,z)
    stamp.scale.set(w,h,Math.min(w,h*1.535)*Math.min(depth,1.61))
  }

  // The rear of these engaged shafts is bonded into the wall. Vary the
  // section along the collar so that the grooves terminate under each bead.
  function engaged(g,x,z,w,h,profile,m,slices,flutes){
    const vertices=[],index=[],tints=[]
    const angle=1.974
    for(let i=0;i<profile.length;i++){
      const [r,y,edge=0]=profile[i]
      for(let j=0;j<=slices;j++){
        const a=angle*(2*j/slices-1)
        const f=Math.pow(.5+.5*Math.cos(a*flutes),.71)
        const d=w*(r+edge*f),b=vertices.length/3
        vertices.push(d*Math.sin(a),y*h,d*Math.cos(a))
        const gain=1-(edge?.227:0)*(1-f)
        tints.push(gain,gain,gain)
        if(i&&j){
          const l=b-slices-1
          index.push(l-1,l,b,l-1,b,b-1)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    geo.name='engaged shaft'
    mesh(g,geo,m,x,0,z)
  }

  function pier(g,w,h,level,stone,cream,sun,red){
    const n=level<2?21:level<5?14:11
    for(const k of [-1,1]){
      const x=k*.329*w
      box(g,x,.287*h,.198*w,.181*w,.301*h,.163*w,red)
      // Neck, shaft, spreading lotus and rolled astragal below the abacus.
      const profile=[[.092,.15],[.091,.19],[.101,.197],[.096,.203],[.067,.21],[.068,.222],
        [.06,.227,.011],[.051,.31,.01],[.054,.34,.01],[.065,.348],[.067,.356],
        [.055,.36],[.064,.37,.011],[.081,.388,.01],[.09,.397],[.088,.408],[.097,.413]]
      if(level<2)colonnette(g,x,w,h,cream,profile,shaftLeaf,anthemion,level)
      else engaged(g,x,.306*w,w,h,profile,cream,8,5)
      for(const y of [.153,.425]){
        if(level>=4)box(g,x,y*h,.334*w,.204*w,.034*h,.212*w,stone)
        else{
          const piece=chamfer(g,x,(y-.017)*h,.334*w,.204*w,.212*w,[[0,.93],[.011*h,1],[.034*h,1]],stone)
          piece.geometry.name='capital blocks'
        }
      }
    }
    const body=group(g,0,.298*w)
    const neck=[[.231,.127],[.231,.155],[.196,.177],[.191,.217],[.209,.234],[.223,.241],
      [.222,.25],[.205,.256],[.179,.259],[.183,.266],[.206,.271,.012],[.207,.279,.023],
      [.199,.287,.018],[.167,.3,.007],[.149,.306],[.154,.32],[.148,.354],[.158,.364],
      [.196,.386,.02],[.217,.4,.014],[.218,.413],[.221,.421]]
    engaged(g,0,.298*w,w,h,neck,stone,n,10)
    chamfer(body,0,.407*h,0,.506*w,.479*w,[[0,.881],[.011*h,.973],[.027*h,.982],[.037*h,1.086]],cream,.06)
    // Set each carving into its own bed. The base tablet bears the leaf,
    // the taller tablet above it a gavaksha with hooked ears.
    const q=Math.min(level,2)
    tablet(g,0,.138*h,.548*w,.208*w,.114*h,.197*w,cream,'leaf',q,pipalLeaf)
    tablet(g,0,.299*h,.534*w,.202*w,.11*h,.196*w,cream,level<2?'mask':'flower',q)
  }
  // The large crowning flowers have a dished face, a raised central
  // vein and two rounded lobes on each petal. Their roots are buried in
  // the backing disc. Smaller blossoms use the same curved silhouette.
  function petals(g,x,y,z,r,count,m){
    if(r<1){
      // One rosette grows from each block. The boss, petal folds and low
      // channel between them are part of the same continuous surface.
      const pos=[0,0,.271*r],ix=[],tint=[1.1,1.1,1.1],n=count*4
      for(let j=0;j<4;j++)for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n,v=[1,.423,0,.423][i%4]
        const d=[.176,.241,.401+.208*v,.659+.386*v][j]
        const h=[.198,.058,.029+.194*v,-.083][j]
        pos.push(r*d*Math.sin(a),r*d*Math.cos(a),r*h)
        const c=[1,.755,.756+.296*v,.78][j]
        tint.push(c,c,c)
        const u=1+j*n+i,b=1+j*n+(i+1)%n
        if(j)ix.push(u-n,b-n,b,u-n,b,u)
        else ix.push(0,b,u)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
      geo.setIndex(ix)
      geo.computeVertexNormals()
      geo.name='petalled boss'
      mesh(g,geo,m,x,y,z)
      return
    }
    const coords=[],index=[],colours=[]
    const big=r>1,rows=big?12:3,cols=big?8:2
    for(let i=0;i<count;i++){
      const centre=i*Math.PI*2/count
      const span=Math.min(Math.PI/count,.51)
      for(let j=0;j<=rows;j++){
        const s=j/rows
        const fade=Math.pow(Math.max(0,Math.sin(Math.PI*s)),.61)
        const d=.115+.876*s,width=span*(.17+.827*fade)
        for(let k=0;k<=cols;k++){
          const t=2*k/cols-1
          const a=centre+t*width
          const lobe=(1-t*t)*(.711+.235*Math.sin(4.45*t)**2)
          const seam=(big?.465:.248)*Math.exp(-52*t*t)
          const depth=(lobe+seam)*fade*(big?.214-.084*s:.247-.086*s)
          const b=coords.length/3
          coords.push(r*d*Math.sin(a),r*d*Math.cos(a),r*(depth-.032)-(j===0||j===rows||!k||k===cols?.028:0))
          const shade=(big?.523:.727)+(big?.563:.302)*fade*(1-.466*t*t)
          colours.push(shade,shade,shade)
          if(j&&k){
            const c=b-cols-1
            index.push(c-1,c,b,c-1,b,b-1)
          }
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    geo.name='lotus'
    mesh(g,geo,m,x,y,z)
  }
  function crest(g,x,y,z,w,h,upper,m,stone){
    tablet(g,x,y,z+.082*w,w,h,.892*w,m,upper?'flower':'leaf',0,pipalLeaf)
    box(g,x,y+.31*h,z-w*1.179,1.64*w,h*.582,1.13*w,stone)
  }
  return {relief,pier,petals,crest,shaft,tablet,jamb}
}
