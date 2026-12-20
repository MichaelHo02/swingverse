// 806142. Along the straight part of the viaduct the survey strips
// run at yaw .3209. Local d increases south, u increases east.
import {Batch,STREET,asphalt,steel,lamp} from '../island/water/kit.js'
import {kLevel} from './kingsProfile.js'

const yaw=Math.PI/2+.3209,c=Math.cos(yaw),s=Math.sin(yaw)
export const southPoint=(d,u)=>[900+s*d+c*u,610+c*d-s*u]
export const access=side=>[[side>0?-176:-186,0],[-140,1.8],[-75,6.8],[-37.25,9.6],[37.25,12.8],[59,13]]
const girder={kind:'iron',color:0x454e54},stone={kind:'stone',color:0xc5bfb3}
const paint={kind:'paint',color:0xfff2c6}
export function southWay(ctx){
  const b=new Batch()
  b.push(900,STREET,610,yaw)
  function body(t,y,d,w,h,len,tag,slope=0){
    const [x,z]=southPoint(d,t)
    ctx.solid(x,STREET+y,z,w,h,len,{yaw,tag,slope})
  }
  function deck(t,w,profile,ramp){
    const sign=Math.sign(t)
    for(let i=1;i<profile.length;i++){
      const [a,h]=profile[i-1],[e,k]=profile[i],len=e-a,mid=(a+e)/2
      function line(u,y,width,height,style,tag){
        b.beam([u,h+y,a],[u,k+y,e],width,height,style)
        if(tag)body(u,(h+k)/2+y,mid,width,height,len+.01,tag,(k-h)/len)
      }
      line(t,-.38,w,.84,asphalt,'bridge')
      for(const side of [-1,1]){
        const edge=t+side*(w/2-.15)
        line(edge,-.35,.3,.96,stone)
        line(edge-side*.3,.072,.15,.025,paint)
        if(ramp?side===sign||a<59:side!==sign||e<=-176||a>=110){
          line(edge,.49,.3,.95,stone,'rail')
          line(edge,1,.31,.08,steel)
        }
      }
      for(let j=0;j<4;j++){
        const u=t+w*(j-1.5)/4
        line(u,-1.42,.19,1.26,girder)
        line(u,-2.05,.5,.1,steel)
      }
      for(let d=a+1;d<e-3;d+=7)b.beam([t,kLevel(d,profile)+.08,d],
        [t,kLevel(d+3,profile)+.08,d+3],.16,.025,paint)
    }
  }
  // Fan out from the single Crown opening before separating the decks.
  b.box(0,12.57,-205,24.7,.94,54,asphalt)
  body(0,12.57,-205,24.7,.94,54,'bridge')
  b.box(0,13.07,-205,.25,.04,54,paint)
  for(const side of [-1,1]){
    const road=side*7.1,ramp=side*17.1
    b.box(12.2*side,13.49,-205,.3,.98,54,stone)
    body(12.2*side,13.49,-205,.3,.98,54,"rail")
    deck(road,10.5,[[-178,13],[-176,13],[110,13],[238,13]],false)
    const grades=access(side)
    deck(ramp,9.5,[...grades,[90,13]],true)
    // The merge tapers into the main carriageway after the ramp crest.
    const u=side*12.35,v=side*21.85
    b.beam([v,13.5,90],[u,13.5,110],.32,1,stone)
    const corners=[[u,13.05,90],[u,13.05,110],[v,13.05,90]]
    b.tri(...(side>0?corners:corners.reverse()),asphalt)
    const [x,z]=southPoint(100,(u+v)/2)
    ctx.solid(x,STREET+13.5,z,.32,1,Math.hypot(20,u-v),
      {yaw:yaw+Math.atan2(u-v,20),tag:'rail'})
    for(let j=0;j<10;j++){
      const width=9.5*(1-j/10)
      body(u+side*width/2,12.62,91+2*j,width,.84,2,'bridge')
    }
    for(const d of [-146,-110,-75,-37.25,37.25,75,110,149,188,227]){
      const top=13-2.1
      b.box(road,top/2,d,2.3,top,2.2,stone)
      body(road,top/2,d,2.3,top,2.2,'pier')
      b.box(road,top-.48,d,10,.96,2.4,stone)
      if(d>=-110&&d<=75){
        const y=kLevel(Math.min(59,d),grades)-2.1
        b.box(ramp,y/2,d,1.9,y,2,stone)
        body(ramp,y/2,d,1.9,y,2,'pier')
        b.box(ramp,y-.42,d,9,.84,2.2,stone)
      }
      const pole=side*2
      b.rod([pole,13,d],[pole,21,d],.13,steel,7,.08)
      b.beam([pole,20.9,d],[road,21.6,d],.14,.14,steel)
      b.box(road,21.5,d,1.3,.2,.55,lamp)
    }
  }
  b.pop()
  b.build(ctx,{name:'Kings Way southern viaduct'})
}
