// Roof triangles and outward-facing wall frames from a single City outline.
// The local wall origin is at the first vertex. +X follows the edge.
import {ShapeUtils,Vector2} from 'three'
import {area,simplify} from '../island/polygon.js'

export function surveyTier(b,outline,top,tolerance,roof,wall,down=false){
  const ring=simplify(outline,tolerance),points=[]
  for(let i=0;i<ring.length;i+=2)points.push(new Vector2(ring[i],ring[i+1]))
  if(area(ring)>0)points.reverse()
  const at=i=>[points[i].x,top,points[i].y]
  for(const [a,c,d] of ShapeUtils.triangulateShape(points,[])){
    if(down)b.tri(at(a),at(c),at(d),roof)
    else b.tri(at(d),at(c),at(a),roof)
  }
  if(!wall)return
  for(const [i,p] of points.entries()){
    const q=points[(i+1)%points.length],w=p.distanceTo(q)
    const angle=-Math.atan2(q.y-p.y,q.x-p.x)
    b.push(p.x,0,p.y,angle)
    wall(w,angle,p,i)
    b.pop()
  }
}
