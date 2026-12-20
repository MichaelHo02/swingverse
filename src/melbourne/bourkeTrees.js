// City Road Segment midpoints for blocks 20065, 20078, 20080, 20082,
// 20084, 20086, 20088 and 20090. Preserve the offset from the surveyed
// centre before moving trunks off the straightened Route 86 lanes.
const centres=[-236.65,-235.25,-233.8,-233.1,-231.15,-231,-231.65,-232.05]
export function bourkeTree(x,z){
  if(z< -977||z>848)return
  const i=Math.floor((z+992)/232),d=z+992-232*i
  const side=x-centres[i]
  if(d<15||d>217||Math.abs(side)>15)return
  // The mall has no through cars. Keep its plane trees outside the
  // boarding islands but inside the shopfront pedestrian corridors.
  const offset=i===3?8.4:Math.min(13,Math.max(10.8,Math.abs(side)))
  return [-232+Math.sign(side)*offset,z]
}
