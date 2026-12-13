import * as T from 'three'
export function contact(person,own){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const g=c.getContext('2d')
 for(const dir of [0,-1,1]){
   g.save()
   g.translate(64+dir*13,59-dir*5)
   g.scale(dir?.31:.98,dir?.52:.83)
   const paint=g.createRadialGradient(0,0,0,0,0,64)
   paint.addColorStop(0,dir?'rgba(28,17,8,.79)':'rgba(46,29,12,.37)')
   paint.addColorStop(1,'rgba(28,17,8,0)')
   g.fillStyle=paint;g.fillRect(-64,-64,128,128);g.restore()
 }
 const tex=own(new T.CanvasTexture(c))
 tex.colorSpace=T.SRGBColorSpace
 const m=own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 const shadow=new T.Mesh(own(new T.PlaneGeometry(1.08,1.04)),m)
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.002
 shadow.raycast=()=>{}
 person.add(shadow)
}

export function studioLight(own){
 const panel=document.createElement('canvas')
 panel.width=256;panel.height=128
 const ctx=panel.getContext('2d')
 const light=ctx.createLinearGradient(0,0,0,128)
 for(const [level,tone] of [[0,'#cad8f0'],[.4,'#fffbf1'],[.48,'#fff8d8'],[.5,'#4b4d45'],[.54,'#69604a'],[.65,'#dad0b8'],[1,'#f2eee1']])light.addColorStop(level,tone)
 ctx.fillStyle=light;ctx.fillRect(0,0,256,128)
 const texture=own(new T.CanvasTexture(panel))
 texture.colorSpace=T.SRGBColorSpace
 texture.mapping=T.EquirectangularReflectionMapping
 return texture
}


export const skyRadiance=`
     uniform sampler2D plate,dusk;
     uniform float warmth,night;
     uniform float azimuth;
     uniform vec3 haze;
     vec3 skyRadiance(vec3 ray){
       float u=.60+(atan(ray.x,ray.z)-azimuth)*.15915494;
       float v=asin(clamp(ray.y,0.,1.))*.62683+.0155;
       vec3 noon=textureLod(plate,vec2(u,v),0.).rgb;
       vec3 sunset=textureLod(dusk,vec2(u,v),0.).rgb;
       vec3 colour=mix(pow(noon,vec3(1.46,1.25,1.07)),sunset*mix(vec3(1.05,.69,.52),vec3(.46,.58,1.),smoothstep(.012,.29,v)),warmth);
       colour=mix(colour,vec3(.048,.082,.171)*(.65+colour.b*.85),night);
       return mix(haze,colour,smoothstep(.0,.093,ray.y));
     }`

// The photographed sun and the key light turn together.
export function makeSky(scene,res){
 const material=res.own(new T.ShaderMaterial({
   uniforms:res.evening.optics,
   side:T.BackSide,depthWrite:false,toneMapped:false,
   vertexShader:`
     varying vec3 skyDir;
     void main() {
       skyDir=position;
       vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
       gl_Position=p.xyww;
     }`,
   fragmentShader:`
     varying vec3 skyDir;
     ${skyRadiance}
     void main(){
       gl_FragColor=vec4(skyRadiance(normalize(skyDir)),1.);
       #include <colorspace_fragment>
     }`
 }))
 const sphere=new T.Mesh(res.own(new T.SphereGeometry(2,32,16)),material)
 sphere.frustumCulled=false;sphere.renderOrder=1000;scene.add(sphere)
 return sphere
}
// Reflections in lacquer, marble and gilding use a blurred, low-resolution
// environment. The high-resolution plate is kept separate from the PMREM.
export function probe(texture,res,warm){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=warm?'#845936':'#937d5e';ctx.fillRect(0,0,512,256)
 ctx.fillStyle=warm?'#705535':'#4f5039';ctx.fillRect(0,119,512,17)
 ctx.save();ctx.translate(0,256);ctx.scale(1,-1)
 ctx.drawImage(texture.image,0,1,512,131);ctx.restore()
 const map=res.own(new T.CanvasTexture(c))
 map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping
 return map
}
