import {Batch} from '../world/batch.js'

const cream={kind:'paint',color:0xf1e5c8}
const jade={kind:'paint',color:0x077352}
const glass={kind:'glass',color:0x203449}
const trim={kind:'iron',color:0x393541}
const light={kind:'light',color:0xffde8e}

// Articulated low-floor car with a pantograph reaching the Collins St wire.
function car(ctx){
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
  return b.build(ctx,{name:'Collins Street tram',dynamic:true,shadow:false})
}

export const stops=[-717,-336,-21,211,443,675]
const dwell=5
const stations=[-1060,...stops,1060]
const cycle=(stations.at(-1)-stations[0])/12+dwell*(stations.length-1)
function position(seconds,side){
  let time=((seconds%cycle)+cycle)%cycle
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],duration=(b-a)/12
    if(time<=duration+dwell){
      const u=Math.min(1,time/duration)
      return a+(b-a)*u*u*(3-2*u)+side*19
    }
    time-=duration+dwell
  }
  return stations[0]+side*19
}

export function trams(ctx,street){
  const fleet=[-1,1].flatMap(side=>[0,1,2,3].map(i=>{
    const mesh=car(ctx)
    const at=t=>position(side*t+cycle*(i+.31)/4,side)
    mesh.position.set(side*1.9,street+.25,at(0))
    return {mesh,at}
  }))
  ctx.tick(t=>{
    for(const {mesh,at} of fleet)mesh.position.z=at(t)
  })
  // Stable slots, with each end of the loop beyond the playable track.
  ctx.movers=t=>fleet.map(({mesh,at},id)=>({
    id,x:mesh.position.x,y:street+1.97,z:at(t),w:2.65,h:3.13,d:26.9,
    tag:'tram',grip:true,roof:true
  }))
}
