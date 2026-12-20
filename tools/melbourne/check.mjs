import assert from 'node:assert/strict'
import {Scene,MeshBasicMaterial,Vector3} from 'three'
import {city} from '../../src/melbourne/index.js'
import {course} from '../../src/game/routes/chosen.js'
import {geometry} from '../../src/game/motion/geometry.js'
import {hooks} from '../../src/game/motion/hooks.js'
import {chosenMap,cityName} from '../../src/map.js'
globalThis.localStorage={getItem:()=> 'melbourne'}
assert.equal(chosenMap('',''),'melbourne')
assert.equal(cityName('melbourne'),'Melbourne CBD')
const scene=new Scene(),shapes=[]
const ctx={scene,shapes,material:()=>new MeshBasicMaterial(),
  solid(x,y,z,w,h,d,{yaw=0,grip=true,tag='building'}={}){
    shapes.push({x,y,z,w,h,d,yaw,grip,tag,player:true,camera:true,roof:true})
  },tick(fn){this.advance=fn},step(){},finish(){}}
await city(ctx,()=>{})
for(const t of [0,12,44,110,205]){
  ctx.advance(t)
  const trams=scene.children.filter(m=>m.name==='Collins Street tram')
  assert.equal(trams.length,8)
  for(const body of ctx.movers(t))assert.equal(body.z,trams[body.id].position.z)
}
const spawn=new Vector3(...ctx.summit.position)
const geo=geometry(ctx,spawn)
const {pick}=hooks(geo)
assert.equal(course.title,'Collins Street')
assert.ok(scene.children.length>1)
for(const mesh of scene.children){
  mesh.geometry.computeBoundingSphere()
  assert.ok(Number.isFinite(mesh.geometry.boundingSphere.radius))
}
const at=(x,y,z)=>geo.query(x-1,z-1,x+1,z+1,[],y,y+1).filter(s=>geo.overlap(s,x,z,.45)&&s.maxY>=y&&s.minY<=y+1)
assert.equal(at(spawn.x,spawn.y,spawn.z).length,0)
assert.ok(at(spawn.x,spawn.y-.1,spawn.z).length)
let grips=0
for(const [x,y,z] of course.rings){
  assert.equal(at(x,y,z).length,0,'blocked checkpoint at '+z)
  if(pick(new Vector3(x,y,z),new Vector3(0,0,-1),new Vector3(0,0,-35),null,1,false,y+19.2))grips++
}
assert.equal(grips,course.rings.length)
console.log({meshes:scene.children.length,solids:shapes.length,grips,checkpoints:course.rings.length})
