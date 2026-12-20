// City of Melbourne 2023 Building Footprints. See README.md for attribution.
import {readFileSync,writeFileSync} from 'node:fs'
import {area,clean,grain,rectangles} from '../../src/island/polygon.js'

const {features}=JSON.parse(readFileSync(process.argv[2]))
// Local metres. Collins Street runs toward -z, with the origin near Queen St.
function local([lon,lat]){
  const e=(lon-144.957)*88040, n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n]
}
const boxes=[]
for(const {geometry:g,properties:p} of features){
  const height=p.footprint_max_elevation-p.structure_min_elevation
  if(!g||!Number.isFinite(height)||height<3)continue
  for(const polygon of g.type==='Polygon'?[g.coordinates]:g.coordinates){
    const [x,z]=local(polygon[0][0])
    if(x< -780||x>1150||z< -1150||z>1020)continue
    const rings=polygon.map(r=>clean(r.slice(0,-1).flatMap(local)))
    if(rings[0].length<6||Math.abs(area(rings[0]))<16)continue
    const yaw=-grain(rings[0]),c=Math.cos(yaw),s=Math.sin(yaw)
    const rects=rectangles(rings.filter(r=>r.length>=6),yaw,3,14)
    for(let k=0;k<rects.length;k+=4){
      const [l,b,r,t]=rects.slice(k,k+4),u=(l+r)/2,v=(b+t)/2
      if((r-l)*(t-b)<3)continue
      boxes.push([c*u+s*v,c*v-s*u,r-l,t-b,height,yaw].map((v,i)=>+v.toFixed(i===5?4:2)))
    }
  }
}
if(!boxes.length)throw Error('No CBD footprints found')
boxes.sort((a,b)=>b[4]-a[4]||a[0]-b[0]||a[1]-b[1])
writeFileSync(new URL('../../src/melbourne/blocks.json',import.meta.url),'[\n'+boxes.map(b=>JSON.stringify(b)).join(',\n')+'\n]\n')
console.log(boxes.length,'building solids')
