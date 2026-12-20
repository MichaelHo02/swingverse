// Vicmap Hydro Water Area Polygon. Select by persistent feature ID.
import {readFileSync,writeFileSync} from 'node:fs'
const {features}=JSON.parse(readFileSync(process.argv[2]))
const pond=features.find(f=>f.properties.pfi===8184169)
if(pond?.geometry.type!=='Polygon'||pond.properties.feature_type_code!=='wb_lake')
  throw Error('Expected Treasury Gardens ornamental lake')
const ring=pond.geometry.coordinates[0].slice(0,-1).flatMap(([lon,lat])=>{
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(x=>+x.toFixed(2))
})
if(ring.length<30||ring.some((n,i)=>i%2?n< -1200||n> -1135:n<92||n>131))
  throw Error('Check basin extent against terrain grid')
writeFileSync(new URL('../../src/melbourne/pond.json',import.meta.url),JSON.stringify(ring)+'\n')
