import {fedEntrance} from './flinders.js'
import {chamfer,edges,bands,fins,outline,rect} from '../island/landmarks/kit.js'
import {rng} from '../world/batch.js'
import {inset} from '../world/bridge/landing/relief.js'

const zinc={kind:'zinc',color:0x858793},glass={kind:'glass',color:0x285668}
const metal={kind:'iron',color:0x293043},silver={kind:'zinc',color:0xc3c2b8}
const stone=[0xd8b49f,0x9e7267,0xd3a290,0xb27e71,0xe9baa2].map(color=>({kind:'stone',color}))

// Fed Square's pinwheel. Split a 2:1 right triangle into five smaller
// similar triangles. Opposing panels share the long diagonal.
function panel(b,x,y,w,h,random,glazed){
  const fill=()=>glazed?(random()<.72?glass:0x59818b):
    random()<.14?zinc:stone[Math.floor(random()*stone.length)]
  for(const s of [1,-1]){
    const pt=(u,v)=>[x+s*w*(u-.5),y+s*h*(v-.5),.06]
    const o=pt(0,0),a=pt(1,0),c=pt(0,1),p=pt(.2,.8),q=pt(.6,.4),m=pt(.5,0),n=pt(.1,.4)
    for(const [u,v,t] of [[o,p,c],[o,m,n],[n,q,p],[n,m,q],[m,a,q]])b.tri(u,v,t,fill())
    for(const [u,v] of [[o,p],[n,q],[n,m],[q,m],[a,c]])b.rod(u,v,.049,glazed?silver:metal,4)
  }
}

function pavilion(b,solid,random,x,z,w,d,h,yaw,glazed=false,base=0){
  b.push(x,base,z,yaw)
  const k=Math.min(w,d)*.16
  const rim=chamfer(0,0,w/2,d/2,k)
  solid(x,base+h/2,z,w-2*k,h,d,yaw)
  solid(x,base+h/2,z,w,h,d-2*k,yaw)
  edges(b,rim,(b,len,i)=>{
    inset(b,0,2.36,0,len,4.72,glass)
    for(let j=.5;j<len;j+=2.4)b.box(j-len/2,2.35,.14,.17,4.7,.26,metal)
    const rows=Math.max(1,Math.round((h-4.7)/4.1)),cols=Math.max(1,Math.round(len/8))
    const u=len/cols,v=(h-4.7)/rows
    for(let a=0;a<cols;a++)for(let j=0;j<rows;j++)
      panel(b,(a+.5)*u-len/2,4.7+(j+.5)*v,u,v,random,glazed||i%2===1||a%6===3)
  })
  bands(b,rim,[4.7,h],metal,{d:.28,h:.31})
  for(let i=0;i<rim.length;i+=2){
    const j=(i+2)%rim.length
    b.tri([0,h,0],[rim[j],h,rim[j+1]],[rim[i],h,rim[i+1]],zinc)
  }
  outline(b,rim,h,silver,.14)
  b.pop()
}

export function square(b,block,solid){
  const random=rng(2002)
  // Paved civic court and the western edge of the railway deck.
  for(let i=0;i<28;i++)for(let j=0;j<41;j++){
    const x=247+i*5,z=-311-j*5
    const p=[x,.06,z],q=[x+5,.06,z],r=[x+5,.06,z-5],s=[x,.06,z-5]
    b.tri(p,q,r,stone[Math.floor(random()*5)])
    b.tri(p,r,s,stone[Math.floor(random()*5)])
  }
  const hall=(...args)=>pavilion(b,solid,random,...args)
  fedEntrance(b,block,solid)
  hall(258,-331,15,34,18.8-5.88,-.09,true,5.88)
  hall(281,-399,54,33,22.5,.08)
  hall(280,-436,55,23,21,-.05)
  hall(319,-486,134,48,24,-.14)
  hall(365,-414,30,42,20.4,-.16)
  hall(359,-343,32,24,14.4,.21)
  // Glazed atrium with exposed steel lattice and a folded roof.
  hall(317,-441,17,51,19,0,true)
  fins(b,rect(317,-441,8.5,25.5),0,19,silver,{step:5,w:.25,d:.5})
  for(let i=0;i<6;i++){
    const z=-466.5+i*8.5
    const p=[308.5,19,z],q=[325.5,19,z],r=[308.5,19,z+8.5],s=[325.5,19,z+8.5]
    const peak=[i%2?313:321,25,z+4.25]
    for(const [a,c] of [[p,q],[q,s],[s,r],[r,p]]){
      b.tri(a,peak,c,glass)
      b.rod(a,peak,.17,silver,5)
    }
    solid(317,20.5,z+4.25,12,3,6)
  }
  // The glass shard beside the Swanston entrance has an inclined skyline.
  const peak=[254,26,-346]
  for(const [a,c] of [[[-7,-15],[7,-15]],[[7,-15],[7,15]],[[7,15],[-7,15]],[[-7,15],[-7,-15]]]){
    const p=[258+a[0],18.8,-331+a[1]],q=[258+c[0],18.8,-331+c[1]]
    b.tri(p,q,peak,glass)
    for(let i=0;i<5;i++)b.rod([p[0]+(q[0]-p[0])*i/5,18.8,p[2]+(q[2]-p[2])*i/5],peak,.09,silver,4)
  }
  solid(257,20.5,-336,9,3.4,15)
  // Orchard seating on the open edges, out of the main diagonal walk.
  for(const [x,z] of [[277,-324],[287,-323],[299,-324],[314,-316],[336,-318],[337,-378],[351,-382],[365,-383]]){
    block(x,.32,z,5.5,.64,3.2,stone[1])
    b.box(x,.69,z,5.6,.12,3.3,0xbe834f)
    b.rod([x,.7,z],[x,5,z],.19,0x5e4034,7)
    for(let j=-1;j<=1;j++)b.sphere(x+j,5.5+j*.45,z+j*.69,2.6,2.25,2.35,j===0?0x769343:0x536c3d,7,4)
  }
  // Public screen on the square-facing wall and a low stage.
  b.push(281,0,-399,.08)
  b.box(0,12,17,23,12,.95,metal)
  inset(b,0,12,17.51,22,11,0x173058)
  for(let i=0;i<7;i++){
    const x=-10.5+i*3
    b.tri([x,7,17.55],[x+3,7,17.55],[x+3,9+i%3*3,17.55],i%2?0x46b9cc:0xff9645)
  }
  b.pop()
  block(283,.45,-377,25,.9,8,zinc,.08)
  for(let i=0;i<5;i++)block(333+i*1.25,.14+i*.11,-391,1.25,.28+i*.22,26,stone[i])
}
