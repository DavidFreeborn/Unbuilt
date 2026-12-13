// A carved kirtimukha in the round head of the shrine and on the
// entrance pilasters. The shaft, scrolls, face and setting are cut from
// the same depth field. Positions here are local to the carving bed.
import {bed} from './carvingBed.js'
const {PI,sin,cos}=Math
const cache=new Map()
function cached(key,make){
  if(!cache.has(key))cache.set(key,make())
  return cache.get(key)
}

function kirtimukha(b,y,scale){
  const oval=(x,h,w,d,z,cut=false,p=.64)=>b.stamp(x,y+h*scale,w,d*scale,z,0,p,cut)
  const arc=(points,k=1,cut=false)=>b.stroke(points.map(([x,h,r,d])=>[x*k,y+h*scale,r,d]),scale,cut)
  // The broad planes of the face are cut first. The surface sweeps up
  // from the cheeks into the forehead, then returns into the scrolls.
  oval(0,.034,.475,.337,.129,false,.51)
  oval(0,-.107,.401,.204,.138)
  oval(0,-.204,.354,.099,.142)
  oval(0,.252,.283,.146,.12)
  for(const k of [1,-1]){
    const ridge=points=>arc(points,k)
    const incise=points=>arc(points,k,true)
    // Upturned horn and scalloped ear.
    ridge([[.305,.165,.096,.099],[.396,.301,.087,.118],[.401,.412,.052,.089],[.335,.498,.006,.018]])
    incise([[.348,.197,.003,.002],[.399,.306,.012,.016],[.395,.412,.005,.007]])
    ridge([[.314,.103,.113,.073],[.471,.129,.104,.084],[.604,.226,.044,.076],[.56,.087,.058,.111],
      [.466,-.054,.078,.118],[.358,-.099,.044,.052]])
    incise([[.453,-.004,.004,.002],[.52,.091,.021,.029],[.567,.174,.003,.004]])
    ridge([[.333,-.102,.039,.131],[.414,-.013,.044,.159],[.462,.046,.043,.151],
      [.429,.086,.027,.132],[.398,.053,.008,.077]])
    // Upper and lower lids, circular eye, and cut ring round the iris.
    oval(k*.201,.053,.162,.141,.156)
    oval(k*.201,.058,.105,.097,.208,false,.38)
    oval(k*.201,.058,.049,.05,.218)
    oval(k*.201,.058,.025,.026,.047,true)
    ridge([[.072,.072,.014,.125],[.093,-.006,.039,.163],[.194,-.066,.038,.159],
      [.309,-.021,.034,.139],[.359,.029,.008,.093]])
    ridge([[.02,.078,.041,.146],[.142,.162,.061,.202],[.236,.189,.063,.191],
      [.35,.2,.067,.163],[.47,.276,.011,.057],[.45,.18,.033,.104],[.345,.099,.005,.082]])
    ridge([[.027,.148,.006,.132],[.12,.218,.031,.16],[.304,.267,.037,.137],[.408,.284,.006,.081]])
    incise([[.078,.028,.005,.005],[.14,.117,.011,.028],[.21,.141,.011,.022],
      [.294,.119,.008,.02],[.333,.086,.004,.005]])
    // Cut a second eyelid and an incised line under the brow.
    incise([[.119,.011,.006,.011],[.202,-.031,.013,.023],[.272,-.012,.009,.021],[.302,.052,.002,.008]])
    incise([[.093,.176,.003,.005],[.228,.216,.01,.029],[.367,.25,.004,.014]])
    incise([[.112,.30,.002,.006],[.185,.354,.008,.022],[.26,.378,.004,.017]])
    // Wrinkled bridge, flared nostrils, upper lip and teeth.
    ridge([[.047,-.053,.058,.205],[.088,-.096,.087,.254],[.164,-.091,.063,.219],[.174,-.047,.012,.135]])
    oval(.124*k,-.113,.043,.022,.061,true)
    incise([[.049,.134,.002,.001],[.063,.046,.012,.023],[.099,-.009,.009,.03],[.14,-.044,.004,.007]])
    ridge([[.007,-.163,.049,.217],[.117,-.191,.054,.212],[.209,-.156,.049,.179],
      [.325,-.107,.048,.172],[.389,-.146,.038,.141],[.35,-.197,.018,.112]])
    for(let i=0;i<3;i++){
      const x=.034+i*.065
      oval(x*k,-.257,.034,.061,.174,false,.32)
    }
    ridge([[.239,-.164,.059,.151],[.247,-.251,.046,.194],[.214,-.371,.007,.052]])
    // The scrolls join the mouth and curl back beneath the ears. The
    // recesses between leaves and the tiny pendants stay solid stone.
    ridge([[.282,-.2,.092,.099],[.444,-.276,.084,.102],[.605,-.263,.083,.078],
      [.766,-.124,.074,.093],[.788,.04,.071,.081],[.717,.076,.059,.091],[.667,.011,.047,.064],
      [.691,-.054,.029,.063],[.734,-.053,.009,.027]])
    ridge([[.305,-.212,.011,.114],[.463,-.225,.029,.111],[.597,-.203,.028,.099],
      [.691,-.134,.019,.092],[.734,-.088,.004,.029]])
    incise([[.271,-.194,.004,.002],[.458,-.258,.012,.028],[.598,-.229,.012,.024],[.742,-.093,.004,.005]])
    for(let i=0;i<5;i++)oval(k*(.361+.078*i),-.346-.034*sin((i+.8)*PI/5),.04,.042,.064)
    ridge([[.069,.179,.049,.12],[.158,.313,.066,.153],[.257,.342,.061,.111],
      [.275,.412,.022,.076],[.227,.393,.005,.027]])
  }
  // A pierced-looking central leaf and short raised central vein.
  arc([[0,.11,.036,.153],[0,.033,.078,.211],[0,-.072,.108,.273],[0,-.111,.109,.283],[0,-.17,.012,.215]])
  arc([[0,.219,.048,.126],[0,.311,.086,.172],[0,.412,.053,.126],[0,.508,.004,.032]])
  oval(0,.267,.054,.069,.204)
  oval(0,.274,.022,.028,.019,true)
  arc([[0,.381,.009,.036],[0,.455,.004,.005]],1,true)
  arc([[0,-.25,.006,.024],[0,-.299,.006,.014]],1,true)
}

