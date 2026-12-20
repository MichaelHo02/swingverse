// Sections [distance east, north lip, south lip, rail bed]. Keep the
// rectangular park surface outside the same opening as the graded hill.
import {split} from './grade.js'

export const sections=[
  [545,270,353,-3.35],[650,270,354,-3.35],[700,272,356,-3.35],
  [750,277,366,-3.35],[800,288,381,-3.35],[835,299,396,-3.35],
  [865,313,413,-3.35],[900,330,437,-1.55],[932,350,464,0]
]
export function limits(d){
  if(d<545||d>932)return
  let i=1
  while(d>sections[i][0])i++
  const a=sections[i-1],b=sections[i],t=(d-a[0])/(b[0]-a[0])
  return [1,2,3].map(k=>a[k]+t*(b[k]-a[k]))
}

export function railFloor(x,z){
  if(x<270||x>464||z> -545||z< -932)return
  const [a,b,y]=limits(-z)
  if(x>=a&&x<=b)return y
}

// Input polygons are convex. Split into horizontal bands first, then
// keep only the pieces on either side of each retaining wall.
export function outsideRail(poly,emit){
  if(poly.every(p=>p[0]<=270)||poly.every(p=>p[0]>=464)||
    poly.every(p=>p[2]>=-545)||poly.every(p=>p[2]<=-932))return emit(poly)
  const [west,east]=split(poly,p=>-p[2]-545)
  if(west.length>=3)emit(west)
  let rest=east
  for(let i=1;i<sections.length&&rest.length>=3;i++){
    const [d,a,b]=sections[i-1],[e,c,f]=sections[i]
    const [band,next]=split(rest,p=>-p[2]-e)
    rest=next
    if(band.length<3)continue
    const [north]=split(band,p=>p[0]-a-(-p[2]-d)*(c-a)/(e-d))
    const [,south]=split(band,p=>p[0]-b-(-p[2]-d)*(f-b)/(e-d))
    if(north.length>=3)emit(north)
    if(south.length>=3)emit(south)
  }
  if(rest.length>=3)emit(rest)
}
