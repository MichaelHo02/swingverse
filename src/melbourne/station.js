import {Batch} from '../world/batch.js'

// Flinders and Swanston. The survey models the dome as a flat 39.8 m
// extrusion. Keep its footprint as a drum and give the copper roof its arc.
export const drum=(x,z,h)=>h===39.8&&Math.abs(x-261.5)<2&&Math.abs(z+258)<10

export function station(ctx,street){
  const b=new Batch()
  const copper={kind:'zinc',color:0x398478},gold={kind:'stone',color:0xe7ae4f}
  const cream={kind:'stone',color:0xffe1ad},dark={kind:'iron',color:0x353346}
  const red={kind:'brick',color:0xa44f3c}
  b.push(261.5,street,-258)
  b.rod([0,19,0],[0,28,0],9.4,gold,24,8.8)
  b.rod([0,27,0],[0,28,0],9.6,cream,24)
  b.sphere(0,28,0,9.25,9.8,9.25,copper,24,14)
  for(let i=0;i<16;i++){
    b.push(0,0,0,i*Math.PI/8)
    const arc=[]
    for(let j=0;j<=8;j++){
      const t=j*Math.PI/16
      arc.push([0,28+9.9*Math.sin(t),9.34*Math.cos(t)])
    }
    b.line(arc,.105,cream,5)
    b.box(0,24,9.05,1.64,3.7,.25,dark)
    b.pop()
  }
  b.rod([0,37,0],[0,40,0],1.5,gold,10,1.2)
  b.rod([0,40,0],[0,43,0],1.9,copper,10,.06)
  for(const [y,r,h] of [[23.5,9,9],[30,8.8,4],[34,6.8,4],[37,4,2],[39,1.5,2]]){
    ctx.solid(261.5,street+y,-258,r*2,h,r*2,{r})
  }
  b.pop()
  // Repeating red-brick bays and arched windows along Flinders Street.
  b.push(247,street,-243,-Math.PI/2)
  for(let i=0;i<28;i++){
    const x=i*7.35
    b.box(x,10,0,7.35,20,1,gold)
    b.box(x-3.42,10,.62,.62,20,.6,red)
    for(const y of [3.4,10.2,16.1]){
      b.box(x,y,.55,3.45,4,.24,dark)
      b.rod([x,y+2,.51],[x,y+2,.79],1.75,dark,12)
      b.box(x,y,.72,.21,4.2,.17,cream)
      b.box(x,y-2,.75,4.5,.3,.56,cream)
    }
  }
  b.box(99,20.4,0,206,1.2,1.9,cream)
  b.box(99,5.8,2,206,.39,5,copper)
  b.pop()
  ctx.solid(247,street+10,-144,1,20,206,{})
  b.build(ctx,{name:'Flinders Street Station'})
}
