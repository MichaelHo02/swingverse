import {Batch,STREET,ashlar,asphalt,lamp} from '../island/water/kit.js'
import {kPoint,kYaw,kLevel,upper,lower} from './kingsProfile.js'

const girder={kind:'iron',color:0x385361},steel={kind:'zinc',color:0x89969c}
const concrete={kind:'stone',color:0xb4ada0},paint={kind:'paint',color:0xfff5d8}
const sides=[-1,1]

export function kingsBridge(ctx){
  const b=new Batch()
  // King Street bends under both rail viaducts before the road rises.
  const entry=[[246,632],[277,628],kPoint(-56)]
  for(let i=1;i<entry.length;i++){
    const [x,z]=entry[i-1],[a,c]=entry[i]
    const edge=(j,s)=>j===2?kPoint(-56,s*9.5):[entry[j][0],entry[j][1]-s*9.5]
    const corner=(j,s)=>{const [u,v]=edge(j,s);return [u,STREET+.075,v]}
    b.quad(corner(i-1,-1),corner(i,-1),corner(i,1),corner(i-1,1),asphalt)
    b.beam([x,STREET+.095,z],[a,STREET+.095,c],.22,.02,paint)
  }
  b.push(365,STREET,634,kYaw)
  function solid(u,y,d,w,h,len,tag,slope=0){
    const [x,z]=kPoint(d,u)
    ctx.solid(x,STREET+y,z,w,h,len,{tag,yaw:kYaw,slope})
  }
  function deck(u,width,spans,side){
    for(let i=1;i<spans.length;i++){
      const [a,h]=spans[i-1],[c,k]=spans[i],length=c-a,mid=(a+c)/2
      const slope=(k-h)/length
      function line(t,y,w,depth,style){
        b.beam([t,h+y,a],[t,k+y,c],w,depth,style)
      }
      function strip(t,w,y,style){
        const l=t-w/2,r=t+w/2
        b.quad([l,h+y,a],[l,k+y,c],[r,k+y,c],[r,h+y,a],style)
      }
      line(u,-.39,width,.83,concrete)
      solid(u,(h+k)/2-.38,mid,width,.84,length+.01,'bridge',slope)
      strip(u,width,.072,asphalt)
      if(side){
        strip(side*18,4,.12,ashlar)
        strip(side*16,.18,.132,paint)
      }else strip(0,.32,.104,paint)
      const lane=side?12.8*side:4.75
      for(const t of side?[lane]:[-lane,lane]){
        for(let j=a+1;j<c-3;j+=7)b.beam([t,kLevel(j,spans)+.1,j],[t,kLevel(j+3,spans)+.1,j+3],.13,.018,paint)
      }
      for(let t=u-width/2+1;t<u+width/2;t+=3.3){
        line(t,-1.02,.27,.67,girder)
        line(t,-1.34,.51,.09,steel)
      }
      for(const s of sides){
        const edge=u+s*(width/2-.18)
        line(edge,-.54,.39,1.21,girder)
        line(edge,-1.14,.5,.13,steel)
        line(edge,.27,.38,.5,concrete)
        for(const y of [.72,1.12])line(edge,y,.095,.11,steel)
        solid(edge,(h+k)/2+.57,mid,.35,1.14,length,'rail',slope)
        const n=Math.ceil(length/2.6)
        for(let j=0;j<n;j++){
          const d=a+j*length/n
          b.box(edge,kLevel(d,spans)+.8,d,.1,.71,.12,steel)
        }
      }
    }
  }
  deck(0,19,upper,0)
  for(const s of sides){
    deck(s*14.75,10.5,lower(s),s)
    for(let d=-19;d<=131;d+=25){
      const y=kLevel(d,upper)
      b.rod([s*8.9,y,d],[s*8.9,y+7.5,d],.13,steel,7,.086)
      b.beam([s*8.9,y+7.25,d],[s*6,y+8,d],.14,.14,steel)
      b.box(s*5.7,y+8,d,1.24,.19,.48,lamp)
    }
  }
  // Keep both banks clear beneath the end spans. Each transverse cap
  // carries either the elevated road or one of the two lower decks.
  for(const d of [-20,20,60,100,143]){
    for(const s of [0,-1,1]){
      if(s&&d===143)continue
      const y=kLevel(d,s?lower(s):upper)-1.36,u=s*14.75
      const base=d<0||d>120?0:-4.5
      b.box(u,y-.35,d,s?10:18,.7,1.8,concrete)
      for(const t of s?[u]:[-5.4,5.4]){
        b.box(t,(y+base)/2,d,1.75,y-base,1.8,concrete)
        solid(t,(y+base)/2,d,1.75,y-base,1.8,'pier')
      }
    }
  }
  for(const d of [-5,125]){
    for(let i=-3;i<=3;i++){
      const u=i*5,y=kLevel(d,Math.abs(u)<9.5?upper:lower(Math.sign(u)))
      b.box(u,y-1.42,d,2.2,.14,.44,girder)
      b.box(u,y-1.51,d,1.85,.07,.31,lamp)
    }
  }
  b.pop()
  b.build(ctx,{name:'Kings Bridge split decks'})
}
