import {roadElevation as elevation} from './grade.js'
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
// Route 30 passes Russell, Queen and King without stopping. Keep the
// traffic signal keys at every intersection, including those three.
export const laTrobeStops=new Map([
  [-760,'8  EXHIBITION ST'],[-296,'6  CENTRAL  STATE LIBRARY'],
  [-64,'5  MELBOURNE CENTRAL'],[400,'3  FLAGSTAFF STATION'],[864,'1  SPENCER ST']
])
const inner=junctions.slice(1,-1)
export const stops=x=>x===-696?[...laTrobeStops.keys()]:inner
const cycle=600
function schedule(x,side){
  const served=stops(x)
  const route=side>0?junctions:junctions.slice().reverse()
  const keys=[]
  for(const [i,z] of route.entries()){
    const time=30*i+6-phase(x,z,true)
    if(served.includes(z)){
      keys.push([time-9,z-57*side,0],[time-6,z-57*side,0])
    }
    keys.push([time,z,12*side])
  }
  // Reverse short of Spring Street. Only the western terminus is off-map.
  if(side>0)keys[0]=[keys[0][0]+4,-939,0]
  else keys[keys.length-1]=[keys.at(-1)[0]-4,-939,0]
  if(x===-232){
    // Bourke ends at Southern Cross station, before Spencer Street.
    if(side<0)keys[0]=[keys[0][0]+4,811,0]
    else keys[keys.length-1]=[keys.at(-1)[0]-4,811,0]
  }else if(side<0)keys.unshift([keys[0][0]-15,route[0]-185*side,12*side])
  else keys.push([keys.at(-1)[0]+15,route.at(-1)+185*side,12*side])
  return interpolate(keys)
}

function interpolate(keys){
  return t=>{
    if(t<keys[0][0])return keys[0][1]
    for(let i=1;i<keys.length;i++){
      const [a,p,v]=keys[i-1],[b,q,w]=keys[i]
      if(t>=b)continue
      const u=(t-a)/(b-a)
      return p+(q-p)*u*u*(3-2*u)+(b-a)*u*(1-u)*(v*(1-u)-w*u)
    }
    return keys.at(-1)[1]
  }
}

// The same Hermite timetable in the other direction through the grid.
// Each through movement takes the opposing signal window at a crossing.
export const platforms=[
  [-635,'8  STATE LIBRARY'],[-176,'BOURKE ST'],[276,'13  FED SQUARE'],[678,'14  ARTS PRECINCT']
]
function swanston(side){
  const keys=[]
  function point(slot,x,speed,signal=false){
    const time=(side>0?slot:cycle-slot)+(signal?6-phase(x,x>310?-298:-296,false):0)
    keys.push([time,x,side*speed])
  }
  for(const [slot,x] of [[0,-894],[30,-696],[60,-464],[90,-232],[120,0],[150,232],
    [171,330],[210,618],[240,921],[256,1130],[270,1190]]){
    const junction=slot>0&&slot<270&&slot%30===0
    point(slot,x,slot>0&&slot<270?10:0,junction)
    const stop=platforms.find(([u])=>u>x&&u<x+70)
    if(stop){
      point(slot+8,stop[0],0)
      point(slot+12,stop[0],0)
    }
  }
  return interpolate(side>0?keys:keys.reverse())
}
export const centre=x=>-296-2*Math.min(1,Math.max(0,(x-310)/67))
const slope=(x,z,across)=>across?(elevation(x+13,z)-elevation(x-13,z))/26:
  (elevation(x,z+13)-elevation(x,z-13))/26
export function trams(ctx,street){
  const fleet=[]
  for(const [x,name,count] of lines){
    const inbound=schedule(x,-1),outbound=schedule(x,1)
    for(let i=0;i<count*2;i++){
      const mesh=car(ctx,name+' Street tram')
      const offset=30*(Math.floor(i*10/count)+lines.findIndex(line=>line[0]===x))
      const at=t=>{
        const time=((t+offset+5)%cycle+cycle)%cycle-5
        const eastbound=time<270
        const z=eastbound?inbound(time):outbound(time-270)
        // Cross to the opposite track while rolling out of a terminus.
        const distance=eastbound?(x===-232?811-z:100):z+939
        const u=Math.min(1,Math.max(0,distance/36))
        return [x+(eastbound?-1:1)*1.9*(2*u*u*(3-2*u)-1),z]
      }
      fleet.push({mesh,at})
    }
  }
  const south=swanston(1),north=swanston(-1)
  for(let i=0;i<5;i++){
    const mesh=car(ctx,'Swanston Street tram')
    const at=t=>{
      const time=(t+120*i+cycle)%cycle,down=time<300
      const x=down?south(time):north(time)
      return [x,centre(x)+(down?-1.9:1.9)]
    }
    fleet.push({mesh,at,across:true})
  }
  function update(t){
    for(const {mesh,at,across} of fleet){
      const [x,z]=at(t)
      mesh.position.set(x,street+.25+elevation(x,z),z)
      mesh.rotation.set(-Math.atan(slope(x,z,across)),across?Math.PI/2:0,0,'YXZ')
    }
  }
  update(0)
  ctx.tick(update)
  ctx.movers=t=>fleet.map(({at,across})=>{
    const [x,z]=at(t)
    return {x,y:street+1.97+elevation(x,z),slope:slope(x,z,across),yaw:across?Math.PI/2:0,
      z,w:2.65,h:3.13,d:26.9,tag:'tram',grip:true,roof:true}
  })
}
