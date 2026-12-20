// Council 806853. The footprint is centred at z=861.84. Ease the
// approach grades into the level streets on either side of the Yarra.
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
  for(const d of [408,447,485,523]){
    const y=spencerRise(d)
    for(const s of sides){
      const t=15.75*s
      b.box(t,y+.37,d,.78,1.85,1.3,ashlar)
      b.rod([t,y+1,d],[t,y+8,d],.16,iron,8,.085)
      b.box(t,y+8,d,.53,.83,.53,lamp)
      b.box(t,y+8.47,d,.72,.15,.72,iron)
    }
    b.beam([-15.75,y+7,d],[15.75,y+7,d],.05,.05,iron)
  }
  for(const t of [-1.66,1.66])for(const [a,c] of [[408,447],[447,485],[485,523]])
    b.beam([t,spencerRise(a)+6.6,a],[t,spencerRise(c)+6.6,c],.06,.06,iron)
  b.pop()
  b.build(ctx,{name:'Spencer Street Bridge'})
}