function arch(b,y,s,rich=true){
  for(const k of [-1,1]){
    const path=points=>b.stroke(points.map(([x,h,r,d])=>[x*k,y+h*s,r,d]),s)
    path([[.03,.759,.041,.066],[.23,.642,.052,.071],[.438,.44,.073,.094],
      [.578,.222,.064,.073],[.831,.372,.066,.084],[.909,.312,.057,.064],
      [.87,.23,.043,.059],[.783,.199,.015,.033]])
    path([[0,.753,.033,.072],[.135,.811,.063,.083],[.26,.762,.053,.069],
      [.318,.656,.038,.047],[.286,.62,.019,.039]])
    path([[.442,.013,.016,.043],[.533,.223,.038,.063],[.624,.287,.029,.04],[.778,.252,.012,.038]])
    if(rich){
      path([[.231,.509,.006,.03],[.34,.41,.034,.06],[.386,.349,.009,.043]])
      path([[.728,-.334,.013,.039],[.863,-.268,.037,.064],[.889,-.128,.033,.066],[.861,-.073,.011,.031]])
    }
  }
}

function lotus(b,y,s,petals=10){
  for(let i=0;i<petals;i++){
    const a=i*2*PI/petals
    const petal=[[.075,.015,.042],[.173,.058,.085],[.262,.071,.098],[.338,.049,.062],[.411,.004,.014]]
    b.stroke(petal.map(([r,w,z])=>[sin(a)*r,y+s*cos(a)*r,w,z]),s)
  }
  b.stamp(0,y,.126,.126*s,.137)
  b.stamp(0,y,.048,.048*s,.031,0,.6,true)
}

function carvedLeaf(b,low,high,lines){
  for(const path of lines){
    b.stroke(path.map(([x,h,r])=>[x*.931,low+(high-low)*h,r*.942,r*1.39]),(high-low)*.83)
  }
}

