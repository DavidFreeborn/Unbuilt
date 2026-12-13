import * as T from 'three'
import {makeSky} from './studio.js'

// Equinox. Local apparent solar hour and latitude give the celestial
// direction. Local east is -X, north is -Z. Rotations of the designs
// relative to that frame are illustrative.
export function sunAt(hour,latitude){
 const H=(hour-12)*Math.PI/12,L=latitude*Math.PI/180
 return new T.Vector3(Math.sin(H),Math.cos(L)*Math.cos(H),Math.sin(L)*Math.cos(H))
}
export async function daylight(scene,source,hemi,fill,res,renderer,site){
 const [day,dusk,env]=await Promise.all([res.texture('clouds'),res.texture('sunset'),res.lib.sky])
 day.wrapT=dusk.wrapT=T.ClampToEdgeWrapping
 const sky=makeSky(scene,res).material.uniforms
 sky.plate.value=day;sky.dusk.value=dusk
 scene.environment=env
 const smooth=T.MathUtils.smoothstep
 return (hour,extent)=>{
    const dir=sunAt(hour,site.coords[1])
    const elevation=dir.y,az=Math.atan2(dir.x,dir.z)
    const warm=1-smooth(elevation,-.025,.47)
    const night=1-smooth(elevation,-.104,.047)
    const direct=smooth(elevation,-.002,.119)
    sky.azimuth.value=res.evening.angle.value=az
    sky.warmth.value=warm
    sky.night.value=night
    dir.y=Math.max(.042,dir.y)
    source.position.copy(source.target.position).addScaledVector(dir.normalize(),extent*1.76)
    source.color.setHex(0xfff4e1).lerp(new T.Color(0xff9d50),warm)
    source.intensity=(3.55-.52*warm)*direct
    const u=res.evening.optics
    u.sunVector.value.copy(dir)
    u.sunTint.value.copy(source.color)
    u.sunPower.value=source.intensity
    hemi.color.setHex(0xc3d8ff).lerp(new T.Color(0xffdecf),warm).lerp(new T.Color(0xabc9ff),night)
    hemi.groundColor.setHex(0xf4d5af).lerp(new T.Color(0xc7998e),warm)
    hemi.intensity=(env?1.11:1.94)*(1-.3*warm-.28*night)
    fill.intensity=.28*(1-.64*night)
    fill.position.set(-dir.x,.42,-dir.z)
    scene.fog.color.setHex(0xbacddd).lerp(new T.Color(0xfabe91),warm).lerp(new T.Color(0x394969),night)
    sky.haze.value.copy(scene.fog.color)
    scene.environmentIntensity=.79-.32*warm-.267*night
    scene.environmentRotation.y=-az
    res.evening.value=1-smooth(elevation,-.057,.145)
    renderer.toneMappingExposure=1.04+.09*warm
 }
}