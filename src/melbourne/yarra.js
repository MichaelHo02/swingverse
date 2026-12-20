import {pave,southEdge} from './grade.js'
import {gardens} from './gardens.js'
import {promenade} from './promenade.js'
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET,WATER,crossing,steel,ashlar,granite,planks,lamp,asphalt} from '../island/water/kit.js'
import {river} from '../island/water/river.js'
import {mirror} from '../island/water/mirror.js'
import {aerial} from '../render/aerial.js'
import data from './river.json' with {type:'json'}

const {banks,roads}=data
const step=5,half=(banks.length-1)*step/2
export function bank(z,side){
  const row=Math.min(banks.length-1,Math.max(0,(z+half)/step))
  const i=Math.min(banks.length-2,Math.floor(row))
  return banks[i][side]+(banks[i+1][side]-banks[i][side])*(row-i)
}

export const wet=(x,z)=>Math.abs(z)<=half&&x>bank(z,0)&&x<bank(z,1)

// Endpoints overlap the quay so bridge decks and the bank share a floor.
export const bridges=[
  ['Princes Bridge',377,-298,522,-298,29],
  ['Evan Walker Bridge',335,-30,451,-65,6],
  ['Sandridge Bridge',317,126,430,245,10],
  ['Queens Bridge',302,301,433,332,22],
  ['Kings Bridge',347,613,508,691,30],
  ['Spencer Street Bridge',394,864,548,864,30]
]

function bridge(ctx,b,[name,x,z,endX,endZ,width]){
  const dx=endX-x,dz=endZ-z,len=Math.hypot(dx,dz)
  const {frame,world,yaw}=crossing([x,z],[dx,dz])
  const walk=width<12
  b.push(frame)
  b.box(0,STREET-.54,len/2,width,1.08,len,walk?planks:asphalt)
  ctx.solid(...world(0,STREET-.54,len/2),width,1.08,len,{yaw,tag:'bridge'})
  for(const sign of [-1,1]){
    const edge=sign*(width/2-.2)
    b.box(edge,STREET-.58,len/2,.6,1.2,len,ashlar)
    b.box(edge,STREET+1.13,len/2,.16,.16,len,steel)
    ctx.solid(...world(edge,STREET+.58,len/2),.25,1.16,len,{yaw,tag:'rail'})
    if(!walk){
      b.box(sign*(width/2-1.8),STREET+.05,len/2,3,.1,len,granite)
      for(let d=4;d<len;d+=9)b.box(sign*1.4,STREET+.024,d,.14,.04,4,0xffe2a1)
    }
    for(let d=0;d<len;d+=2.5){
      const lit=d%20===0
      const h=lit?5:1.1
      b.box(edge,STREET+h/2,d,.15,h,.15,steel)
      if(lit)b.sphere(edge,STREET+h,d,.32,.49,.32,lamp,7,5)
    }
    // The iron arches of Princes Bridge, in three spans.
    if(name==='Princes Bridge')for(let i=0;i<3;i++){
      const arc=[]
      for(let j=0;j<=18;j++){
        const t=j/18
        const y=STREET-3.7+10.8*t*(1-t),s=len*(i+t)/3
        arc.push([edge,y,s])
        b.box(edge,(y+STREET)/2,s,.22,STREET-y,.25,steel)
      }
      b.line(arc,.35,steel,6)
    }
  }
  for(const t of [1/3,2/3]){
    b.box(0,WATER-1,len*t,width+1.2,6,3.6,granite)
    ctx.solid(...world(0,WATER-1,len*t),width+1.2,6,3.6,{yaw,tag:'pier'})
  }
  b.pop()
}

// The street grid and council road polygons stop short of some decks.
function approach(b,x,z,a,c,width){
  const len=Math.hypot(a-x,c-z)
  b.push(crossing([x,z],[a-x,c-z]).frame)
  b.box(0,STREET+.044,len/2,width,.012,len,asphalt)
  for(const sign of [-1,1]){
    b.box(sign*(width/2-1.5),STREET+.067,len/2,3,.06,len,granite)
    for(let d=3;d<len-2;d+=9)b.box(sign*1.4,STREET+.065,d,.14,.02,4,0xffe2a1)
  }
  b.pop()
}

