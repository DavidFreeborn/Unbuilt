import * as T from 'three'

// A frozen instant. Integrating ripples over the screen footprint prevents
// fine capillary waves from turning into sparkles on distant pools.
export function liquid(own,evening,noise){
 const material=own(new T.ShaderMaterial({
   uniforms:{...evening.optics,noise:{value:noise},night:evening},
   vertexShader:`
     varying vec3 world;
     void main(){
       world=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
   fragmentShader:`
     uniform sampler2D mirrorImage,waterBed,noise;
     uniform mat4 mirrorMatrix,projectionMatrix;
     uniform vec3 sunVector;
     uniform float sunPower,mirrorStrength,night;
     varying vec3 world;
     vec2 project(vec4 p){return p.xy/p.w*.5+.5;}
     float wave(vec2 p,vec2 k,float phase){
       float a=dot(p,k)+phase;
       return sin(a)*(1.-smoothstep(.5,3.6,fwidth(a)));
     }
     void main(){
       bool fountain=world.y<5.;
       vec2 p=world.xz;
       vec2 at=fountain?p-(p.y>0.?vec2(0.,57.):vec2(sign(p.x)*41.,-33.)):p-vec2(-17.,15.6);
       vec2 local=mat2(.990493,.13756,-.13756,.990493)*at;
       float edge=fountain?3.4-length(at):min(15.75-abs(local.x),3.75-abs(local.y));
       vec3 view=normalize(cameraPosition-world);
       float A=wave(p,vec2(6.73,3.6),.68);
       float B=wave(p,vec2(-4.1,9.96),A*.81);
       float C=wave(p,vec2(22.81,-11.9),B*1.38);
       float D=wave(p,vec2(14.8,32.17),A*1.17);
       vec2 slope=vec2(.018*A-.014*B+.013*C+.009*D,.012*A+.019*B-.009*C+.012*D);
       vec2 small=texture2D(noise,p*.57).rg-.51;
       slope+=.043*small;
       float foam=0.;
       if(fountain){
         // Eight streams enter the basin 1.86 m from the axis.
         for(int i=0;i<8;i++){
           float a=float(i)*.78539816;
           vec2 d=at-1.86*vec2(sin(a),cos(a));
           float r=max(length(d),.00001);
           float ripple=sin(49.*r-1.79*a+1.84*small.x);
           slope+=d/r*(.14*ripple+.07*sin(31.*r+a))*exp(-1.88*r)*(1.-smoothstep(.009,.061,fwidth(r)));
           foam+=exp(-75.*r*r)*(.66+.42*ripple+1.87*small.y);
         }
       }
       slope*=.67+.33*smoothstep(.0,.12,edge);
       vec3 N=normalize(vec3(slope.x,1.,slope.y));
       vec3 bending=refract(-view,N,.75019);
       float depth=fountain?.35:1.5;
       float path=depth/max(.37,-bending.y);
       vec3 hit=world+bending*path;
       vec2 under=project(projectionMatrix*viewMatrix*vec4(hit,1.));
       vec2 orig=project(projectionMatrix*viewMatrix*vec4(world,1.));
       vec2 margin=min(under,1.-under);
       float validity=smoothstep(.0,.064,min(margin.x,margin.y))*smoothstep(0.,.21,edge);
       vec3 bed=texture2D(waterBed,mix(orig,under,validity)).rgb;
       // Light focused on the bed at intersecting wave fronts.
       vec2 q=hit.xz+small*.045;
       float a=wave(q,vec2(11.6,5.8),1.03*B);
       float b=wave(q,vec2(-7.4,14.7),1.19*C);
       float caustic=1.-smoothstep(.0,.32,abs(a+b+.48*D));
       vec3 absorbed=exp(-path*vec3(.78,.27,.172));
       vec3 transmitted=bed*absorbed*(.89+.39*caustic*sunPower*.29);
       transmitted+=vec3(.012,.136,.17)*(1.-absorbed)*(.93-.7*night);
       vec2 mirror=project(mirrorMatrix*vec4(world,1.));
       vec2 wobble=(mat3(viewMatrix)*vec3(slope.x,0.,slope.y)).xy;
       mirror+=vec2(-wobble.x,wobble.y)*(.84-.6*view.y)*smoothstep(.014,.36,edge);
       vec3 reflected=texture2D(mirrorImage,clamp(mirror,.001,.999)).rgb;
       float fresnel=.035+.92*pow(1.-clamp(dot(view,N),0.,1.),4.7);
       float solar=max(dot(reflect(-sunVector,N),view),0.);
       float glint=pow(solar,490.)*4.5+pow(solar,48.)*.058;
       vec3 colour=mix(transmitted,reflected,fresnel)+glint*sunPower*vec3(1.,.91,.73);
       colour=mix(colour,vec3(.76,.89,.94)*(.9-.56*night),clamp(foam,0.,.93));
       colour*=.84+.16*smoothstep(.01,.088,edge);
       if(mirrorStrength>=0.)colour=vec3(.044,.184,.201);
       gl_FragColor=vec4(colour,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }))
 return material
}
export function spray(own,noise){
 const m=own(new T.MeshStandardMaterial({
   color:0x47635e,roughness:.068,metalness:.27,transparent:true,opacity:.68,depthWrite:false
 }))
 m.onBeforeCompile=s=>{
   s.uniforms.foam={value:noise}
   s.fragmentShader='uniform sampler2D foam;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 vJet=normalize(vViewPosition);
     vec3 pJet=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
     vec2 hubJet=pJet.z>0.?vec2(0.,57.):vec2(sign(pJet.x)*41.,-33.);
     vec2 rayJet=pJet.xz-hubJet;
     float atJet=length(rayJet)-.92;
     // Split the stream into a fast central core, a ridged air interface,
     // and a diffusing spray where the water breaks up on impact.
     float turbulenceJet=smoothstep(.08,.99,atJet);
     float mistJet=1.-smoothstep(2.08,2.26,pJet.y);
     vec2 uvJet=vec2(rayJet.x+rayJet.y*.732-.19*pJet.y,atJet-pJet.y);
     vec2 grainJet=texture2D(foam,uvJet*vec2(2.31,.57)).rg;
     float shineJet=texture2D(foam,uvJet*vec2(5.36,2.19)+grainJet*.082).r;
     vec3 nJet=normalize(normal+(.03+.14*turbulenceJet)*vec3(grainJet-.5,shineJet-.5));
     vec3 skyJet=(vec4(reflect(-vJet,nJet),0.)*viewMatrix).xyz;
     float rimJet=pow(1.-abs(dot(nJet,vJet)),2.5);
     float flashJet=smoothstep(.42,.91,skyJet.y);
     float airJet=smoothstep(.5,.72,mix(grainJet.g,shineJet,.53));
     float tJet=clamp(.25+.57*turbulenceJet+mistJet,0.,1.);
     vec3 whiteJet=vec3(.77,.91,.99)*clamp(.36+dot(outgoingLight,vec3(.7,1.,.45)),.38,1.);
     outgoingLight+=whiteJet*(.38*rimJet+.51*flashJet+airJet*tJet*.56+mistJet*.25);
     diffuseColor.a=clamp(.28+.58*rimJet+.32*flashJet+.33*airJet*tJet+.18*mistJet,.23,.96);
     #include <opaque_fragment>
   `)
 }
 return m
}
