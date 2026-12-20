import {phase} from '../world/street/fleet.js'
import {Batch} from '../world/batch.js'

const cream={kind:'paint',color:0xf1e5c8}
const jade={kind:'paint',color:0x077352}
const glass={kind:'glass',color:0x203449}
const trim={kind:'iron',color:0x393541}
const light={kind:'light',color:0xffde8e}

// Articulated low-floor car with a pantograph reaching the Collins St wire.
function car(ctx,name){
  const b=new Batch()
  for(const z of [-9,0,9]){
    b.box(0,.48,z,2.3,.6,9,trim)
    b.box(0,1.16,z,2.56,.99,8.76,jade)
    b.box(0,2.14,z,2.55,1.2,8.73,glass)
    b.box(0,2.98,z,2.61,.57,8.8,cream)
    b.box(0,3.34,z,1.99,.29,5.5,trim)
    for(const side of [-1,1]){
      b.box(side*1.29,1.37,z,.05,.23,8.76,cream)
      for(let j=-4;j<=4;j+=2)b.box(side*1.282,2.1,z+j,.08,1.3,.095,cream)
      b.box(side*1.3,1.59,z-2.9,.07,2.21,1.48,trim)
      for(const v of [-.34,.34])b.box(side*1.34,1.62,z-2.9+v,.04,2.08,.61,glass)
    }
  }
  for(const end of [-1,1]){
    b.box(0,2.86,end*13.42,1.76,.43,.08,trim)
    b.box(0,2.85,end*13.47,1.27,.13,.04,light)
    for(const side of [-1,1]){
      b.box(side*.89,1.01,end*13.4,.42,.19,.1,light)
      b.box(side*1.14,2.1,end*13.4,.18,1.3,.1,cream)
    }
  }
  b.beam([0,3.4,0],[0,5.08,1.8],.15,.12,trim)
  b.beam([0,5.08,1.8],[0,6.67,.15],.11,.1,trim)
  b.box(0,6.67,.15,1.5,.07,.14,trim)
  return b.build(ctx,{name,dynamic:true,shadow:false})
}

export const junctions=[-992,-760,-528,-296,-64,168,400,632,864]
export const lines=[
  [0,'Collins',4], [232,'Flinders',2], [-232,'Bourke',2], [-696,'La Trobe',2]
]
// The fleet releases a car queue on each 30 s signal. Centre the tram in
// the same green window, allowing room for both ends to clear the junction.
// A platform on each side sits upstream of the crossing on its own track.
export const stops=junctions.slice(1,-1)
const cycle=300
function schedule(x,side){
  const route=side>0?junctions:junctions.slice().reverse()
  const keys=[]
  for(const [i,z] of route.entries()){
    const time=30*i+6-phase(x,z,true)
    if(i>0&&i<route.length-1){
      keys.push([time-9,z-57*side,0],[time-6,z-57*side,0])
    }
    keys.push([time,z,12*side])
  }
  keys.unshift([keys[0][0]-15,route[0]-185*side,12*side])
  keys.push([keys.at(-1)[0]+15,route.at(-1)+185*side,12*side])
  // Keep the turnaround outside the playable map. Hold the last point
  // until the timetable repeats, even where the green offsets differ.
  return t=>{
    const time=((t-keys[0][0])%cycle+cycle)%cycle+keys[0][0]
    for(let i=1;i<keys.length;i++){
      const [a,p,v]=keys[i-1],[b,q,w]=keys[i]
      if(time>=b)continue
      const u=(time-a)/(b-a)
      return p+(q-p)*u*u*(3-2*u)+(b-a)*u*(1-u)*(v*(1-u)-w*u)
    }
    return keys.at(-1)[1]
  }
}

export function trams(ctx,street){
  const fleet=[]
  for(const [x,name,count] of lines)for(const side of [-1,1]){
    const position=schedule(x,side)
    for(let i=0;i<count;i++){
      const mesh=car(ctx,name+' Street tram')
      const offset=30*(Math.floor(i*10/count)+lines.findIndex(line=>line[0]===x))
      const at=t=>position(t+offset)
      mesh.position.set(x+side*1.9,street+.25,at(0))
      fleet.push({mesh,at})
    }
  }
  ctx.tick(t=>{
    for(const {mesh,at} of fleet)mesh.position.z=at(t)
  })
  // Stable slots, with each end of the loop beyond the playable track.
  ctx.movers=t=>fleet.map(({mesh,at})=>({
    x:mesh.position.x,y:street+1.97,z:at(t),w:2.65,h:3.13,d:26.9,
    tag:'tram',grip:true,roof:true
  }))
}
