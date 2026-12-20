// Council 806853. The footprint is centred at z=861.84. Ease the
// approach grades into the level streets on either side of the Yarra.
import {stopLabel} from './platformSigns.js'
import {Batch,STREET,asphalt,granite,steel,lamp,ashlar} from '../island/water/kit.js'

export const spencer=['Spencer Street Bridge',408,862,523,862,32]
export const profile=[[341,0],[390,4],[408,5],[447,5.5],[485,5.5],[523,5],[545,4],[596,0]]
export function spencerRise(x){
  if(x<341)return 0
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[c,k]=profile[i]
    if(x<=c)return h+(x-a)*(k-h)/(c-a)
  }
  return 0
}

// A local Route 96 shuttle on each track. Sample the rail heights
// beneath the two ends to pitch the moving solid with the car.
export const spencerStops=[[314,'124  BATMAN PARK'],[504,'124A  CASINO MCEC']]
export function spencerTram(t,side){
  const time=((t+(side<0?50:0))%100+100)%100
  const leg=time%50,from=time>=50?1:0
  const f=Math.max(0,(leg-6)/44)
  const x=spencerStops[from][0]+(spencerStops[1-from][0]-spencerStops[from][0])*f*f*(3-2*f)
  const a=spencerRise(x-13),b=spencerRise(x+13)
  return [x,862-side*1.66,(a+b)/2,Math.PI/2,(b-a)/26,Math.max(0,Math.min(1,leg*2,(6-leg)*2))]
}

export function spencerBridge(ctx){
  const b=new Batch(),iron={kind:'iron',color:0x35535b}
  const stone={kind:'stone',color:0x525566},paint={kind:'paint',color:0xffefcd}
  const sides=[-1,1],yaw=Math.PI/2
  b.push(0,STREET,862,yaw)
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[c,k]=profile[i],len=c-a,mid=(a+c)/2
    function line(t,y,w,height,style){
      b.beam([t,h+y,a],[t,k+y,c],w,height,style)
    }
    function solid(t,y,w,height,tag){
      ctx.solid(mid,STREET+(h+k)/2+y,862-t,w,height,len+.01,{yaw,slope:(k-h)/len,tag})
    }
    line(0,-.42,32,.94,asphalt)
    solid(0,-.43,32,.94,'bridge')
    for(let t=-14;t<=14;t+=4){
      line(t,-1.23,.22,.7,iron)
      line(t,-1.58,.56,.1,steel)
    }
    for(const s of sides){
      line(s*14.15,.066,3.7,.12,granite)
      line(s*12.25,.1,.18,.11,ashlar)
      line(s*15.8,-.46,.4,1.6,ashlar)
      line(s*15.8,1.18,.14,.14,iron)
      solid(s*15.8,.6,.32,1.2,'rail')
      const count=Math.ceil(len/2)
      for(let j=0;j<count;j++){
        const d=a+j*len/count
        b.box(s*15.8,spencerRise(d)+.73,d,.1,.94,.1,iron)
      }
      for(const t of [.94,2.38])line(s*t,.078,.09,.05,steel)
      for(const t of [3.7,7.8])for(let d=a+1;d<c-3;d+=8)
        b.beam([s*t,spencerRise(d)+.085,d],[s*t,spencerRise(d+3)+.085,d+3],.13,.02,paint)
    }
  }
  for(const d of [447,485]){
    b.box(0,.2,d,31,7.8,2.9,stone)
    b.box(0,3.55,d,32,.7,3.6,ashlar)
    solidPier(d)
  }
  function solidPier(d){
    ctx.solid(d,STREET+.2,862,31,7.8,2.9,{yaw,tag:'pier'})
  }
  for(const d of [292,341,374,408,447,485,523,560,596]){
    const y=spencerRise(d)
    for(const s of sides){
      const t=(d<341?11.8:15.75)*s
      b.box(t,y+.37,d,.78,1.85,1.3,ashlar)
      b.rod([t,y+1,d],[t,y+8,d],.16,iron,8,.085)
      b.box(t,y+8,d,.53,.83,.53,lamp)
      b.box(t,y+8.47,d,.72,.15,.72,iron)
    }
    const reach=d<341?11.8:15.75
    b.beam([-reach,y+6.95,d],[reach,y+6.95,d],.05,.05,iron)
  }
  // Blend the existing grid tracks into the surveyed bridge axis.
  for(const side of sides){
    for(const t of [.94,2.38]){
      b.beam([side*(t+.24)-2,.11,265],[side*t,.11,292],.1,.05,steel)
      b.beam([side*t,.11,292],[side*t,.11,341],.1,.05,steel)
    }
    b.beam([side*1.9-2,6.92,265],[side*1.66,6.92,292],.06,.06,iron)
    const wires=[292,...profile.map(([d])=>d)]
    for(let j=1;j<wires.length;j++){
      const point=d=>[side*1.66,spencerRise(d)+6.92,d]
      b.beam(point(wires[j-1]),point(wires[j]),.06,.06,iron)
    }
    for(const [d,label] of spencerStops){
      const u=side*4.7
      for(const [a,c,h,k] of [[-19,-15,.05,.34],[-15,15,.34,.34],[15,19,.34,.05]]){
        const y=spencerRise(d+a)+h,v=spencerRise(d+c)+k
        b.beam([u,y-.15,d+a],[u,v-.15,d+c],2.8,.3,granite)
        b.beam([side*3.54,y+.012,d+a],[side*3.54,v+.012,d+c],.25,.02,0xffc945)
        ctx.solid(d+(a+c)/2,STREET+(y+v)/2-.15,862-u,2.8,.3,c-a,
          {yaw,slope:(v-y)/(c-a),tag:'platform'})
      }
      for(const delta of [-8,6]){
        const x=d+delta,y=spencerRise(x)
        for(const k of [-3,3])b.box(side*5.93,spencerRise(x+k)+1.74,x+k,.14,2.8,.14,iron)
        b.box(u,y+3.19,x,2.75,.2,8,iron)
        b.box(u,y+3.06,x,.15,.06,6,lamp)
        b.push(u,y+2.82,x,side*Math.PI/2)
        b.box(0,0,0,7.5,.58,.12,0x176352)
        stopLabel(b,label,.08,.32,lamp)
        b.pop()
      }
    }
  }
  b.pop()
  b.build(ctx,{name:'Spencer Street Bridge'})
}
