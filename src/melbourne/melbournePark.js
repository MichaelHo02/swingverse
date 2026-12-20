import {chamfer,edges} from '../island/landmarks/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const pale={kind:'zinc',color:0xdce0e2},slate={kind:'zinc',color:0x767f91}
const frame={kind:'iron',color:0x384255},glass={kind:'glass',color:0x406a80}
const copper={kind:'zinc',color:0xb96540},fold={kind:'zinc',color:0xe69967}
const lamp={kind:'light',color:0xffeed4,glow:-1},blue={kind:'paint',color:0x166dba}
const navy={kind:'paint',color:0x193960},paving={kind:'stone',color:0xc2b7ac}
const both=[-1,1],axis=-.4905

// The main bowl and the eastern annexe share the survey's long axis.
// Use one transform for visible geometry and all climbing surfaces.
function local(b,solid,[x,z],yaw){
  b.push(x,0,z,yaw)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function hit(u,y,v,w,h,d,a=0){
    solid(x+c*u+s*v,y,z-s*u+c*v,w,h,d,yaw+a)
  }
  function box(u,y,v,w,h,d,m,a=0){
    b.box(u,y,v,w,h,d,m,a)
    hit(u,y,v,w,h,d,a)
  }
  return {hit,box}
}

function shell(b,hit,ring,h,metal,low){
  edges(b,ring,(b,len,i)=>{
    const j=(2*i+2)%ring.length
    const x=ring[2*i],z=ring[2*i+1],u=ring[j],v=ring[j+1]
    hit((x+u)/2,h/2,(z+v)/2,len,h,.6,Math.atan2(z-v,u-x))
    b.box(0,h/2,0,len,h,.6,glass)
    for(let y=4.8;y<h;y+=4.8)b.box(0,y,.32,len,.48,.28,frame)
    const n=Math.ceil(len/(low?5.5:3.1)),w=len/n
    for(let k=0;k<n;k++){
      const a=k*w-len/2
      b.box(a,h/2,.46,.16,h,.38,metal)
      if(!low)b.box(a+w/2,3.84,.38,w-.35,.09,.1,lamp)
    }
    b.box(0,h-.86,.35,len,1.72,.8,metal)
  })
}

// A closed cap or an annular roof. Horizontal strips match the clipped
// corners and leave the centre opening completely free for a swing.
function roof(b,hit,ring,h,depth,m,hole){
  const [a,c]=hole??[0,0]
  const zs=ring.filter((_,i)=>i%2)
  const cuts=[...new Set([...zs,-c,c])].sort((u,v)=>u-v)
  function bounds(z){
    const xs=[]
    for(let i=0;i<ring.length;i+=2){
      const j=(i+2)%ring.length,l=ring[i+1],r=ring[j+1]
      if(l===r||z<Math.min(l,r)||z>Math.max(l,r))continue
      xs.push(ring[i]+(ring[j]-ring[i])*(z-l)/(r-l))
    }
    return [Math.min(...xs),Math.max(...xs)]
  }
  for(let i=1;i<cuts.length;i++){
    const z=cuts[i-1],end=cuts[i],n=Math.ceil((end-z)/2)
    const [l,r]=bounds(z),[u,v]=bounds(end)
    function slab(x1,x2,x3,x4){
      for(const y of [h,h-depth])b.quad([x1,y,z],[x3,y,end],[x4,y,end],[x2,y,z],m)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,p=x1+(x3-x1)*t,q=x2+(x4-x2)*t
        hit((p+q)/2,h-depth/2,z+t*(end-z),q-p,depth,(end-z)/n)
      }
    }
    if(z>=-c&&end<=c){
      slab(l,-a,u,-a)
      slab(a,r,a,v)
    }else slab(l,r,u,v)
  }
}