// The narrow carriers replace the entire middle course of stone between
// the two collars. The head is centred at y = 13.28 m. No backing cylinder
// or superimposed pieces remain behind or above the eyes and tendrils.
export function maskWorkshop({mesh}){
  function shaft(g,x,z,m,mask,leaf){
    const geo=cached('shaft'+mask,()=>{
      const b=bed(282,508)
      carvedLeaf(b,.061,.439,leaf)
      for(const k of [-1,1]){
        b.stroke([[.78*k,.054,.011,.023],[.832*k,.173,.037,.071],[.878*k,.337,.021,.042],
          [.77*k,.393,.016,.034]],.182)
      }
      if(mask)kirtimukha(b,.641,.235)
      else lotus(b,.641,.235,12)
      arch(b,.641,.297)
      return b.finish('carved niche shaft',mask?15360:3180,
        {shaft:{lo:.38,hi:.42,height:3.01,angle:1.586,relief:.611,back:24},lip:.023})
    })
    mesh(g,geo,m,x,11.35,z)
  }
  function tablet(g,x,y,z,halfWidth,h,depth,m,pattern,quality,lines){
    const geo=cached(pattern+quality,()=>{
      const b=bed(234,176)
      const mask=pattern==='mask'||pattern==='jamb'
      const rich=quality===0
      if(mask){
        const v=pattern==='jamb'?.425:.383
        kirtimukha(b,v,.571)
        arch(b,v,.565,rich)
      }else if(pattern==='flower'){
        lotus(b,.375,.724,10)
        arch(b,.36,.608,false)
      }else carvedLeaf(b,.084,.908,lines)
      const target=pattern==='jamb'?20300:pattern==='mask'?[10100,5090][quality]:
        pattern==='flower'?[2090,1550,480][quality]:[2490,1160,524][quality]
      return b.finish('cut '+pattern+' panel',target,{aspect:1.43,arch:pattern!=='jamb',depth:.728})
    })
    mesh(g,geo,m,x,y,z).scale.set(halfWidth,h/1.43,depth/.728)
  }
  function jamb(g,x,m,leaf,archPattern){
    const middle=cached('jamb middle',()=>{
      const b=bed(98,310)
      for(let j=0;j<4;j++)carvedLeaf(b,.049+.234*j,.238+.234*j,leaf)
      return b.finish('jamb shaft',5400,{shaft:{lo:.311,hi:.38,height:5.141,angle:1.294,relief:.358,back:13},lip:.012})
    })
    mesh(g,middle,m,x,8.195,25.17)
    const foot=cached('jamb foot',()=>{
      const b=bed(85,80)
      carvedLeaf(b,.087,.889,archPattern)
      return b.finish('jamb foot',1770,{shaft:{lo:.47,hi:.47,height:.662,angle:1.034,relief:.45,back:16},lip:.024})
    })
    mesh(g,foot,m,x,7.16,25.17)
  }
  function colonnette(g,x,w,h,m,profile,leaves,crown,quality){
    const geo=cached('colonnette'+quality,()=>{
      const b=bed(129,177)
      for(const k of [-1,0,1])for(const [y,high,lines] of [[.277,.767,leaves],[.815,.99,crown]]){
        for(const line of lines)b.stroke(line.map(([u,v,r])=>[u*.547+k*.583,y+(high-y)*v,r*.538,r*1.26]),.68)
      }
      for(const line of leaves)b.stroke(line.map(([u,v,r])=>[u*.664,.048+.117*v,r*.541,r*1.04]),.242)
      const radius=(v,t)=>{
        const y=.15+.263*v
        let j=1
        while(j<profile.length-1&&profile[j][1]<y)j++
        const [r0,a,h0=0]=profile[j-1],[r1,c,h1=0]=profile[j]
        const f=(y-a)/(c-a)
        return r0+(r1-r0)*f+(.5+.5*cos(5*t))**.71*(h0+(h1-h0)*f)
      }
      return b.finish('carved colonnette',quality?862:1730,
        {shaft:{profile:radius,height:.745,angle:1.926,relief:.112,back:9},lip:0})
    })
    mesh(g,geo,m,x,h*.15,w*.306).scale.set(w,h*.263/.745,w)
  }
  return {shaft,tablet,jamb,colonnette}
}
