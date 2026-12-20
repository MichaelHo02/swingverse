// Cross-sections through Vicmap Hydro at 5 metre intervals. Keep the main
// channel rather than the small return channels behind piers.
import {readFileSync,writeFileSync} from 'node:fs'
const features=file=>JSON.parse(readFileSync(file)).features
function project([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n]
}
const outline=features(process.argv[2]).find(f=>f.properties.name==='YARRA RIVER').geometry.coordinates[0].map(project)
const banks=[]
const half=1450
for(let z=-half;z<=half;z+=5){
  const hits=[]
  for(let i=1;i<outline.length;i++){
    const [a,b]=outline[i-1],[c,d]=outline[i]
    if((b>z)===(d>z))continue
    const x=a+(c-a)*(z-b)/(d-b)
    if(x>210&&x<2300)hits.push(x)
  }
  hits.sort((a,b)=>a-b)
  if(hits.length<2)throw Error('Missing bank at '+z)
  banks.push([+hits[0].toFixed(1),+hits.at(-1).toFixed(1)])
}
const roads=[]
for(const {geometry:g,properties:p} of features(process.argv[3])){
  if(!g||!p.streetname||/Bridge$|Promenade|Wharf|Walk$/.test(p.streetname))continue
  for(const polygon of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    const points=polygon[0].slice(0,-1).map(project)
    const [x,z]=points[0]
    if(x>1100||Math.abs(z)>1015||x<banks[Math.round((z+half)/5)][1])continue
    if(points.some(([u,v])=>Math.abs(v)>1030||u>1250||u<(banks[Math.round((v+half)/5)]?.[1]??0)-1))continue
    roads.push(points.flatMap(pair=>pair.map(n=>+n.toFixed(1))))
  }
}
const rows=a=>a.map(row=>JSON.stringify(row)).join(',\n')
writeFileSync(new URL('../../src/melbourne/river.json',import.meta.url),
  '{"banks":[\n'+rows(banks)+'],\n"roads":[\n'+rows(roads.sort())+']}\n')
console.log(banks.length,'cross sections,',roads.length,'road polygons')
