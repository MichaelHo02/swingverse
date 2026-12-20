// Intersect Vicmap contours with streets and intermediate rows in local metres.
// See README.md for the exact WFS query, vintage and attribution.
import {readFileSync,writeFileSync} from 'node:fs'
const rows=[-745,-696,-636,-580,-520,-464,-408,-350,-296,-232,-174,-116,-58,0,58,115,175,232]
const columns=[-1100,-1000,-900,-830,-760,-690,-620,-570,-520,-405,-350,-296,-240,-182,-120,-64,0,84,168,230,300,350,400,460,515,570,632,696,760,864,985]
const cuts=rows.map(()=>[])
const {features,numberMatched}=JSON.parse(readFileSync(process.argv[2]))
if(numberMatched!==undefined&&numberMatched!==features.length)throw Error('Truncated WFS response')
for(const {geometry:g,properties:{altitude:h}} of features){
  if(g.type!=='LineString'||!Number.isFinite(h))throw Error('Expected Vicmap contour lines')
  let last
  for(const [lon,lat] of g.coordinates){
    const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
    const x=.341*e-.94*n+11,z=600-.94*e-.341*n
    if(last){
      const [a,b]=last
      for(const [i,v] of rows.entries())if((a<=v)!==(x<=v))
        cuts[i].push([b+(z-b)*(v-a)/(x-a),h])
    }
    last=[x,z]
  }
}
const levels=rows.map((x,i)=>{
  const line=cuts[i].sort(([a],[b])=>a-b)
  if(line.length<30)throw Error('Insufficient contour coverage at '+x)
  return [x,columns.map(z=>{
    const k=line.findIndex(([v])=>v>=z)
    if(k<=0)throw Error('Missing contour bracket at '+[x,z])
    const [a,h]=line[k-1],[b,t]=line[k]
    return Math.round(10*(h+(t-h)*(z-a)/(b-a)))/10
  })]
})
console.log(levels.length*columns.length,'samples from',cuts.flat().length,'crossings')
writeFileSync(new URL('../../src/melbourne/levels.json',import.meta.url),
  JSON.stringify({columns,levels})+'\n')
