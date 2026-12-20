// Council structure 800617. Local d follows King Street towards Crown.
// The 5 m and 11 m survey extrusions describe separate carriageways.
const yaw=Math.atan2(1,.264),x=Math.sin(yaw),z=Math.cos(yaw)
export const kYaw=yaw
export const kPoint=(d,u=0)=>[365+x*d+z*u,634+z*d-x*u]
export const kings=['Kings Bridge',...kPoint(-12),...kPoint(129),40]
export const upper=[[-56,0],[-12,3.9],[20,6.4],[60,9],[100,10.6],[130,11],[152,11]]
export const lower=s=>[[-29,0],[-7,4.2],[12,5],[106,5],s>0?[119,4.3]:[130,4.3],[s>0?136:150,0]]
const west=lower(-1),east=lower(1)
export function kLevel(d,spans){
  if(d<spans[0][0])return 0
  for(let i=1;i<spans.length;i++){
    const [a,h]=spans[i-1],[b,k]=spans[i]
    if(d<=b)return h+(k-h)*(d-a)/(b-a)
  }
  return 0
}
export function kingsGround(a,b){
  const d=(a-365)*x+(b-634)*z,u=(a-365)*z-(b-634)*x
  if(Math.abs(u)>20)return 0
  return kLevel(d,Math.abs(u)<9.5?upper:u>0?east:west)
}
