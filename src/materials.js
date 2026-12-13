import * as T from 'three'
import {glazing} from './glass.js'
import {liquid,spray} from './water.js'

// Scan, repeat in metres, normal strength, roughness, metalness, surface
// variation and treatment. Colours and baked visibility arrive per vertex.
const stock={
 shell:    ['stone',7.4,.142,.79,0,.146,5],
 stone:    ['stone',3.23,.49,.82,0,.26,0],
 limestone:['stone',4.35,.28,.72,0,.21,0],
 granite:  ['granite',1.84,.48,.62,0,.29,0],
 marble:   ['marble',4.37,.062,.315,0,.13,.5],
 ashlar:   ['ashlar',4.82,.7,.81,0,.18,0],
 brick:    ['fired',2.3,.88,.84,0,.32,1],
 plaster:  ['plaster',2.75,.33,.83,0,.195,0],
 concrete: ['granite',3.56,.41,.84,0,.22,2],
 wood:     ['wood',1.38,.47,.59,0,.3,6],
 monel:    ['granite',1.48,.066,.471,.715,.154,11],
 gilt:     ['gold',1.15,.079,.402,.797,.163,12],
 redsteel: ['enamel',.79,.31,.479,.31,.29,13],
 metal:    ['enamel',1.68,.198,.36,.72,.178,7],
 iron:     ['enamel',2.05,.42,.45,.49,.25,7],
 roof:     ['enamel',3.14,.35,.57,.46,.25,7],
 bronze:   ['granite',2.26,.122,.444,.76,.221,8],
 copper:   ['enamel',2.79,.088,.537,.385,.199,14],
 gold:     ['gold',.74,.128,.32,.86,.14,7],
 curtain:  ['enamel',6.8,.022,.126,.05,.045,4],
 glass:    ['enamel',6.8,.031,.164,.05,.045,3],
 tile:     ['enamel',.82,.27,.218,.07,.245,9],
 earth:    ['enamel',.89,.18,.48,.18,.16,10]
}
const gain={ashlar:1.36,plaster:1.36,wood:1.36,stone:1.30,marble:1.32,gold:1.19,fired:1.31,enamel:1.14,granite:1.39}
// Trilinearly interpolated solid noise. A single repeated projection
// stretches across the cheek, chin or crown wherever a tangent aligns with it.
function solid(own){
 const n=48,data=new Uint8Array(n**3)
 let seed=854716
 for(let i=0;i<data.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   data[i]=seed>>>24
 }
 const t=own(new T.Data3DTexture(data,n,n,n))
 t.format=T.RedFormat
 t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.needsUpdate=true
 return t
}
const varying='centroid varying vec3 pointM,axisM; centroid varying vec2 designUV;\n'
const tools=`
 uniform highp sampler3D solidGrain;
 uniform sampler2D mineral,bumpField,patina,surface;
 uniform float pitch,amplitude,wear,treatment,baseGain;
 // Area of a periodic line under a one-pixel box, including pixels which
 // cover several courses. Take derivatives before any floor / fract.
 float integral(float x,float width){
   return floor(x)*width+min(fract(x),width);
 }
 float lineAt(float x,float width,float footprint){
   float radius=max(.00005,footprint*.5);
   return clamp((integral(x+radius+width*.5,width)-integral(x-radius+width*.5,width))/(radius*2.),0.,1.);
 }
 float fleck(vec2 p){
   return fract(52.982*fract(dot(p,vec2(.06711,.005837))));
 }
`
const base=`
 vec3 local=pointM,axis=normalize(axisM);
 vec3 w=abs(axis);w=w*w;w*=w;w*=w;w/=max(.00001,w.x+w.y+w.z);
 vec2 field=vec2(local.x+.65*local.z,local.y+.49*local.z-.31*local.x);
 float cloud=texture2D(patina,field*.026).r-.516;
 float erosion=texture2D(patina,vec2(.13*local.x+.17*local.z,.036*local.y-.015*local.x)).r-.516;
 float pore=texture2D(patina,field*1.714).r-.516;
 if(treatment>=11.||treatment==.5){
   cloud=texture(solidGrain,local*.00237).r-.5;
   erosion=texture(solidGrain,local*.01948).r-.5;
   pore=texture(solidGrain,local*.1937).r-.5;
 }
 vec3 q=local/pitch;
 // Irregular low-frequency offsets vary the scan without splitting
 // normals or introducing visible patches at object boundaries.
 if(treatment!=6.&&treatment!=1.)q+=vec3(.014*erosion,.039*cloud,.016*(cloud+erosion));
 if(treatment==6.)q.y*=.385;
 vec3 albedo=texture2D(mineral,q.zy).rgb*w.x+texture2D(mineral,q.xz).rgb*w.y+texture2D(mineral,q.xy).rgb*w.z;
 vec3 ink=diffuseColor.rgb;
 float age=1.+wear*(1.44*cloud+.98*erosion+.64*pore);
 float foot=1.-smoothstep(.0,1.74+.89*cloud,local.y);
 vec3 stain=mix(vec3(1.),vec3(.76,.68,.58),foot*min(1.,wear*2.8));
 diffuseColor.rgb*=mix(vec3(1.),albedo*baseGain,min(1.,wear*4.8))*max(age,.53)*stain;
 if(treatment==0.||treatment==2.){
   vec2 rotated=mat2(.832,-.555,.555,.832)*field*.213;
   float chips=texture2D(patina,rotated*12.).r-.516;
   float sand=texture2D(patina,field*6.7+rotated*.21).r-.516;
   diffuseColor.rgb*=1.+wear*(chips*.86+.33*erosion+1.14*sand);
   diffuseColor.rgb*=1.-.145*smoothstep(.226,.397,-sand);
 }
 vec3 gradient=vec3(0.);
 float polish=0.;
 if(treatment==.5){
   // A cut through the same calcite vein on every return. The scanned
   // marble gives crystalline mottling, with quieter polished highlights.
   vec3 bed=local*vec3(.073,.102,.063);
   float layer=texture(solidGrain,bed*.116).r-.5;
   float hair=texture(solidGrain,bed*1.35).r-.5;
   float branch=abs(layer+.105*hair+.027*pore);
   float footprint=max(.0009,fwidth(branch));
   float line=1.-smoothstep(.0004,.0048+footprint,branch);
   float seam=line*.0048/(.0048+footprint);
   float haze=1.-smoothstep(0.,.048,branch);
   vec3 crystal=mix(vec3(1.),albedo*baseGain,.73);
   diffuseColor.rgb=ink*crystal*stain*(1.+.106*cloud+.091*erosion+.065*pore);
   diffuseColor.rgb*=1.-vec3(.23,.21,.187)*seam-vec3(.084,.089,.09)*haze;
   polish=.046*hair+.039*haze-.022*seam;
 }else if(treatment==1.){
   // Linear mask, kiln variation and bevel in one mipmapped material.
   // Project each facade in metres. Do not break gradients at mortar beds.
   vec2 a=vec2(local.z,local.y)/3.6,b=local.xz/3.6,c=local.xy/3.6;
   vec2 wobble=vec2(.00115*pore+.0019*erosion,.00086*pore+.0014*cloud);
   a+=wobble;b+=wobble;c+=wobble;
   vec3 bond=texture2D(surface,a).rgb*w.x+texture2D(surface,b).rgb*w.y+texture2D(surface,c).rgb*w.z;
   float shade=bond.g-.55;
   vec3 brick=diffuseColor.rgb*vec3(.953,.945,.91)*max(.48,1.+shade*1.03+.29*pore);
   vec3 mortar=mix(vec3(.267,.226,.182),ink,.26)*(1.+.63*pore+.24*cloud);
   diffuseColor.rgb=mix(mortar,brick,bond.r)*(.78+bond.b*.24);
   // Screen derivatives of the filtered height convert to a surface gradient.
   vec3 px=dFdx(local),py=dFdy(local),vx=cross(py,axis),vy=cross(axis,px);
   float det=dot(px,vx);
   gradient=clamp(-.0026*sign(det)*(vx*dFdx(bond.b)+vy*dFdy(bond.b))/max(abs(det),.0000001),vec3(-.55),vec3(.55));
 }else if(treatment==2.){
   // Casting tie recesses and local staining, without a grid across every
   // step, canopy, return and freestanding shaft.
   vec2 form=vec2(local.x+local.z,local.y)/vec2(1.21,.813);
   float tie=length(fract(form+.17)-.5);
   float fw=length(fwidth(form));
   diffuseColor.rgb*=1.-.38*(1.-smoothstep(.012,.02+min(.04,fw),tie))*(1.-smoothstep(.014,.11,fw))*(1.-abs(axis.y));
 }else if(treatment==5.){
   vec3 d=normalize(local-vec3(0.,75.,0.));
   float lat=asin(clamp(d.y,-.999999,.999999)),r=max(.012,length(d.xz));
   float ring=lat*75./1.27;
   float blocks=max(5.,floor(cos((floor(ring)+.5)*1.27/75.)*75.*6.283185/2.86+.5));
   float arc=atan(d.x,d.z)*.159154943*blocks+.5*mod(floor(ring),2.);
   // Differentiate the unwrapped tangent. A change in the number of
   // voussoirs between rings must not enter the projected pixel width.
   vec3 east=vec3(d.z,0.,-d.x)/r;
   float dx=(abs(dot(dFdx(local),east))+abs(dot(dFdy(local),east)))/2.86;
   float dy=fwidth(ring);
   float bed=lineAt(ring,.012,dy),end=lineAt(arc,.006,dx);
   float soft=1.-smoothstep(.12,1.,dx+dy);
   float shade=(fleck(vec2(mod(floor(arc),blocks),floor(ring)))-.5)*soft;
   diffuseColor.rgb*=1.+smoothstep(.016,.09,r)*(.065*shade-.39*max(bed,end));
 }else if(treatment==6.){
   float grain=texture2D(patina,vec2(local.x+local.z+.0027*pore,local.y*.029)*4.05).r-.5;
   diffuseColor.rgb*=vec3(1.04,.96,.87)*(1.+.53*grain);
   polish=grain*.16;
 }else if(treatment==7.||treatment==8.){
   float streak=texture2D(patina,vec2(local.x*.42+local.z*.59,local.y*.043)).r-.51;
   float ageMask=.77*streak+.62*pore+.91*cloud;
   float worked=texture(solidGrain,local*.319).r-.5;
   float mottle=texture(solidGrain,local*.0314+vec3(.127,.037,.086)).r-.5;
   diffuseColor.rgb*=1.+.35*mottle+.24*worked;
   float verdigris=smoothstep(.175,.51,-worked*.34-.52*mottle+pore+streak);
   if(treatment==8.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.153,.118),.31*verdigris);
   else diffuseColor.rgb*=1.-.36*verdigris;
   polish=.18*ageMask;
   if(treatment==8.){
     float stainMask=smoothstep(.08,.57,ageMask);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.183,.148),stainMask*.56);
   }
 }else if(treatment>=11.){
   // Sand-cast nickel and gilding show granular oxide and a soft
   // highlight. Weathering on roof sheets follows the fall of the roof.
   float pits=texture(solidGrain,local*.5342).r-.5;
   float oxide=texture(solidGrain,local*.053+vec3(pore,cloud,erosion)*.0081).r-.5;
   float grain=.47*pore+.62*pits+.4*erosion;
   float water=texture(solidGrain,local*vec3(.145,.006,.145)+grain*.002).r-.51;
   float pool=smoothstep(.165,.51,oxide+.36*grain+.37*cloud);
   polish=.12*grain+.09*pool+.084*oxide;
   if(treatment==11.){
     diffuseColor.rgb*=vec3(.84,.895,.94)*(1.+grain*.46+oxide*.37);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.071,.092,.095),.33*pool);
   }else if(treatment==12.){
     diffuseColor.rgb*=vec3(.931,.987,1.25)*(1.+grain*.31);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.139,.065,.021),.49*pool);
   }else if(treatment==13.){
     diffuseColor.rgb*=vec3(.765,.862,1.01)*(1.+grain*.55+.38*water);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.064,.032,.018),.48*pool);
     diffuseColor.rgb+=vec3(.031,.018,.012)*smoothstep(.197,.335,pits);
   }else{
     float bloom=smoothstep(-.1,.37,oxide+.27*grain+.64*water);
     polish+=.09*bloom-.056*water;
     diffuseColor.rgb*=vec3(.93,.94,1.064)*(1.+.38*grain+.3*water);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.376,.31)*(.82+grain*.47),bloom*.142);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.068,.093,.075),.23*pool*pool);
   }
 }else if(treatment==9.){
   float v=designUV.y,fw=fwidth(v);
   float joint=lineAt(v,.033,fw);
   float lip=lineAt(v-.045,.043,fw);
   diffuseColor.rgb*=1.-.61*joint+.112*lip;
   polish=joint*.28;
 }else if(treatment==10.){
   vec3 d=normalize(local-vec3(0.,30.75,0.));
   vec2 uv=vec2(.5+(atan(d.x,d.z)+.71)*.159154943,.5+asin(clamp(d.y,-1.,1.))*.318309886);
   vec2 dx=dFdx(uv),dy=dFdy(uv);
   dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
   float coast=textureGrad(surface,uv,dx,dy).r;
   float land=smoothstep(.32,.69,coast);
   vec3 sea=vec3(.021,.124,.162),terra=vec3(.632,.453,.219)*(.47+.64*coast);
   vec3 coastInk=mix(sea,terra,land);
   coastInk*=1.-.33*(1.-smoothstep(.04,.27,abs(coast-.57)));
   vec2 divisions=vec2(24.,12.);
   float meridian=lineAt(uv.x*24.,.005,(abs(dx.x)+abs(dy.x))*24.);
   float parallel=lineAt(uv.y*12.,.005,(abs(dx.y)+abs(dy.y))*12.);
   diffuseColor.rgb=mix(coastInk,vec3(.413,.27,.112),.51*max(meridian,parallel))*age;
 }
`

