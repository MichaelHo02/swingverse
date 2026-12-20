// One base datum per structure per survey window. Same projection and
// 2023 City of Melbourne Building Footprints export as build.mjs.
import {readFileSync,writeFileSync} from 'node:fs'
const rows=[-696,-580,-464,-350,-232,-116,0,115]
const columns=[-1000,-900,-760,-620,-520,-405,-350,-296,-182,-64,0,168,300,400,515,632,760,864,985]
const sites=rows.map(()=>new Map())
for(const {properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  const q=p.geo_point_2d
  if(!q||!Number.isFinite(p.structure_min_elevation))continue
  const e=(q.lon-144.957)*88040,n=(q.lat+37.81835)*111000
  const x=.341*e-.94*n+11,z=600-.94*e-.341*n
  for(const [i,a] of rows.entries())if(Math.abs(x-a)<90)
    sites[i].set(p.structure_id,[z,p.structure_min_elevation])
}
const levels=rows.map((x,i)=>[x,columns.map(z=>{
  const sample=[...sites[i].values()].filter(([v])=>Math.abs(v-z)<75).map(r=>r[1]).sort((a,b)=>a-b)
  const m=sample.length/2
  if(!m)throw Error('No survey coverage at '+[x,z])
  return [Math.round(5*(sample[Math.floor(m)]+sample[Math.ceil(m)-1]))/10,sample.length]
})])
console.table(levels.map(([x,r])=>[x,...r.map(p=>p[0])]))
writeFileSync(new URL('../../src/melbourne/levels.json',import.meta.url),JSON.stringify({columns,levels})+'\n')
