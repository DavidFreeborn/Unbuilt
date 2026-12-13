// Griffins' ceremonial building, separated from Parliament and the residences.
// The competition perspectives supply a silhouette, not a full building survey.
import {studio} from './visions.js'

export function build({mat}){
  const {root,around,paint,shine,metal,bronze:alloy,copper:patina,limestone,granite,faces,turn,panel,chamfer,box,stairs,group,frame,ashlar,wood,marble:polish,gilt,cylinder,ball}=studio(mat,1912)
  const cream=limestone(0xcbc0ab),white=limestone(0xe3d8bf),sand=limestone(0xc4b598),ochre=paint(0xa98e6f)
  const marble=polish(0xd1c8b6),bronze=alloy(0x856447),copper=patina(0x45726c)
  const glass=shine(0x33545d),shade=paint(0x31343a),gold=gilt(0xc3a260),teak=wood(0x694830),dark=metal(0x314242)
  const plinth=granite(0xad9f8d)
  const square=(w,y,h,m)=>box(root,0,y+h/2,0,w,h,w,m)
  for(const [w,y,h,m] of [[186,0,.47,sand],[185,.47,2.38,marble],[185.5,2.85,.52,cream],
    [171,3.37,2.8,sand],[172,6.17,.44,white],[169,6.61,.41,marble],
    [135,7.02,13.28,glass],[150,19.6,1.08,ochre],[153,20.68,.51,white],[152,21.19,1.41,cream],
    [148,22.6,.47,copper],[143,23.07,1.43,marble],[141,24.5,.53,cream]])square(w,y,h,m)
  // Cast lozenges carry a second, folded relief. The angled edges,
  // alternating alloy and countersunk border are a conjectural detail.
  function motif(g,x,y,z,s){
    const f=group(g,0,z,x)
    f.position.y=y;f.scale.set(s,s,s)
    const diamond=(d,r,m,depth)=>{
      panel(f,0,0,d,[[0,r],[r,0],[0,-r],[-r,0]],depth,m,.014)
    }
    diamond(-.19,.69,bronze,.255)
    diamond(.068,.561,gold,.058)
    diamond(.116,.498,dark,.034)
    diamond(.146,.413,copper,.028)
    for(let k=0;k<4;k++){
      const q=group(f);q.rotation.z=k*Math.PI/2
      faces(q,[[-.115,.142,.174],[0,.042,.198],[.115,.142,.174],[0,.425,.167],[0,.164,.265]],[[0,1,4],[4,1,2],[0,4,3],[3,4,2]],gold)
      for(const side of [-1,1]){
        faces(q,[[.09*side,.307,.151],[.249*side,.207,.153],[.122*side,.156,.181],[.136*side,.226,.205]],[[0,1,3],[1,2,3],[2,0,3]],bronze)
      }
    }
    turn(f,0,0,.175,[[.093,0],[.094,.048],[.07,.063],[.046,.077],[0,.08]],bronze,12).rotation.x=Math.PI/2
  }
  // A stone shaft with shallow concave flutes on all four faces. The
  // section follows the corners through the inward taper up to its neck.
  function shaft(g,x,z,y,h,w,d,m){
    const plan=[]
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2,cos=Math.cos(a),sin=Math.sin(a)
      const n=k%2?7:5
      const add=(u,v)=>plan.push([(cos*u+sin*v)*w/2,(cos*v-sin*u)*d/2])
      add(-.775,1)
      for(let j=0;j<n;j++){
        const u=(j/n-.5)*1.413,r=1.413/n
        // Interleaved flats and small scotias at the flute margins
        for(let l=0;l<=9;l++){
          const a=Math.PI*l/9
          add(u+r*.424*(1-Math.cos(a)),1-.087*Math.sin(a))
        }
        add(u+r*.914,.987)
        add(u+r*.941,1)
      }
      add(.775,1)
    }
    const verts=[],sides=[]
    for(const [py,t] of [[y,1],[y+.22*h,.999],[y+.59*h,.975],[y+.907*h,.928],[y+h,.904]]){
      const b=verts.length,n=plan.length
      for(const [u,v] of plan)verts.push([x+u*t,py,z+v*t])
      if(b)for(let i=0;i<n;i++){
        const l=b+i,r=b+(i+1)%n
        sides.push([l-n,r-n,r,l])
      }
    }
    faces(g,verts,sides,m)
  }
  function colonnade(g,x,top){
    const z=72
    chamfer(g,x,7.02,z,2.22,3.09,[[0,1],[.32,1],[.48,.94],[1.03,.94],[1.13,.87]],plinth,.059)
    chamfer(g,x,8.14,z,2.03,2.94,[[0,.96],[.081,1],[.199,.982],[.281,.804]],marble,.103)
    shaft(g,x,z,8.363,top-10.63,1.786,2.57,white)
    // Splayed brackets carry stepped abaci. The bronze centre motif is
    // repeated at smaller scales at the door heads and clerestory.
    chamfer(g,x,top-2.32,z,1.875,2.78,[[0,.86],[.093,1],[.209,1],[.267,.931],[.51,.931]],marble)
    chamfer(g,x,top-1.83,z,2.38,3.48,[[0,.721],[.391,.774],[.919,1],[1.086,1]],cream)
    for(const k of [-1,1]){
      const q=group(g,k<0?Math.PI:0,z,x)
      for(let j=-2;j<=2;j++){
        const b=Math.abs(j),h=.708-b*.138
        const cx=j*.276
        // A stepped casting, with radiused shoulders tapering down to
        // a folded pendant. The raised edges remain attached at the heel.
        const y=top-.97
        const form=[[-.114,.185],[.114,.185],[.114,-.017],[.094,-.072],[.088,-h+.063],[.105,-h],[0,-h-.13],[-.105,-h],[-.088,-h+.063],[-.094,-.072],[-.114,-.017]]
        panel(q,cx,y,1.387,form,.435,bronze,.012)
        const a=group(q,0,1.835,cx)
        a.position.y=y
        panel(a,0,0,0,[[-.068,.138],[.068,.138],[.063,.063],[.044,.027],[.026,-h*.72],[0,-h+.038],[-.026,-h*.72],[-.044,.027],[-.063,.063]],.027,gold,.006)
        for(const s of [-1,1]){
          faces(a,[[0,.146,.038],[s*.081,.131,.016],[0,-h*.744,.037],[0,.008,.108]],[[0,1,3],[1,2,3],[3,2,0]],bronze)
        }
        const jewel=group(a);jewel.position.y=-h-.103
        jewel.rotation.z=Math.PI/4
        panel(jewel,0,0,-.218,[[-.107,.107],[.107,.107],[.107,-.107],[-.107,-.107]],.256,bronze,.015)
        panel(jewel,0,0,.043,[[-.089,.089],[.089,.089],[.089,-.089],[-.089,-.089]],.022,gold,.009)
        turn(jewel,0,0,.06,[[.085,0],[.082,.028],[.074,.046],[.049,.059],[0,.066]],copper,24).rotation.x=Math.PI/2
        turn(jewel,0,0,.117,[[.036,0],[.033,.011],[.028,.018],[0,.023]],gold,14).rotation.x=Math.PI/2
      }
      panel(q,0,top-1,1.871,[[-.843,.233],[.843,.233],[.843,.149],[.688,.126],[-.688,.126],[-.843,.149]],.121,bronze,.013)
      for(let i=-7;i<=7;i++){
        const a=i*.107,b=top-.816
        faces(q,[[a-.048,b,1.997],[a,b-.046,1.997],[a+.048,b,1.997],[a,b+.046,1.997],[a,b,2.048]],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],i%2?copper:gold)
      }
      box(q,1.106,top-1.32,0,.41,.964,1.58,white)
      for(let j=-1;j<=1;j++)box(q,1.335,top-1.272,j*.346,.102,.853,.127,bronze)
    }
    chamfer(g,x,top-.762,z,2.963,4.2,[[0,.83],[.096,.88],[.152,.901],[.178,.923],[.21,.982],[.247,.995],[.312,.995],[.352,.982],[.382,.94],[.412,.934]],white,.072)
    box(g,x,top-.296,z,2.606,.143,3.966,bronze)
    box(g,x,top-.117,z,3.193,.247,4.499,marble)
  }
  function pylon(g,x,z,y,h,w){
    box(g,x,y+h*.5,z,w,h,w,sand)
    for(const k of [-1,1]){
      const p=group(g,k*Math.PI/2,z,x)
      for(const q of [p,group(g,k===1?0:Math.PI,z,x)]){
        box(q,0,y+h*.5,w*.5,w*.75,h*.88,w*.1,cream)
        for(const d of [-1,1])box(q,d*w*.298,y+h*.46,w*.558,w*.081,h*.69,w*.046,white)
        motif(q,0,y+h*.83,w*.578,w*.28)
        for(let j=-2;j<=2;j++){
          const a=Math.abs(j)
          box(q,j*w*.078,y+h*.441,w*.574,w*.033,h*(.58-a*.048),w*.061,marble)
          box(q,j*w*.078,y+h*(.697-a*.022),w*.612,w*.037,h*.037,w*.041,bronze)
          box(q,j*w*.078,y+h*(.166+a*.02),w*.612,w*.033,h*.058,w*.051,copper)
        }
      }
    }
    // A continuous bed under the coping, a drip, two recessed courses
    // and a hipped copper cover folded down over the last course.
    const mould=(profile,m,cut=.032)=>chamfer(g,x,y+h,z,w,w,profile.map(([t,s])=>[t*h,s]),m,cut)
    mould([[-.007,.99],[.006,1.046],[.009,1.084],[.014,1.084],[.018,1.129],
           [.022,1.142],[.032,1.142],[.036,1.11],[.039,1.02]],white)
    mould([[.038,.987],[.042,.987],[.045,.951],[.063,.951],[.067,.91]],ochre)
    mould([[.066,.823],[.069,.823],[.073,.786],[.093,.786],[.097,.755],[.1,.65]],marble)
    mould([[.099,.631],[.103,.639],[.106,.639],[.108,.607],[.12,.607],
           [.122,.616],[.125,.616],[.127,.599],[.136,.098]],copper,.027)
    mould([[.135,.1],[.138,.1],[.139,.076]],bronze,.17)
    // Standing seams finish under the bronze ridge cap.
    for(const d of [-1,1]){
      const q=group(g,d===1?0:Math.PI/2,z,x)
      for(const dir of [-1,1]){
        const batten=box(q,dir*.171*w,y+h*1.131,w*.003,.268*w,.0029*h,.008*w,copper)
        batten.rotation.z=-dir*Math.atan(.036*h/w)
      }
    }
  }
  around(root,4,0,g=>{
    // Balustrades terminate against the square landings of the four stairs.
    for(const k of [-1,1]){
      for(const y of [3.62,6.96]){
        const x=y<4?57.77:54.19,w=y<4?60.11:59.97,z=y<4?90.66:83.16
        box(g,k*x,y+.11,z,w,.39,.97,marble)
        box(g,k*x,y+.93,z,w,.21,.81,white)
        for(let j=0;j<=42;j++){
          const post=k*(x+w*(j/42-.5))
          if(j%6===0){
            box(g,post,y+.6,z,.93,1.13,1.09,sand)
            box(g,post,y+1.15,z,1.19,.21,1.34,white)
          }else{
            box(g,post,y+.53,z,.27,.71,.42,cream)
            box(g,post,y+.77,z,.5,.115,.64,ochre)
          }
        }
      }
      for(let j=0;j<24;j++)box(g,k*(28.8+j*2.69),1.71,92.57,2.62,1.81,.27,sand)
    }
    stairs(g,51,92.75,3.37,19,8.8,marble)
    stairs(g,42,85.82,3.65,20,6.6,marble,3.37)
    // Continue the 7.02 m terrace from its 84.5 m edge to the stair head.
    box(g,0,6.815,85.16,42,.41,1.32,marble)
    for(const k of [-1,1]){
      box(g,k*26.68,1.96,97.2,2.33,3.92,8.83,sand)
      box(g,k*26.68,4.03,97.2,2.54,.35,9.12,white)
      pylon(g,k*23.64,87.58,3.37,7.8,4.64)
      for(let i=0;i<8;i++)box(g,k*(31+i*7.33),4.57,85.68,5.21,1.21,.31,ochre)
    }
    for(let i=-10;i<=10;i++){
      const x=i*6.35
      frame(g,x,13.28,67.63,5.96,11.67,.34,.36,bronze)
      for(let j=-1;j<=1;j++)box(g,x+j*1.56,13.28,67.84,.13,11.45,.2,gold)
      box(g,x,16.31,67.74,5.94,.28,.31,bronze)
      // Cut each tall bay into panes and cast bronze spandrels.
      for(const y of [8.69,10.95,13.95,17.79,18.81])box(g,x,y,67.84,5.97,.127,.25,bronze)
      for(let s=-2;s<=2;s++){
        box(g,x+s*1.08,18.24,68,.059,1.08,.086,gold)
        box(g,x+s*1.08,16.43,67.93,.56,.56,.18,bronze).rotation.z=Math.PI/4
        box(g,x+s*1.08,16.43,68.041,.377,.377,.079,copper).rotation.z=Math.PI/4
        box(g,x+s*1.08,16.43,68.092,.181,.181,.047,gold)
      }
      if(Math.abs(i)<3){
        box(g,x,10.85,68.21,5.76,7.65,.52,shade)
        frame(g,x,10.85,68.53,5.74,7.65,.22,.21,gold)
        box(g,x,10.83,68.74,.26,7.52,.21,gold)
        for(const s of [-1,1]){
          const px=x+s*1.35
          box(g,px,9.59,68.59,2.48,4.98,.25,teak)
          for(const q of [-1,1]){
            frame(g,px+q*.573,9.55,68.76,1.081,4.47,.09,.09,bronze)
            box(g,px+q*.573,10.01,68.73,.83,3.14,.081,glass)
          }
          box(g,x+s*.38,8.81,68.93,.089,1.42,.11,gold)
          frame(g,px,13.25,68.71,2.44,2.17,.19,.24,bronze)
          motif(g,px,13.25,68.84,.89)
        }
      }
    }
    // Door and window axes remain clear. The order under the projecting
    // entrance canopy is shorter, so its capitals stay below the soffit.
    for(const s of [-1,1])for(let i=0;i<10;i++){
      if(i===2||i===3)continue
      colonnade(g,s*(i+.5)*6.35,i<=1?18.074:19.608)
    }
    for(const k of [-1,1])pylon(g,k*18.92,75.8,7.02,17.53,4.94)
    box(g,0,18.63,74,34.47,1.12,10.85,bronze)
    box(g,0,19.46,74,35.07,.58,11.41,white)
    for(let i=-7;i<=7;i++)motif(g,i*2.09,21.83,76.09,.77)
    for(let i=-15;i<=15;i++){
      const x=i*1.077
      box(g,x,18.523,79.419,1.031,.73,.077,dark)
      for(let t=-2;t<=2;t++){
        const h=.609-.123*Math.abs(t)
        box(g,x+t*.169,18.539,79.467,.072,h,.051,t?bronze:gold)
      }
      box(g,x,17.983,76,.104,.193,6.476,bronze)
    }
    for(const h of [18.146,18.946])box(g,0,h,79.47,34.56,.052,.094,gold)
    pylon(g,71.52,71.52,7.02,18.49,8.69)
  })

  // The drawing from the water axis gives a tall pyramidal silhouette
  // with broad shoulders and an emphatic central pavilion below the steps.
  for(const [w,y,h,m] of [[121,25.03,.83,marble],[117,25.86,1.07,sand],[119,26.93,.42,white],
    [92,27.35,5.3,glass],[97,32.65,.71,bronze],[99,33.36,.57,white],[94,33.93,.47,cream]])
    square(w,y,h,m)
  around(root,4,0,g=>{
    for(let i=-12;i<=12;i++){
      const x=i*3.79
      chamfer(g,x,27.35,46.39,1.149,1.878,[[0,1.08],[.358,1.08],[.53,.879],[.681,.842],[4.439,.773],[4.866,1.064]],cream)
      for(let j=-1;j<=1;j++)box(g,x+j*.177,29.961,47.192,.083,4.018,.303,white)
      box(g,x,32.248,46.51,1.436,.252,2.225,marble)
      box(g,x,32.389,46.51,1.391,.071,2.15,bronze)
      box(g,x,32.548,46.51,1.592,.258,2.389,white)
      motif(g,x,31.83,47.314,.515)
      if(i<12)for(let j=1;j<=3;j++)box(g,x+j*.947,29.91,46.05,.114,5.18,.19,bronze)
    }
    for(let i=-25;i<=25;i++){
      const x=i*2.6
      box(g,x,25.21,63.71,.12,.16,8.97,ochre)
      box(g,x,24.29,71.54,.39,1.33,.36,bronze)
      box(g,x,24.94,71.54,2.6,.091,.17,dark)
    }
    pylon(g,51.22,51.22,27.32,8.15,8.45)
    box(g,50.5,27.634,0,3.98,.571,97,cream)
    box(g,50.5,28.036,0,4.29,.246,97,marble)
    box(g,51.86,29.268,0,.121,.144,97,bronze)
    for(let j=-18;j<=18;j++){
      box(g,51.86,28.712,j*2.613,.121,1.182,.126,bronze)
      if(j%6===0){
        box(g,51.86,28.642,j*2.613,.93,1.393,.786,cream)
        box(g,51.86,29.381,j*2.613,1.122,.123,1.091,marble)
      }
    }
  })
  const n=10,step=3.97
  for(let j=0;j<n;j++){
    const y=34.4+step*j,w=84-7.7*j
    square(w,y,2.04,j%2?marble:cream)
    square(w+.48,y+.17,.23,white)
    square(w-.39,y+2.04,.31,ochre)
    square(w-.68,y+2.35,1.19,glass)
    square(w+.94,y+3.54,.43,marble)
    around(root,4,0,g=>{
      const count=3*(n-j)
      for(let k=0;k<count;k++){
        const x=(w-2.11)*(k/(count-1)-.5)
        box(g,x,y+2.88,w/2-.19,.31,1.27,.41,sand)
        box(g,x,y+3.24,w/2-.29,(w-1)/count,.071,.27,bronze)
        box(g,x,y+1.13,w/2+.11,.48,1.93,.29,white)
        box(g,x,y+1.23,w/2+.32,.26,1.66,.14,marble)
        for(const q of [-1,1])box(g,x+q*.26,y+1.59,w/2+.19,.11,.76,.17,marble)
        if(k<count-1){
          const mx=x+(w-2.11)/(count-1)*.5
          box(g,mx,y+3.96,w/2-1.73,.079,.11,4.11,ochre)
          frame(g,mx,y+1.13,w/2+.011,1.48,.91,.073,.13,sand)
          box(g,mx,y+1.13,w/2+.11,1.31,.64,.114,marble)
        }
      }
      for(const k of [-1,1]){
        box(g,k*(w*.5-.76),y+1.37,w*.5,1.73,2.74,.87,sand)
        box(g,k*(w*.5-.76),y+1.37,w*.5+.51,.63,2.74,.25,cream)
      }
    })
  }
  square(10.5,74.1,.78,sand)
  square(8.13,74.88,.5,white)
  cylinder(root,0,76.59,0,4.52,2.42,copper,4,1.21).rotation.y=Math.PI/4
  cylinder(root,0,78.61,0,.79,1.99,bronze,16,.141)
  ball(root,0,79.71,0,.29,gold,16)
  // Fit the elevation to the narrower profile in Section B–A.
  root.scale.set(.78,1,.78)
  return root
}
