import {Batch,STREET,WATER,planks,steel,dark,rng} from '../island/water/kit.js'
import survey from './northbank.json' with {type:'json'}

const grass={kind:'leaf',color:0x758b48},stone={kind:'stone',color:0xb29c87}
const bark={kind:'wood',color:0xb79c82},pine={kind:'wood',color:0xad7351}
const copper={kind:'iron',color:0x668578},metal={kind:'zinc',color:0xb4bbbe}
const leaves=[0x556d4b,0x486d57,0x728447,0x80945e].map(color=>({kind:'leaf',color}))

function parkFloor(ctx,bank){
  const b=new Batch()
  for(const [lo,hi,edge] of [[325,395,()=>291],[415,510,()=>263],
    [650,845,z=>Math.min(329,329-.36*Math.max(0,z-770))]]){
    const y=STREET+.016
    for(let z=lo;z<hi;z+=5){
      const end=t=>bank(t,0)-(lo===325?13:4.8)
      b.quad([edge(z),y,z],[edge(z+5),y,z+5],[end(z+5),y,z+5],[end(z),y,z],grass)
    }
  }
  for(const p of survey.paths){
    const at=i=>[p[i],STREET+.052,p[i+1]]
    for(let j=4;j<p.length;j+=2)b.tri(at(0),at(j),at(j-2),stone)
  }
  b.build(ctx,{name:'Enterprize and Batman park paths',shadow:false})
}

function canopy(ctx,west){
  const b=new Batch(),random=rng(west?41:58)
  for(const [x,z,r,gum] of survey.trees){
    if((z>600)!==west)continue
    const h=3+r*(gum?1.45:1),wood=gum?bark:planks
    b.push(x,STREET,z,random()*6)
    b.rod([0,0,0],[.2,h*.59,0],.25,wood,7,.15)
    ctx.solid(x,STREET+h*.29,z,.45,h*.58,.45,{r:.225,tag:'tree',grip:false})
    for(let i=0;i<3;i++){
      const a=i*2.094,u=r*.52*Math.sin(a),v=r*.52*Math.cos(a),y=h+i*.58
      b.rod([.18,h*.54,0],[u,y,v],.14,wood,5,.055)
      if(!ctx.low)b.sphere(u,y,v,.78*r,.66*r,.8*r,leaves[(i+gum)%4],6,4)
    }
    if(ctx.low)b.sphere(0,h+.55,0,1.14*r,.81*r,1.14*r,leaves[gum],6,4)
    b.pop()
  }
  b.build(ctx,{name:west?'Batman Park river gums':'Enterprize Park grove'})
}

// Abstract timber silhouettes only. The register locates 27 of the 30
// original Scar poles. Leave the painted panels to the original artists.
function poles(ctx,b){
  const random=rng(2001)
  for(const [x,z] of survey.scar){
    const h=5+random(),r=.27+.1*random()
    b.push(x,0,z,random()-.5)
    b.rod([0,0,0],[0,h,0],r,random()<.5?pine:planks,10,r*.86)
    b.rod([0,h,0],[0,h+.03,0],r*.72,bark,10)
    b.sphere(r*.85,h*.47,0,.066,h*.28,r*.54,dark,8,6)
    b.rod([0,.04,0],[0,.2,0],r+.05,steel,10)
    b.pop()
    ctx.solid(x,STREET+h/2,z,r*2,h,r*2,{r,tag:'pole'})
  }
}

// Five nautical figureheads in copper, steel and pine. Keep the wide
// passage between the wharf posts and the river clear for runners.
function wharf(ctx,b,bank){
  for(let z=320;z<395;z+=5){
    const a=bank(z,0),c=bank(z+5,0),y=.068
    b.quad([a-12,y,z],[c-12,y,z+5],[c,y,z+5],[a,y,z],planks)
    b.quad([a+.03,y,z],[c+.03,y,z+5],[c+.03,-.64,z+5],[a+.03,-.64,z],pine)
    if(!ctx.low)for(let j=0;j<10;j++){
      const x=a+(c-a)*j/10
      b.box(x-6,.071,z+j/2,11.94,.008,.026,dark)
    }
    b.rod([a+.22,WATER-STREET,z],[a+.22,.51,z],.27,planks,9)
    b.rod([a+.22,.4,z],[a+.22,.54,z],.29,steel,9)
  }
  for(const [i,[x,z]] of survey.wharf.entries()){
    b.push(x,0,z,-.15)
    b.rod([0,0,0],[0,3.15,0],.54,pine,10,.42)
    for(const y of [.25,2.45,2.87])b.rod([0,y,0],[0,y+.12,0],.56,dark,10)
    b.beam([-1,2.6,0],[1.48,4.15,0],.42,.42,metal)
    b.sphere(.77,3.69,0,.85,.84,.59,copper,7,5)
    b.sphere(1.34,4.4,0,.53,.58,.45,i%2?pine:copper,7,5)
    for(const s of [-1,1]){
      b.rod([-.92,2.64,0],[.93,4.1,s*.75],.095,metal,6)
      if(i===2)b.tri([1,3.8,0],[-1.4,4.83,s*1.27],[-.7,3.47,s*.86],copper)
      else if(i===0||i===4)b.rod([1.25,4.52,s*.28],[.69,5.14,s*.42],.17,metal,6,.02)
      else b.rod([.66,3.86,s*.51],[1.62,3.4,s*.95],.16,pine,6)
    }
    if(i%2===0)b.rod([1.45,4.41,0],[2.37,4.24,0],.32,pine,7,.06)
    b.pop()
    ctx.solid(x,STREET+1.5,z,1.08,3,1.08,{r:.54,tag:'pole'})
    ctx.solid(x+.57,STREET+3.97,z+.09,2.94,2,1.44,{yaw:-.15,tag:'sculpture'})
  }
}

export function northbank(ctx,bank){
  parkFloor(ctx,bank)
  canopy(ctx,false)
  canopy(ctx,true)
  const b=new Batch()
  b.push(0,STREET,0,0)
  poles(ctx,b)
  wharf(ctx,b,bank)
  for(const [x,z] of [[304,337],[305,372],[280,454],[279,478],[365,688],[373,745],[378,792],[349,806]]){
    for(const t of [-1,1])b.box(x,.25,z+t*.86,.54,.5,.13,steel)
    for(let i=-1;i<=1;i++){
      b.box(x+.19*i,.49,z,.17,.1,2.32,planks)
      b.box(x-.27,.82+.16*i,z,.12,.14,2.32,planks)
    }
    ctx.solid(x,STREET+.5,z,.62,1,2.32,{tag:'bench'})
  }
  b.pop()
  b.build(ctx,{name:'Enterprize Wharf and park seating'})
}
