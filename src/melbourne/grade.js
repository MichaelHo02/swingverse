// Relative relief, in metres. Each row is local z, median structure base
// (AHD), sample count. Tie in to the existing flat grid at Lonsdale.
// Keep the two public entrances and steps on a common Swanston landing.
import levels from './levels.json' with {type:'json'}
const datum=14,limit=-450,fall=.08
const profile=levels.map(([z,h])=>[z,Math.max(0,h-datum)])
const landing=profile.find(([z])=>z===-296)[1]
profile.splice(6,2,[-350,landing],[-182,landing])
const cap=x=>Math.max(0,(limit-x)*fall)
export function elevation(x,z){
  if(x>=limit||z>=profile.at(-1)[0])return 0
  if(z<=profile[0][0])return Math.min(cap(x),profile[0][1])
  let a=0,b=profile.length-1
  while(b-a>1){
    const i=(a+b)>>1
    if(z<profile[i][0])b=i
    else a=i
  }
  const [u,h]=profile[a],[v,k]=profile[b]
  return Math.min(cap(x),h+(k-h)*(z-u)/(v-u))
}

// Clip long road faces at every change of slope. Interpolating just the
// two ends of a tram rail would leave it floating over Elizabeth Street.
function split(vertices,f){
  const left=[],right=[]
  let p=vertices.at(-1),a=f(p)
  for(const q of vertices){
    const b=f(q)
    if((a<0&&b>0)||(a>0&&b<0)){
      const t=a/(a-b),m=p.map((v,i)=>v+t*(q[i]-v))
      left.push(m)
      right.push(m)
    }
    if(b<=0)left.push(q)
    if(b>=0)right.push(q)
    p=q
    a=b
  }
  return [left,right]
}

export function pave(b,points,style){
  function face(poly){
    if(poly.length<3)return
    const v=poly.map(([x,y,z])=>[x,y+elevation(x,z),z])
    for(let i=2;i<v.length;i++)b.tri(v[0],v[i-1],v[i],style)
  }
  if(points.every(p=>p[0]>=limit))return face(points)
  let [rest,flat]=split(points,p=>p[0]-limit)
  face(flat)
  for(let i=0;i<profile.length&&rest.length>=3;i++){
    const [z,h]=profile[i],[u,k]=profile[i-1]??[z-1,h]
    const [panel,tail]=split(rest,p=>p[2]-z)
    rest=tail
    if(panel.length<3)continue
    const [top,ramp]=split(panel,p=>h+(k-h)*(z-p[2])/(z-u)-cap(p[0]))
    face(top)
    face(ramp)
  }
  face(rest)
}

// Short pieces (street signs, tram shelters, kerbs and tree trunks).
export function drape(mesh){
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+elevation(p.getX(i),p.getZ(i)))
  mesh.geometry.boundingBox=null
  mesh.geometry.boundingSphere=null
}