function court(b,box,hit,low){
  box(0,.25,0,42,.5,23,blue)
  b.box(0,.508,0,23.77,.012,10.97,0x1054a6)
  for(const s of both){
    for(const z of [4.115,5.485])b.box(0,.52,s*z,23.77,.015,.075,pale)
    b.box(s*11.885,.52,0,.08,.015,10.97,pale)
    b.box(s*6.4,.52,0,.075,.015,8.23,pale)
    b.rod([0,.5,s*6.4],[0,1.59,s*6.4],.055,frame)
    b.rod([0,1.59,s*6.4],[0,1.414,0],.032,pale)
  }
  b.box(0,.52,0,12.8,.015,.07,pale)
  hit(0,.97,0,.07,.94,12.8)
  for(let j=-31;j<=31;j++)b.box(0,.97,j*.2,.014,.92,.015,frame)
  for(let i=0;i<5;i++)b.box(0,.57+i*.176,0,.015,.014,12.8,frame)
  // Sunken court, retaining wall, two rakes of blue seating and aisle gaps.
  for(let i=0;i<24;i++){
    const w=21+1.02*i,d=11.5+.97*i,y=3.5+i*.62+(i>=12?1.15:0)
    const m=i===0||i===12?navy:i%2?0x315991:0x25467b
    for(const s of both){
      box(s*(w+.51),y/2,0,1.02,y,d*2+1.94,m)
      box(0,y/2,s*(d+.485),w*2,y,.97,m)
      // Rake the four corners back towards the clipped façade.
      const cut=3.5+i*.54
      for(const t of both){
        const angle=s*t*Math.PI/4
        const x=s*(w-cut/2+.49),z=t*(d-cut/2+.49)
        box(x,y/2,z,cut*Math.SQRT2+1.6,y,1.49,m,angle)
        if(i&&!low)b.box(x+s*.35,y+.17,z+t*.35,cut*Math.SQRT2-.6,.34,.16,navy,angle)
      }
      if(i===0||low&&i%2)continue
      for(let j=-3;j<=3;j++){
        b.box(w*j/3.5,y+.17,s*(d+.81),w/3.5-.89,.34,.13,navy)
        b.box(s*(w+.86),y+.17,d*j/3.5,.14,.34,d/3.5-.75,navy)
      }
    }
  }
  for(const s of both){
    b.push(s*20.99,1.97,0,-s*Math.PI/2)
    lettering(b,'MELBOURNE',0,0,.036,1.27,pale)
    b.pop()
  }
}

function turnstiles(b,width){
  for(let i=-width;i<=width;i++){
    const x=i*3.2
    b.box(x,1.66,.71,3.14,3.32,.14,frame)
    for(const s of both){
      b.box(x+s*.75,1.57,.81,1.4,2.87,.12,glass)
      b.box(x+s*.135,1.36,.92,.055,.81,.08,pale)
    }
    b.box(x,3.59,.81,3.12,.49,.16,navy)
    b.box(x,3.57,.91,1.67,.105,.08,lamp)
  }
}

function forecourt(b,hit,x,z,yaw,w){
  b.push(x,0,z,yaw)
  turnstiles(b,Math.floor(w/9))
  b.box(0,.025,9,w,.05,18,paving)
  for(let j=-w/2;j<=w/2;j+=4)b.box(j,.06,9,.092,.02,18,slate)
  for(const s of both){
    for(const d of [5,15]){
      const a=s*(w/2-3)
      b.box(a,.46,d,4,.92,1.74,slate)
      b.box(a,.98,d,4.1,.12,1.86,pale)
      for(let i=-2;i<=2;i++)b.sphere(a+i*.72,1.19,d,.68,.45,.71,0x4f6942,6,4)
      hit(x+a*Math.cos(yaw)+d*Math.sin(yaw),.52,z-a*Math.sin(yaw)+d*Math.cos(yaw),4,1.04,1.74,yaw)
    }
    b.box(s*(w/2-7),3,15,.19,6,.19,frame)
    b.box(s*(w/2-7),6.1,15,1.4,.16,.61,lamp)
    b.box(s*(w/2-7)-s*.7,4.13,15,1.22,2.63,.09,blue)
  }
  b.pop()
}

