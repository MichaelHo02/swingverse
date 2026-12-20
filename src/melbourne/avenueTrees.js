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

// Trees already behind the kerb can stay in place. Restore the surveyed
// side and offset for trunks in the traffic envelope. Split the blocks
// at Market Street. The final Flinders segment includes rail land, so
// keep its northern trees on the near kerb of the playable road.
const latrobe=[-700.35,-699.55,-697.95,-696.65,-695.25,-694.5,-694.5,-696.15]
const collins=[-4.5,-2.9,-1.45,-.35,.55,1,.65,.55]
const flinders=[227.95,229.25,231.65,232.25,232.75,235.6,237.1,232]
export function kerbTree(x,z){
  if(z< -977||z>848)return
  const line=x< -350?-696:x<116?0:232
  if(Math.abs(x-line)>=10.25)return
  const i=Math.floor((z+992)/232),d=z+992-232*i
  if(d<15||d>217)return
  const centre=i===5&&z>297?
    (line===0?1.55:line===232?233.5:-693.85):
    (line===0?collins:line===232?flinders:latrobe)[i]
  const offset=Math.max(10.8,Math.min(12.65,Math.abs(x-centre)))
  return [line+Math.sign(x-line)*offset,z]
}
