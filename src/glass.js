import * as T from 'three'
import {skyRadiance} from './studio.js'

// Every pane has access to the whole reflection field, including geometry
// behind the viewer. No screen-space history, camera threshold or sky swap.
export function glazing(own,evening,opts,dust){
 return own(new T.ShaderMaterial({
   side:opts.side??T.FrontSide,vertexColors:true,
   uniforms:{...evening.optics,lamps:evening,dust:{value:dust}},
   vertexShader:`
     centroid varying vec3 point,axis,tint;
     void main(){
       point=(modelMatrix*vec4(position,1.)).xyz;
       axis=mat3(modelMatrix)*normal;
       tint=color;
       gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
     }`,
   fragmentShader:`
     centroid varying vec3 point,axis,tint;
     uniform highp sampler2D reflectedScene;
     uniform sampler2D dust;
     uniform vec3 sunTint,sunVector;
     uniform float sunPower,lamps;
     ${skyRadiance}
     vec4 field(int i){return texelFetch(reflectedScene,ivec2(i&1023,i>>10),0);}
     // Watertight bounds are inflated one millimetre by the decoder.
     bool traceRay(vec3 origin,vec3 d,out vec3 light){
       vec3 inv=1./mix(d,vec3(1.e-7),lessThan(abs(d),vec3(1.e-7)));
       int end=int(field(0).w),i=0;
       float nearest=1.e6;
       vec3 albedo=vec3(0.),N=vec3(0.);
       while(i<end){
         vec4 lo=field(i),hi=field(i+1);
         vec3 a=(lo.xyz-origin)*inv,b=(hi.xyz-origin)*inv;
         vec3 front=min(a,b),back=max(a,b);
         float nearT=max(max(front.x,front.y),max(0.,front.z));
         float farT=min(min(back.x,back.y),min(nearest,back.z));
         if(farT<nearT){i=int(lo.w);continue;}
         i+=2;
         int stop=i+3*int(hi.w);
         while(i<stop){
           vec4 start=field(i),u=field(i+1),v=field(i+2);
           i+=3;
           vec3 s=origin-start.xyz,p=cross(d,v.xyz),q=cross(s,u.xyz);
           float det=dot(u.xyz,p);
           vec3 hit=vec3(dot(s,p),dot(d,q),dot(v.xyz,q))/det;
           if(hit.z>.003&&hit.z<nearest&&min(hit.x,hit.y)>=0.&&hit.x+hit.y<=1.){
             nearest=hit.z;
             N=cross(u.xyz,v.xyz);
             albedo=vec3(start.w,u.w,v.w);
           }
         }
       }
       if(nearest>=1.e6)return false;
       N=normalize(N);
       N=faceforward(N,d,N);
       vec3 key=sunTint*(sunPower*.302*max(0.,dot(N,sunVector)));
       vec3 ambient=mix(vec3(.297,.326,.371),vec3(.144,.152,.214),night)*(.88+.31*N.y);
       light=albedo*(key+ambient);
       return true;
     }
     void main(){
       vec3 incident=normalize(point-cameraPosition);
       vec3 outward=normalize(axis);
       outward=faceforward(outward,incident,outward);
       vec2 coord=vec2(point.x+point.z*.843,point.y+point.z*.225);
       vec2 wash=texture2D(dust,coord*vec2(.178,.025)).rg-.5;
       float grit=texture2D(dust,coord*1.482).r-.5;
       vec3 ray=reflect(incident,normalize(outward+vec3(.00058*wash.x,.00047*wash.y,.00042*wash.x)));
       float cosV=clamp(-dot(incident,outward),0.,1.);
       float fresnel=.362+.597*pow(1.-cosV,4.3);
       vec3 reflection;
       if(!traceRay(point+.012*outward,ray,reflection)){
         vec3 floorLight=vec3(.306,.294,.268)*(.21+.176*sunPower)*mix(vec3(1.),vec3(.41,.52,.79),night);
         vec2 paving=point.xz+ray.xz*(point.y/max(.024,-ray.y));
         float lod=clamp(log2(1.+.07*length(paving)),0.,8.);
         float grain=textureLod(dust,paving*.0089,lod).r-.515;
         floorLight*=1.+.195*grain;
         reflection=mix(floorLight,skyRadiance(ray),smoothstep(-.064,.01,ray.y));
         float spec=pow(max(0.,dot(ray,sunVector)),1800.);
         reflection+=.78*sunPower*sunTint*spec;
       }
       // Behind the plate the interior contributes a low continuous diffuse
       // return. The actual jambs, mullions and eaves supply the subdivisions.
       vec3 transmitted=mix(vec3(.019,.036,.046)+tint*.083,vec3(.053,.045,.037),lamps);
       vec3 result=mix(transmitted,reflection*vec3(.87,.97,1.),fresnel);
       result*=1.+.058*wash.x+.041*grit;
       gl_FragColor=vec4(result,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }))
}
