// Generic exterior shop bays for exposed survey walls along the Hoddle Grid.
// Keep these separate from the named laneway shops and landmark entrances.
import {inside} from '../island/polygon.js'
import segments from './lanes.json' with {type:'json'}
import {avenues,crossings} from './streets.js'
import {elevation} from './grade.js'

const frames={kind:'iron',color:0x292839}
const sill={kind:'stone',color:0x90766e}
const brass={kind:'iron',color:0xe3b77d}
const panes=[0x26334a,0x36415a,0x485567,0x524459,0x513938].map(color=>({kind:'glass',color}))
const cloth=[0x0b5852,0x963932,0x313044,0x94632d,0x345064].map(color=>({kind:'cloth',color}))

// Test the original curved road polygons rather than a grid centre line.
// Chinatown and the hill up to Spring Street have individual façades.
const sideRoads=segments.filter(([,name])=>
  ['Flinders Lane','Little Collins Street','Little Bourke Street','Little Lonsdale Street'].includes(name))
  .map(([,name,ring])=>{
    const x=ring.filter((_,i)=>i%2===0),z=ring.filter((_,i)=>i%2)
    return {name,ring,minX:Math.min(...x),maxX:Math.max(...x),minZ:Math.min(...z),maxZ:Math.max(...z)}
  })

function facesLane(x,z){
  return sideRoads.some(r=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ&&
    !(r.name==='Little Bourke Street'&&z< -296)&&inside([r.ring],x,z))
}

export function facesStreet(x,z,angle,front){
  if(x>310||x< -780||z< -1040||z>930)return false
  const s=Math.sin(angle),c=Math.cos(angle)
  return Math.abs(s)>.95&&avenues.some(v=>Math.abs((v-x)/s-front-17)<6)||
    Math.abs(c)>.95&&crossings.some(v=>Math.abs((v-z)/c-front-17)<6)||
    Math.abs(s)>.9&&facesLane(x+(front+2)*s,z+(front+2)*c)
}

export function storefront(b,x,z,angle,front,a,seed,low){
  const s=Math.sin(angle),c=Math.cos(angle)
  const floor=u=>elevation(x+front*s+u*c,z+front*c-u*s)-elevation(x,z)
  function panel(l,r,y,t,d,style){
    const v=front+d
    b.quad([l,y,v],[r,y,v],[r,t,v],[l,t,v],style)
  }
  const count=Math.min(low?5:10,Math.max(1,Math.round(a/3.6)))
  for(let i=0;i<count;i++){
    const l=2*a*i/count-a,r=l+2*a/count,m=(l+r)/2
    const y=floor(m),e=y+3.56
    const tone=cloth[(seed+Math.floor(i/2))%cloth.length]
    // Step the shelter and transom with the shop. Run glazing and kick
    // plates below the downhill corner so no daylight shows underneath.
    const foot=Math.min(floor(l),y,floor(r))-.16
    panel(l,r,foot,e,.025,panes[(seed+i)%panes.length])
    panel(l,r,foot,y+.28,.05,sill)
    panel(l,r,e-.85,e-.73,.06,frames)
    panel(l,l+.15,foot,e,.07,frames)
    panel(r-.15,r,foot,e,.07,frames)
    if(!low){
      const door=l+Math.min(1.65,(r-l)*.4)
      panel(door-.08,door+.08,foot,e-.75,.08,frames)
      panel(door-.27,door-.21,y+.82,y+1.42,.09,brass)
      for(let u=door+1.7;u<r-.6;u+=1.7)panel(u,u+.075,y+.25,e,.08,frames)
    }
    const depth=seed%4===0?.26:1.46
    const v=front+depth
    for(const h of [e,e-.13]){
      const q=[[l,h,front],[l,h,v],[r,h,v],[r,h,front]]
      b.quad(...(h===e?q:q.reverse()),tone)
    }
    panel(l,r,e-.41,e+.02,depth,tone)
    if(!low)panel(l,r,e-.39,e-.34,depth+.01,brass)
  }
}
