// Local metres. Rows run north to south and columns east to west.
// Use the same triangular facets for road paving and physical support.
import survey from './levels.json' with {type:'json'}
const {columns,levels}=survey
export const southEdge=350
const rows=levels.map(([x])=>x).concat(southEdge)
// Relative to 10 m AHD. Cap the transitions to horizontal entrances,
// concourses and railway decks rather than flattening whole neighbourhoods.
const datum=10
const heights=levels.map(([x,samples])=>samples.map((h,j)=>{
  const z=columns[j]
  let y=Math.max(0,h-datum)
  function landing(x0,x1,z0,z1,level){
    const distance=Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1))
    const allowance=.078*distance
    y=Math.min(level+allowance,Math.max(level-allowance,y))
  }
  landing(-745,-580,-350,-182,11.5) // Library and Melbourne Central
  landing(-350,115,-405,0,0) // Mall, arcades and Swanston precinct
  landing(-350,0,-1100,-900,20) // Parliament and Treasury stairs
  landing(-350,115,760,985,0) // Southern Cross
  landing(58,115,515,985,0) // Rialto launch
  landing(175,southEdge,-520,985,0) // Federation Square, station and river
  return Math.min(y,.08*(southEdge-x),.075*(985-z))
}))
heights.push(columns.map(()=>0))

// Limit abrupt drops where a historical cutting meets a modern level deck.
// Propagate the permitted rise in both directions along each grid axis.
function limit(axis,read,write){
  for(const step of [1,-1]){
    for(let i=step>0?1:axis.length-2;i>=0&&i<axis.length;i+=step){
      const cap=read(i-step)+.08*Math.abs(axis[i]-axis[i-step])
      if(read(i)>cap)write(i,cap)
    }
  }
}
for(const row of heights)limit(columns,j=>row[j],(j,y)=>row[j]=y)
for(const j of columns.keys())limit(rows,i=>heights[i][j],(i,y)=>heights[i][j]=y)

function interval(axis,p){
  let a=0,b=axis.length-1
  while(b-a>1){
    const i=(a+b)>>1
    if(p<axis[i])b=i
    else a=i
  }
  return a
}

export function elevation(x,z){
  if(x>=southEdge||z>=985)return 0
  const i=interval(rows,x),j=interval(columns,z)
  const u=Math.max(0,(x-rows[i])/(rows[i+1]-rows[i]))
  const v=Math.max(0,(z-columns[j])/(columns[j+1]-columns[j]))
  const a=heights[i][j],b=heights[i+1][j+1]
  return u>=v?a*(1-u)+heights[i+1][j]*(u-v)+b*v:
    a*(1-v)+heights[i][j+1]*(v-u)+b*u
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
  if(points.every(p=>p[0]>=southEdge)||points.every(p=>p[2]>=985))return face(points)
  // Split only at the grid lines crossed by this polygon. Outside the
  // survey rectangle elevation is constant along the outlying axis.
  function strips(poly,axis,k,emit){
    let lo=Infinity,hi=-Infinity
    for(const p of poly){lo=Math.min(lo,p[k]);hi=Math.max(hi,p[k])}
    if(hi<=axis[0]||lo>=axis.at(-1))return emit(poly,-1)
    let i=lo<axis[0]?-1:interval(axis,lo)
    while(i+1<axis.length&&axis[i+1]<hi){
      const [piece,next]=split(poly,p=>p[k]-axis[i+1])
      if(piece.length>=3)emit(piece,i)
      poly=next
      i++
    }
    if(poly.length>=3)emit(poly,i===axis.length-1?-1:i)
  }
  strips(points,rows,0,(band,i)=>strips(band,columns,2,(cell,j)=>{
    if(i<0||j<0)return face(cell)
    const dx=rows[i+1]-rows[i],dz=columns[j+1]-columns[j]
    const diagonal=p=>(p[0]-rows[i])*dz-(p[2]-columns[j])*dx
    if(cell.every(p=>diagonal(p)>=0)||cell.every(p=>diagonal(p)<=0))return face(cell)
    for(const triangle of split(cell,diagonal))face(triangle)
  }))
}

// Short pieces (street signs, tram shelters, kerbs and tree trunks).
export function drape(mesh){
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+elevation(p.getX(i),p.getZ(i)))
  mesh.geometry.boundingBox=null
  mesh.geometry.boundingSphere=null
}
