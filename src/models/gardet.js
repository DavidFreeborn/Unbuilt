// A sculptural interpretation of the Chapultepec bronzes by Georges
// Gardet. All dimensions are local to a single entrance pedestal.
import {casting} from './ornament.js'

export function bronzeLion(shop) {
 const {box,group,paint}=shop
 const {wrap,sweep,loft,egg,section}=casting(shop)
 const {sin,cos,PI,exp,sqrt,abs}=Math
 const metal=paint(0x756347,'bronze'),ridge=paint(0x846f50,'bronze')
 const hollow=paint(0x403d30,'bronze'),dark=paint(0x544c39,'bronze')
 const tone=paint(0x6c5b41,'bronze'),base=paint(0x615844,'bronze')

 return function lion(parent,x,y,z,s){
  const a=group(parent,0,z,x)
  a.position.y=y
  a.scale.set(s,1,1)
  box(a,0,.053,0,1.742,.106,2.14,base)
  box(a,0,.119,0,1.68,.035,2.087,dark)
  let seed=573
  function random(){seed=seed*16807%2147483647; return seed/2147483647}

  // Arched back, ribs and sternum. Long shallow grooves run between
  // muscle groups from shoulder to paw and down the flank.
  loft(a,tone,[[.134,0,-.339,.291,.622],[.205,0,-.241,.452,.722],[.373,0,-.217,.458,.71],
   [.566,0,-.189,.449,.684],[.743,0,-.127,.433,.648],[.936,0,-.021,.425,.614],
   [1.08,0,.073,.435,.583],[1.25,0,.139,.473,.53],[1.46,.04,.234,.396,.416],
   [1.703,.055,.44,.16,.164]],36,3,(v,t)=>[1+.028*cos(6*v+2*t)+.017*sin(9*v)*sin(PI*t)])
  for(const k of [-1,1]){
   loft(a,metal,[[.137,k*.359,-.339,.232,.425],[.204,k*.373,-.386,.291,.47],
    [.46,k*.395,-.417,.282,.457],[.687,k*.414,-.369,.239,.404],
    [.859,k*.43,-.284,.161,.307],[.937,k*.439,-.245,.061,.093]],22,3,
    (v,t)=>[1+.06*cos(3*v+.4*sin(6*t))])
   loft(a,metal,[[.161,k*.379,.761,.139,.169],[.207,k*.371,.774,.178,.183],
    [.278,k*.367,.732,.163,.168],[.337,k*.358,.667,.143,.162],
    [.414,k*.355,.621,.119,.139],[.581,k*.358,.576,.128,.136],
    [.756,k*.39,.502,.157,.16],[.899,k*.424,.404,.177,.198],[1.04,k*.436,.327,.193,.239],
    [1.26,k*.356,.244,.201,.237],[1.427,k*.329,.144,.119,.181]],26,3,
    (v,t)=>[1+.047*cos(5*v+1.7*t)+.022*cos(9*v-1.1*t)])
   for(let j=0;j<4;j++){
     const off=(j-1.5)/1.5,paw=group(a,.081*off,.828+.053*(1-off*off),k*(.365+.126*off))
     loft(paw,ridge,[[.135,0,0,.046,.117],[.153,0,.01,.055,.13],[.199,0,.01,.055,.139],
      [.242,0,-.002,.051,.117],[.291,0,-.027,.046,.084],[.321,0,-.053,.014,.025]],13,3)
     sweep(paw,metal,[[0,.186,.122,.02],[0,.161,.154,.013],[0,.139,.17,.001]],8,3)
     // Hind toes are folded against the thigh.
     egg(a,metal,k*(.486+off*.107),.211,.091-.067*off,.064,.068,.163,11)
   }
   for(let j=0;j<4;j++){
     const d=.049*(j-1.5)
     sweep(a,metal,[[k*(.362+d),.287,.793,.023],[k*(.349+d),.38,.764,.019],
       [k*(.341+d),.57,.697,.013],[k*(.388+d),.762,.62,.003]],7,3)
   }
  }
  sweep(a,metal,[[0,.548,-.837,.08],[.347,.299,-.916,.065],[.627,.231,-.726,.054],
   [.708,.193,-.288,.046],[.718,.18,.181,.041],[.655,.196,.347,.052],[.583,.202,.373,.064],
   [.552,.176,.283,.021]],16,5)

  // Locks grow out of the neck. The two layers follow different curves
  // and split in the direction of growth. Small fillets carry the light
  // continuously round each grooved crest.
  const b=group(a,.273,.385,.041)
  b.position.y=1.703
  b.rotation.order='YXZ'
  b.rotation.x=-.076
  loft(b,tone,[[-.909,0,-.082,.179,.304],[-.721,0,-.147,.393,.414],
   [-.463,0,-.105,.511,.473],[-.203,0,-.081,.551,.52],[.046,0,-.041,.535,.486],
   [.295,0,-.08,.482,.398],[.467,0,-.1,.321,.251],[.53,0,-.12,.098,.107]],38,3)
  const flute=(a,t)=>1+(.091*sin(3*a+5*t)+.103*cos(5*a+4*t)+.061*cos(8*a+7*t))*sin(PI*t)**.41
  for(let layer=0;layer<3;layer++){
    const count=[27,32,29][layer]
    for(let j=0;j<count;j++){
      const angle=(j+.32*layer+.234*random())*2*PI/count
      const X=sin(angle),Y=cos(angle),curl=random()-.5
      const amount=.448+.087*random()+.061*layer
      const depth=.164*layer+.054*random()
      const broad=.071+.032*random()
      const {max}=Math
      const fall=layer===0?.163+.162*random():.31+.246*random()
      const lock=(r,y,z,off,width)=>[r*X+Y*off,r*Y+y-X*off,z-depth,broad*width]
      const spine=[lock(.276,.054,.242,.015,.429),lock(.361,.019,.316,.036*curl,.904),
       lock(amount*.9,-.021,.294,.063*curl,1),
       lock(amount,-.09-fall*.11,.203,.043*curl+.037*sin(j),.822),
       lock(amount+.019,-fall*.76,.121,-.035*curl,.691),
       lock(amount-.019,-fall,.061,-.093*curl-.028*sin(j),.298),
       lock(amount-.053,-fall-.047,.036,.031*curl-.044*sin(j),.015)]
      if(Y<-.45){
        for(let i=1;i<spine.length;i++)spine[i][2]+=.218*max(0,1-abs(X))**.74
      }
      sweep(b,[tone,metal,tone,base][j%4],spine,14,4,flute)
      if(layer===0){
        const crest=spine.map(([x,y,z,r],j)=>[x+.25*Y*r,y-.25*X*r,z+.94*r,r*(j===0?.08:.204)])
        sweep(b,metal,crest,7,4,flute)
      }
      if(layer<2&&j%3!==1){
        const secondary=spine.slice(1).map(([x,y,z,r],i)=>[x-Y*r*.62,y+X*r*.62,
          z+.67*r+.022*sin(i),r*(i===0?.11:.45)])
        sweep(b,metal,secondary,8,3,flute)
      }
    }
  }
  // The fringe and temple locks curl away from a central parting.
  for(const k of [-1,1])for(let j=0;j<7;j++){
    const d=j/6,v=.026*random(),p=.06*random()
    const crest=[
      [k*(.012+d*.226),.302+p*.49,.405-d*d*.116,.007],
      [k*(.018+d*.246),.388+v,.386-d*d*.065,.032],
      [k*(.04+d*.278),.435+v-p,.337-d*d*.081,.039],
      [k*(.111+d*.256),.469+v-d*.094,.292-d*d*.116,.041],
      [k*(.165+d*.209),.482+v-d*.143,.222-d*d*.129,.019],
      [k*(.197+d*.146),.492+v-d*.187,.154-d*d*.123,.002]]
    sweep(b,metal,crest,10,4,flute)
  }
  // Continuous facial surface. The nasal bridge, whisker pads,
  // supraorbital ridges and sockets share vertices with the cheeks.
  const rows=[[-.113,0,.326,.173,.099],[-.066,0,.371,.222,.179],
   [.001,0,.366,.253,.221],[.053,0,.337,.301,.217],[.114,0,.322,.331,.207],
   [.159,0,.309,.313,.201],[.211,0,.306,.306,.206],[.275,0,.275,.303,.211],
   [.334,0,.223,.282,.207],[.392,0,.218,.211,.138],[.412,0,.17,.097,.101]]
  const gauss=(x,y)=>exp(-x*x-y*y)
  const relief=(x,y)=>{
    const u=abs(x)
    return .116*gauss(u/.089,(y-.092)/.122)
      +.146*gauss((u-.101)/.118,(y-.009)/.079)
      -.052*gauss((u-.134)/.069,(y-.169)/.044)
      +.073*gauss((u-.116)/.121,(y-.218-.143*u)/.058)
      +.038*gauss((u-.218)/.091,(y-.093)/.062)
      -.021*gauss(u/.013,(y+.014)/.052)
      +.012*gauss((u-.034)/.017,(y-.214)/.074)
      +.007*gauss((u-.077)/.035,(y-.279)/.062)
      +.004*cos(y*161+28*u)*gauss((u-.063)/.062,(y-.137)/.049)
  }
  const face=(x,y)=>{
    let i=1
    while(i<rows.length-1&&rows[i][0]<y)i++
    const [,,,r,d]=section(rows,(i-1+(y-rows[i-1][0])/(rows[i][0]-rows[i-1][0]))/(rows.length-1))
    const c=sqrt(Math.max(0,1-(x/r)**2))
    return rows[i-1][2]+(rows[i][2]-rows[i-1][2])*(y-rows[i-1][0])/(rows[i][0]-rows[i-1][0])+d*c+relief(x,y)*c
  }
  wrap(b,metal,108,61,(u,t)=>{
    const [h,,z,r,d]=section(rows,t)
    const x=r*sin(u),f=cos(u)
    return [x,h-.028*gauss((abs(x)-.1)/.065,t/.17),z+d*f+Math.max(0,f)*relief(x,h)]
  },false,true)

  // Roaring mouth and lower jaw viewed through a horseshoe-shaped lip.
  loft(b,hollow,[[-.221,0,.487,.078,.074],[-.177,0,.44,.161,.135],
    [-.093,0,.437,.203,.146],[-.027,0,.461,.173,.176],[.008,0,.477,.071,.084]],26,3)
  loft(b,metal,[[-.311,0,.43,.079,.076],[-.27,0,.424,.157,.144],
    [-.233,0,.406,.188,.206],[-.197,0,.378,.191,.235],
    [-.179,0,.359,.184,.197],[-.128,0,.291,.151,.091]],25,3)
  egg(b,tone,0,-.169,.537,.094,.033,.052,15)
  loft(b,dark,[[.004,0,.692,.006,.011],[.028,0,.703,.042,.045],[.055,0,.692,.081,.065],
    [.078,0,.678,.104,.069],[.113,0,.651,.092,.059],[.132,0,.596,.053,.031]],32,3,
    (a,t)=>[1-.157*cos(2*a)*sin(PI*t),-.017*sin(a)**2*t])
  for(const k of [-1,1]){
    const edge=(m,data,n=8)=>sweep(b,m,data.map(([x,y,r,d=0])=>[k*x,y,face(x,y)+d-r*.52,r]),n,3)
    egg(b,hollow,k*.065,.065,.738,.026,.011,.017,12).rotation.z=k*.43
    sweep(b,metal,[[k*.01,.036,.74,.003],[k*.055,.048,.749,.009],[k*.092,.075,.727,.011],[k*.11,.082,.65,.002]],9,3)

    edge(metal,[[.096,.166,.003],[.134,.139,.012],[.197,.15,.009],[.247,.124,.002]])
    const eye=face(.143,.164)
    const iris=egg(b,dark,k*.143,.165,eye+.014,.042,.026,.023,16)
    iris.rotation.z=k*.162
    iris.rotation.y=k*.417
    egg(b,hollow,k*.133,.167,eye+.032,.013,.014,.009,10)
    edge(ridge,[[.088,.154,.006,.008],[.112,.174,.012,.004],[.14,.185,.013,.011],
      [.186,.188,.014,.009],[.237,.194,.004]])
    edge(tone,[[.087,.152,.003,.007],[.126,.142,.008,.016],[.169,.15,.009,.017],[.204,.179,.001,.01]])
    edge(ridge,[[.032,.184,.002],[.088,.207,.006],[.151,.231,.011],[.227,.215,.007],[.261,.186,.001]],11)
    edge(metal,[[.192,.075,.003],[.229,.1,.017],[.279,.13,.026],[.318,.112,.007]],11)
    // Pores cut into the muzzle instead of long metal wires.
    for(let j=0;j<3;j++)for(let t=0;t<5;t++){
      const x=.066+t*.022+.008*(j%2),y=.023-.017*j-.012*(t/5)**2
      egg(b,dark,k*x,y,face(x,y),.0038,.0034,.0033,6)
    }
    sweep(b,tone,[[k*.178,-.02,.533,.017],[k*.193,-.059,.506,.029],[k*.192,-.116,.469,.033],
      [k*.177,-.182,.481,.034],[k*.132,-.213,.528,.026],[k*.061,-.224,.58,.014]],11,4)
    for(let j=0;j<5;j++){
      const p=.034*j,rr=.061*random()
      sweep(b,tone,[[k*(.13+p),-.167,.474-p*.53,.016],[k*(.16+p),-.208,.471-p*.42,.039],
       [k*(.202+p),-.27,.429-p*.42,.035],[k*(.218+p),-.327-rr,.371-p*.48,.009]],10,3,flute)
    }
    edge(dark,[[.005,-.038,.006],[.071,-.057,.012],[.124,-.056,.011],[.174,-.038,.01],[.209,-.028,.002]])
    sweep(b,metal,[[k*.125,-.053,.579,.029],[k*.132,-.089,.607,.023],
      [k*.13,-.123,.612,.012],[k*.124,-.142,.611,.002]],12,3)
    sweep(b,tone,[[k*.098,-.193,.551,.014],[k*.094,-.166,.574,.012],[k*.091,-.146,.588,.001]],11,3)
    for(let j=0;j<4;j++){
      const x=k*(.011+j*.02)
      sweep(b,metal,[[x,-.045,.621,.011],[x,-.072,.624,.011],[x,-.082,.619,.006]],8,3)
    }
    // Ears cup towards the front, folded back under the crest of the mane.
    const ear=group(b,k*.526,.267,k*.299)
    ear.position.y=.334
    ear.rotation.order='YXZ'
    ear.rotation.z=-k*.596
    const rim=[[.003,.032],[.036,.029],[.061,.035],[.072,.059],[.082,.067],[.093,.056],
      [.099,.014],[.094,-.018],[.064,-.037],[.034,-.045],[.003,-.049]]
    wrap(ear,metal,27,30,(u,t)=>{
      const [r,d]=section(rim,t)
      return [r*sin(u),r*1.28*cos(u),d+.019*sin(u)+.014*cos(u)]
    },false,false)
    egg(ear,dark,0,.006,.032,.059,.077,.013,13)
    for(let j=0;j<11;j++){
      const y=.194-j*.028,v=random()*.061,r=random()*-.169,d=.03*random()
      const lock=[[k*(.188+v),y,.45,.005],[k*(.241+v),y+d,.398,.024],
        [k*(.312+v),y+.011,.354,.03],[k*(.373+v),y-.031+r*.17,.309,.036],
        [k*(.412+v),y-.043+r*.53,.272,.019],[k*(.414+v),y-.079+r,.179,.001]]
      sweep(b,j%3?tone:metal,lock,10,3,flute)
    }
    // Stagger the outer locks, turning the tips back into the mass.
    for(let j=0;j<11;j++){
      const u=j/10,c=.24*u,d=.37*u,f=.12*random()
      const curl=[[k*(.164+c),-.137+d,.389-.088*u,.007],
        [k*(.213+c),-.177+d,.381-.104*u,.039],[k*(.296+c),-.206+d,.351-.091*u,.051],
        [k*(.366+c),-.24+d-f,.313-.085*u,.042],[k*(.401+c),-.37+d-f,.221-.116*u,.025],
        [k*(.363+c),-.478+d-f,.147-.14*u,.001]]
      sweep(b,j%2?tone:metal,curl,11,4,flute)
      sweep(b,metal,curl.map(([x,y,z,r])=>[x-r*.3,y+r*.29,z+.81*r,r*.3]),7,3,flute)
    }
  }
  for(let i=-7;i<=7;i++){
    const v=i/7,q=.079*random(),x=.164*v
    sweep(b,tone,[[x,-.234,.581-.105*v*v,.022],[x,-.263,.588-.102*v*v,.029],
      [x*.918,-.312,.565-.091*v*v,.02],[x*.88,-.342-q,.512-.091*v*v,.002]],9,3,flute)
  }
 }
}