const normals=`
 vec2 ax=texture2D(bumpField,q.zy).rg*2.-1.;
 vec2 ay=texture2D(bumpField,q.xz).rg*2.-1.;
 vec2 az=texture2D(bumpField,q.xy).rg*2.-1.;
 vec3 detail=w.x*vec3(0.,ax.y,ax.x)+w.y*vec3(ay.x,0.,ay.y)+w.z*vec3(az,0.);
 // At close range add mineral fractures and a fine cast surface. The
 // trilinear volume preserves continuity round eyebrows and mouldings.
 float span=max(length(dFdx(local)),length(dFdy(local)));
 float fine=1.-smoothstep(.003,.067,span);
 vec3 perturb=amplitude*detail+gradient;
 if(treatment==0.||treatment==5.||treatment==2.||treatment==7.||treatment==8.||treatment>=11.){
   vec3 sampleP=local*1.426;
   vec3 veins=vec3(texture(solidGrain,sampleP).x,texture(solidGrain,sampleP.yzx+.324).x,texture(solidGrain,sampleP.zxy+.613).x)-.5;
   float alloy=treatment>=7.?1.:0.;
   float pinhole=smoothstep(.219,.394,veins.x+.18*pore+.34*erosion);
   float grit=smoothstep(.08,.37,veins.y-.31*cloud);
   float strength=mix(.163,.087,alloy);
   perturb+=strength*veins*fine*(.42+1.67*pinhole);
   diffuseColor.rgb*=1.+fine*(.093*grit-mix(.219,.116,alloy)*pinhole+.062*veins.z);
   roughnessFactor=clamp(roughnessFactor+fine*(.139*veins.y+.061*pinhole),.085,1.);
 }
 normal=normalize(normal+mat3(viewMatrix)*(perturb-axis*dot(axis,perturb)));
`
export async function material(kind,opts,own,texture,evening,small=false){
 if(!small&&(kind==='glass'||kind==='curtain'))return glazing(own,evening,opts,await texture('patina'))
 if(!small&&kind==='water')return liquid(own,evening,await texture('patina'))
 if(!small&&kind==='jet')return spray(own,await texture('patina'))
 if(kind==='cypress'){
   const m=own(new T.MeshLambertMaterial({map:await texture('cypress'),vertexColors:true,alphaTest:.27,alphaToCoverage:true,side:T.DoubleSide}))
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
       // Softly suppress edge-on sprays, which otherwise become dark
       // opaque streaks as a texture sample narrows to a subpixel sliver.
       vec3 faceN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
       float grazing=abs(dot(faceN,normalize(vViewPosition)));
       if(grazing<.019)discard;
       normal=normalize(vNormal);`)
       .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.12;
       #include <opaque_fragment>`)
   }
   return m
 }
 if(kind==='paving'){
   // The uncluttered ground takes the building shadow. Low contrast
   // aggregate at unrelated scales avoids a receding checkerboard.
   const noise=await texture('patina')
   const m=own(new T.MeshStandardMaterial({...opts,roughness:.92}))
   m.customProgramCacheKey=()=> 'unbuilt-court-3'
   m.onBeforeCompile=s=>{
     s.uniforms.aggregate={value:noise}
     s.vertexShader='varying vec2 ground;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       ground=(modelMatrix*vec4(transformed,1.)).xz;`)
     s.fragmentShader='varying vec2 ground; uniform sampler2D aggregate;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       vec2 g=mat2(.8,-.6,.6,.8)*ground;
       float big=texture2D(aggregate,ground*.0089).r-.515;
       float grain=texture2D(aggregate,g*.158+big*.07).r-.515;
       float small=texture2D(aggregate,ground*.87).r-.515;
       diffuseColor.rgb*=vec3(.88,.929,.988)*(1.+big*.136+.18*grain+.23*small);
     `)
   }
   return m
 }
 const def=stock[kind]
 const uv=kind==='twill'||kind.startsWith('visitor-')
 const native=uv&&!small?{map:await texture(kind),normalMap:await texture(kind,true),normalScale:new T.Vector2(.42,.42)}:{}
 const m=own(new T.MeshStandardMaterial({vertexColors:true,roughness:def?.[3]??.78,metalness:def?.[4]??0,...native,...opts}))
 if(!def||small)return m
 const [name,pitch,amplitude,,,wear,treatment]=def
 const [mineral,bumpField,patina,surface]=await Promise.all([
   texture(name),texture(name,true),texture('patina'),
   texture(kind==='earth'?'coast':kind==='brick'?'bond':'patina')
 ])
 evening.grain??={value:solid(own)}
 m.customProgramCacheKey=()=> 'unbuilt-surfaces-6'
 m.onBeforeCompile=s=>{
   for(const [k,value] of Object.entries({mineral,bumpField,patina,surface,pitch,amplitude,wear,treatment,baseGain:gain[name]}))s.uniforms[k]={value}
   s.uniforms.solidGrain=evening.grain
   // The pixel centre can lie outside a thin triangle at a covered
   // multisample. Interpolate visibility and normals at a covered point.
   const centroid=code=>code.replace(/#include <((?:normal|color)_pars_(?:vertex|fragment))>/g,
      (_,chunk)=>T.ShaderChunk[chunk].replaceAll('varying ','centroid varying '))
   s.vertexShader=varying+centroid(s.vertexShader).replace('#include <begin_vertex>',`#include <begin_vertex>
     pointM=(modelMatrix*vec4(transformed,1.)).xyz;
     axisM=normalize(mat3(modelMatrix)*objectNormal);
     designUV=uv;`)
   s.fragmentShader=varying+tools+centroid(s.fragmentShader).replace('#include <color_fragment>', '#include <color_fragment>\n'+base)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+wear*erosion*.79+polish,.085,1.);
    `)
    .replace('#include <normal_fragment_maps>',normals)
 }
 return m
}
