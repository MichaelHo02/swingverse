// Estimate a La Trobe profile from one ground datum per council structure.
// Same projection and 2023 Building Footprints export as build.mjs.
import {readFileSync,writeFileSync} from 'node:fs'
const sites=new Map()
for(const {properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  const q=p.geo_point_2d
  if(!q||!Number.isFinite(p.structure_min_elevation))continue
  const e=(q.lon-144.957)*88040,n=(q.lat+37.81835)*111000
  const x=.341*e-.94*n+11,z=600-.94*e-.341*n
  if(Math.abs(x+696)<90)sites.set(p.structure_id,[z,p.structure_min_elevation])
}
const levels=[]
for(const z of [-1000,-900,-760,-620,-520,-405,-296,-180,-64,0,168,300,400,515,632,760,864,985]){
  const sample=[...sites.values()].filter(([v])=>Math.abs(v-z)<75).map(r=>r[1]).sort((a,b)=>a-b)
  const m=sample.length/2
  if(!m)throw Error('No survey coverage at '+z)
  levels.push([z,Math.round(5*(sample[Math.floor(m)]+sample[Math.ceil(m)-1]))/10,sample.length])
}
console.table(levels)
writeFileSync(new URL('../../src/melbourne/levels.json',import.meta.url),JSON.stringify(levels)+'\n')