function terrain(ctx,b){
  const land={kind:'stone',color:0x665967}
  for(let i=0;i<banks.length-1;i++){
    const z=i*step-half
    for(const side of [0,1]){
      const a=banks[i][side],c=banks[i+1][side],s=side?1:-1
      const outer=side?3100:-3100
      b.quad([a,STREET,z],[c,STREET,z+step],[outer,STREET,z+step],[outer,STREET,z],land)
      b.quad([a,WATER-3,z],[c,WATER-3,z+step],[c,STREET,z+step],[a,STREET,z],granite)
      if(Math.abs(z)>1020)continue
      const width=side?10:5
      b.quad([a,STREET+.04,z],[c,STREET+.04,z+step],[c+s*width,STREET+.04,z+step],
        [a+s*width,STREET+.04,z],side?planks:ashlar)
      if(i%5===0&&Math.abs(z)<940&&!bridges.some(r=>Math.abs(z-r[side?4:2])<r[5]/2+4)){
        b.rod([a+s,STREET,z],[a+s,STREET+4,z],.1,steel,6)
        b.sphere(a+s,STREET+4,z,.32,.5,.32,lamp,6,4)
        if(side){
          // Keep trunks on the inland edge, clear of the promenade walk.
          b.rod([a+9,STREET,z],[a+9,STREET+5,z],.22,0x614735,7)
          for(let j=0;j<3;j++){
            const u=a+9+1.22*Math.cos(i+2*j),v=z+1.22*Math.sin(i+2*j)
            const h=STREET+5.4+.6*j
            b.rod([a+9,STREET+3.2,z],[u,h,v],.13,0x614735,5)
            b.sphere(u,h,v,2,2.18,2.14,[0x426444,0x627f48,0x779246][j],7,5)
          }
          b.box(a+2,STREET+.44,z+3,.78,.14,3,planks)
          for(const k of [2,4])b.box(a+2,STREET+.2,z+k,.62,.42,.25,steel)
        }
      }
    }
  }
  for(const s of [-1,1])b.box(0,STREET-.5,s*(3100+half)/2,6200,1,3100-half,land)
  // Only the eastern hill continues past Flinders. A single rectangle
  // extending to x=350 would cover the inside bend of the Yarra.
  for(const [x,lo,hi] of [[southEdge,-3100,-520],[232,-520,985]]){
    const y=STREET-.001
    pave(b,[[-3100,y,lo],[-3100,y,hi],[x,y,hi],[x,y,lo]],land)
  }
  for(const ring of roads){
    const outline=[]
    for(let i=0;i<ring.length;i+=2)outline.push(new Vector2(ring[i],ring[i+1]))
    const points=outline.map(p=>[p.x,STREET+.03,p.y])
    for(const [i,j,k] of ShapeUtils.triangulateShape(outline,[]))pave(b,[points[k],points[j],points[i]],asphalt)
  }
  approach(b,310,-296,377,-298,29)
  approach(b,310,864,394,864,30)
  approach(b,310,632,347,613,27)
  approach(b,433,332,506,349,22)
  approach(b,522,-298,570,-298,29)
  approach(b,548,864,607,864,28)
  for(const r of bridges)bridge(ctx,b,r)
}

export function waterfront(ctx,blocks){
  ctx.crossing=true
  ctx.waterAt=wet
  const b=new Batch()
  terrain(ctx,b)
  promenade(ctx,bank,bridges)
  gardens(ctx,bank)
  b.build(ctx,{name:'Yarra and Southbank'})
  const boxes=[]
  for(const [x,z,w,d,h,yaw] of blocks){
    if(w*d<18||wet(x,z)||h<12||(h<65&&Math.abs(x-bank(z,0))>260))continue
    boxes.push(x,z,w,d,yaw*100,h)
  }
  const glass=mirror(ctx,{boxes,sites:[],towers:[]})
  river(ctx,aerial,[180,-half,2050,half],{margin:0,cell:5,glass})
}