function rodLaver(b,block,solid,low){
  const {box,hit}=local(b,solid,[1000,-1060],axis)
  const ring=chamfer(0,0,63,56,25)
  shell(b,hit,ring,24,pale,low)
  court(b,box,hit,low)
  // Close the drop behind the top row without blocking the court.
  roof(b,hit,ring,18.91,18.91,navy,[45.48,34.78])
  roof(b,hit,ring,24,1.2,slate,[30,25])
  for(const s of both){
    // The two leaves are parked above the end stands.
    box(s*46,25.1,0,32,2.2,53,pale)
    for(let i=-12;i<=12;i++)b.box(s*46,26.26,i*2,31.96,.12,.14,slate)
    box(0,25,s*26.9,125,2,1.2,frame)
    for(let j=-8;j<8;j++){
      const a=j*7.75
      b.rod([a,26,s*26.9],[a+3.875,29,s*26.9],.18,pale,6)
      b.rod([a+3.875,29,s*26.9],[a+7.75,26,s*26.9],.18,pale,6)
      b.box(a+3.875,23.14,s*25,6.3,.46,.61,lamp)
    }
    box(0,29,s*26.9,124,.45,.48,pale)
    b.box(0,23.43,s*25,60,1.2,.22,frame)
    b.box(s*30,23.43,0,.24,1.2,50,frame)
    for(let j=0;j<11;j++)b.box(0,24.05,s*(29+j*2.5),72,.1,.19,pale)
    // North and south service pods from 819312 and 806906.
    box(s*73,7.25,0,20,14.5,39,slate)
    for(let i=-8;i<=8;i++)b.box(s*83.1,7.2,i*2.25,.25,14.4,.25,pale)
    b.push(s*83,9,0,s*Math.PI/2)
    b.box(0,0,.27,31,4,.43,frame)
    lettering(b,'ROD LAVER ARENA',0,0,.51,1.95,lamp)
    b.pop()
    box(s*85,5,0,4,.38,32,pale)
    if(s>0)forecourt(b,hit,83,0,Math.PI/2,58)
    b.push(s*30,20.46,0,-s*Math.PI/2)
    b.box(0,0,0,13,4.75,.47,frame)
    b.box(0,0,.26,12.56,4.31,.1,navy)
    lettering(b,'ROD LAVER',0,.78,.33,1.19,lamp)
    lettering(b,'ARENA',0,-.83,.33,1.1,pale)
    b.pop()
    hit(s*30,20.46,0,.5,4.75,13)
  }
  // The glazed eastern entry sits under a deep rounded eave.
  box(0,9,-60,51,18,9,glass)
  b.push(0,0,-79)
  const entry=chamfer(0,0,36,15,7)
  shell(b,(x,y,z,...rest)=>hit(x,y,z-79,...rest),entry,21,pale,low)
  roof(b,(x,y,z,...rest)=>hit(x,y,z-79,...rest),chamfer(0,0,38,17,8),21,.9,pale)
  b.pop()
  b.pop()
}

function margaretCourt(b,block,solid,low){
  const {box,hit}=local(b,solid,[910.62,-1013.64],axis-.255)
  const ring=chamfer(0,0,46,40,8)
  shell(b,hit,ring,18,copper,low)
  roof(b,hit,ring,18,.8,copper)
  for(const s of both){
    box(s*16,18.625,0,31.98,1.25,57,copper)
    for(let j=0;j<16;j++)b.box(s*(j*2+.95),19.29,0,.095,.08,57,fold)
    box(0,18.38,s*29.1,86,.76,.71,frame)
    for(let j=-9;j<9;j++){
      const a=j*4
      b.tri([a,18,s*40],[a+2,14,s*42],[a+4,18,s*40],fold)
      b.tri([a,18,s*40],[a,13,s*40],[a+2,14,s*42],copper)
      b.tri([a,13,s*40],[a+4,13,s*40],[a+2,14,s*42],fold)
      b.tri([a+4,13,s*40],[a+4,18,s*40],[a+2,14,s*42],copper)
    }
    b.push(0,8,s*40,s>0?0:Math.PI)
    b.box(0,0,.64,41,4.4,.45,frame)
    lettering(b,'MARGARET COURT ARENA',0,0,.9,2.17,lamp)
    b.pop()
    box(0,5,s*42,43,.45,4,pale)
  }
  forecourt(b,hit,0,40,0,84)
  b.pop()
}

// Roof slices of 812708 cover both venues. Exclude just the five heights
// in this cluster, retaining the adjacent open show court and bridge.
export const arenas=[
  {name:'Rod Laver Arena',at:[1000,-1060],build:rodLaver,
    contains:(x,z,h)=>x>830&&x<1080&&z> -1150&&z< -935&&[5,9,14,14.5,19].includes(h),
    mirror:[[1000,-1060,126,112,24,axis]]},
  {name:'Margaret Court Arena',at:[910.62,-1013.64],build:margaretCourt,
    contains:()=>false,mirror:[[910.62,-1013.64,92,80,19.25,axis-.255]]}
]
