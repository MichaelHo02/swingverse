import {collectSolids} from './solids.js'
import {Scene,WebGLRenderer,MeshLambertMaterial,MeshBasicMaterial,HemisphereLight,
  DirectionalLight,PerspectiveCamera,Color,Fog,DoubleSide} from 'three'
import {city} from '../../src/melbourne/index.js'

const views={
  // Stationary landscape game lens, with no player model.
  tramCentral:[-647,-5.4,-304,-636,-5.8,-299,40,44],
  tramBourke:[-283,-17,-285,-298,-17,-294,521,44],
  tramCollins:[47,-17,-305,62,-17,-299,130,44],
  tramRamp:[342,-15,-288,326,-16,-295,437,44],
  tramArts:[723,-12,-307,739,-12,-300,223,44],
  tramGrant:[1044,-11,-308,1057,-11,-300,252,44],
  hamerPlan:[500,80,-265,511,-15,-257],
  hamerFront:[528,-12,-288,527,-9,-270,12,44],
  hamerRiver:[445,-10,-249,509,-8,-240,12,44],
  hamerWalk:[485,-11.8,-248,522,-11,-279,12,44],
  hamerBridge:[496,-12,-286,516,-10,-267,12,44],
  victoriaMemorial:[822,-12,-542,840,-8.8,-548.9,12,44],
  victoriaPlinth:[831,-12,-549,840,-10,-549,12,44],
  victoriaDome:[720,-15.6,-428,726,-15.5,-430,12,44],
  rotunda:[850,-11,-467,869,-9,-476,12,44],
  rotundaHall:[862,-12,-476.25,875,-10,-476.25,12,44],
  rotundaTop:[864,9,-482,869,-6,-476,12,44],
  victoriaFalls:[835,-14,-481,845,-13.8,-484,12,44],
  victoriaCreek:[826,-14,-485,850,-13.5,-484,12,44],
  victoriaPlan:[814,109,-484,807,-16,-484,12,44],
  victoriaJetty:[791,-14.52,-499,818,-15,-480,12,44],
  victoriaShore:[827,-14.35,-460,802,-15,-491,12,44],
  victoriaPath:[849,-12,-484,800,-16,-482,12,44],
  grandGate:[-467,-7.5,539,-479,-6.6,545,12,44],
  aspireRoof:[-566,231,635,-601,185,666,12,48],
  aspireGlass:[-663,93,632,-602,106,666,12,47],
  aspireKing:[-618,-9.1,639,-602,-8,647,12,48],
  aspireGarden:[-747,47,595,-602,92,666,12,66],
  grandCurve:[-467,57,547,-484,76,543,12,44],
  grandPlant:[-481,219,518,-512,174,539,12,44],
  grandRear:[-555,149,500,-517,133,539,12,44],
  meritonGate:[-187,-13.7,626,-181,-12.5,616,12,44],
  meritonRise:[-172,-5,638,-179,53,608,12,44],
  meritonKing:[-135,156,645,-178,155,598,12,44],
  meritonPlant:[-193,200,605,-177,168,597,12,44],
  houseShop:[2,-11.9,439,-17.6,-8.6,434.7,12,44],
  houseRise:[5,15,445,-27,79,432,12,44],
  houseSky:[66,134,378,-34,124,434,12,44],
  housePlan:[-61,195,413,-36,161,434,12,44],
  houseWing:[-8,33,405,-35,31,428,12,44],
  yardGate:[-423,-11.35,-355,-423,-10.96,-347,12,44],
  yardBar:[-422.8,-11.9,-347.5,-424,-11.75,-338,12,44],
  yardPlan:[-426,4,-352,-424,-13,-344],
  yardSide:[-426,-11.84,-345.7,-420,-11.91,-344,12,44],
  marketLane:[-307,-5.8,-664,-286,-4.5,-664],
  flowerDrum:[-297,-5.4,-666,-294,-5,-661],
  hutong:[-298,-5.3,-662,-294,-4.8,-667],
  tattersalls:[-447,-10.7,-353.5,-389,-13,-353.5],
  heffernan:[-362,-12,-453.6,-421,-10,-454],
  brien:[-342,-9.2,-605.3,-295,-8,-605],
  coverlid:[-339,-9.7,-584,-285,-8,-584],
  globe:[-392,-13.3,-341,-361,-15,-341],
  star:[-340,-15.4,-336,-307,-15,-336],
  dean:[-340,-12.1,-463,-306,-11.7,-463],
  gameBourke:[-239,-16,-299,-234,-10,-464,12,44],
  gameRiver:[478,29,739,362,20,560,28,44],
  gameCollins:[6,-15.5,-326,1,-10,-499,12,44],
  latrobeKerb:[-689,-1,-625,-687,1,-751],
  collinsKerb:[4,2.6,-788,8,3,-907],
  flindersKerb:[238,-14,-622,242,-13,-772],
  blockTree:[6,-16,-119,-12,-16,-135],
  flindersEast:[235,-12,-748,239,-14,-660],
  mallTrees:[-237,-16,-270,-232,-16,-206],
  mallWest:[-229,-15,-74,-233,-17,-146],
  bourkeGrade:[-225,-11,-490,-230,-17,-290],
  bourkeRise:[-239,-16,-299,-234,-10,-464],
  bourkeWestHill:[-225,-16,-47,-232,-9,121],
  littleBourkeGrade:[-349,-16,-314,-349,-12,-428],
  hardwareRise:[-343,-9,71,-245,-10,71],
  collinsHill:[-7,-4,-532,-1,-16,-316],
  collinsClimb:[6,-16,-314,1,-9,-499],
  regentStreet:[-7,-13.5,-362,15,-13,-383],
  athenaeumHill:[5,-13,-403,-18,-14,-380],
  townEast:[-8,-15,-335,-16,-14,-375],
  westinHill:[5,-15,-350,15,-14,-372],
  auroraSouth:[-659,123,-192,-732,139,-172],
  auroraFold:[-708,82,-97,-734,95,-160],
  auroraLobby:[-701,-9,-184,-719,-7,-164],
  auroraEntry:[-703,-9,-193,-712,-9,-196],
  tennisPlan:[883,144,-1126,883,-19,-1127],
  gardenLawn:[848,-13,-1134,897,-18,-1121],
  gardenCourt:[929,28,-1112,861,-18,-1122],
  gardenGate:[825,-12,-1162,888,-16,-1127],
  auroraCrest:[-681,287,-207,-737,222,-176],
  auroraStreet:[-693,-3,-211,-715,3,-165],
  clarendonStack:[677,101,927,755,53,828],
  springMuseum:[-31,37,-1103,-108,17,-1141],
  bourkeCrown:[-193,240,657,-272,202,589],
  bourkeKing:[-219,62,664,-278,80,580],
  bourkeRoof:[-318,246,552,-274,194,586],
  bourkeStreet:[-238,9,622,-262,23,589],
  collinsFront:[8,1,722,-16,2,731],
  collinsSpine:[38,121,686,-34,112,728],
  collinsCrest:[-11,230,757,-38,194,732],
  collinsEntry:[-10,-15,736,-15,-15,730.8],
  centralGrade:[-690,-5,-207,-690,-13,-135],
  libraryGrade:[-694,3,-420,-695,-8,-311],
  centralSill:[-687,-7,-200,-676,-8,-184],
  batmanGrill:[370,-15,697,378,-18,708],
  batmanBench:[391,-16.8,718,382,-18.3,701],
  enterprizeLunch:[291,-15,438,284,-18,433],
  enterprizePier:[324,-17,380,318,-18,352],
  bikeHoops:[300,-17.5,697,308,-18.6,693],
  bikeAisle:[293,-17.2,781,302,-18.6,784],
  bikeLock:[285,-17.85,446,287,-18.6,444.32],
  basinPlan:[312,55,409,312,-19,408],
  basinEdge:[340,-15,425,315,-19,408],
  basinTurn:[325,-17,388,329,-18.7,408],
  basinWalk:[294,-17.5,408,327,-19,403],
  bikePier:[307,-17.7,784,303,-18.6,780],
  parkingIn:[756,-14,679,728,-16,683,54],
  parkingOut:[755,-14,641,728,-16,651,2],
  crownAccess:[741,-13,673,718,-18,663,0],
  rampCar:[835,-7,611,857,-9,608,17],
  rampExit:[936,-1,577,957,-5,575,30],
  clarke:[47,2.3,-1005,43.7,1.95,-1012.5],
  burns:[125,-2.1,-1009.5,128.1,-2.8,-1017],
  hitch:[205,-7.8,-1006,202.9,-8.55,-1009.6],
  pondPlan:[111,56,-1167,111,-8,-1166],
  pondBank:[130,-5,-1153,108,-7,-1155],
  pondStone:[109,-6.1,-1176,102.7,-7,-1179.3],
  westSky:[-341,177,1041,-521,123,782],
  westRoof:[-427,305,812,-515,202,790],
  westLane:[-469,-11,784,-537,0,784],
  westSpencer:[-454,7,874,-509,4,847],
  arenaGables:[806,-12,-1172,818,-17,-1186,246],
  arenaBoard:[824,-17,-1185,789,-17,-1164,247],
  arenaReturn:[831,-11,-1189,798,-18,-1173,255],
  walkFront:[-246,-3,-170,-217,-2,-170],
  walkDoor:[-228,-17,-179,-217,-15,-176],
  walkGallery:[-201,-17,-175,-154,-14,-175],
  walkLane:[-208,-17.5,-190.8,-170,-15,-190.6],
  walkCauseway:[-140,-17,-150.6,-185,-15,-150.6],
  walkBlade:[-227,-10,-192,-217,-6,-176],
  walkRoof:[-96,56,-235,-170,12,-173],
  walkRear:[-115.5,-16.6,-179,-122,-15.4,-174],
  gpoDial:[-246,13,-72,-252,12.2,-82],
  gpoQuarter:[-246,13,-72,-252,12.2,-82,912],
  russellDescent:[34,-3,-522,189,-15,-527,12,44],
  russellGrates:[140,-10.2,-524,154,-12.2,-529,12,50],
  elizCentral:[-646,-12.1,-73,-633,-13.2,-67,43,47],
  elizMall:[-282,-16.5,-55,-294,-17,-62,223,48],
  elizCollins:[-64,-16.8,-73,-51,-17,-67,110,47],
  elizTerminus:[200,-16,-74,181,-17,-66,150,49],
  elizSwitch:[98,-7,-55,129,-19,-64,163,48],
  exhibitionRow:[-416,-3.35,-755,-382,-3.9,-756,12,51],
  queenMedian:[-290,-4.35,164,-322,-4.1,169,12,49],
  williamTurn:[213,-16.5,405,191,-18,400,12,52],
  kingTrees:[-386,-11,637,-348,-12,633,12,52],
  elizabethKerb:[-315,-17,-57,-290,-17,-54,12,51],
  russellHill:[218,-16,-532,78,-8,-528,12,44],
  hosierGrade:[212,-15,-474.5,151,-13,-474.5,12,57],
  rutledgeBend:[158,-15,-455,182,-16,-455,12,57],
  freshCrown:[490,221,266,522,158,320,12,54],
  freshView:[426,63,236,523,88,320,12,69],
  freshEntry:[472,-16.4,311,488,-15.9,307,12,48],
  freshWing:[501,109,269,525,91,316,12,52],
  primaCrown:[584,273,465,620,208,414,12,53],
  primaRiver:[477,97,500,621,118,414,12,69],
  primaEntry:[606,-16.9,444,613,-15.9,434,12,48],
  primaGlass:[681,112,368,620,89,414,12,46],
  artPlayFront:[471,-14,-595,441,-14,-607,12,38],
  artPlayEntry:[459,-17.3,-612,452,-15,-612,12,55],
  artPlayRoof:[466,10,-637,443,-11,-610,12,51],
  artPlayGable:[435,-10,-589,442,-14,-608,12,45],
  marrRacks:[466,-17.5,-551,460,-18.6,-555.7,12,47],
  marrSeats:[503,-16.6,-630,495,-18.8,-635,12,47],
  marrPicnic:[705,-16,-811,699,-18.7,-818,12,50],
  marrGate:[447,-17.4,-554,456,-18.6,-562,12,47],
  bellsWalk:[557.4,-17.25,-793,557.4,-16,-806,12,57],
  bellsPlan:[558,23,-801,557,-18,-803,12,42],
  bellsDeck:[547,-9.35,-813,558,-16,-803,12,49],
  bellsCup:[545,-14,-797,551,-16,-797,12,52],
  gauntRest:[-134.3,-14.6,-130.3,-128,-12.2,-131,9,43],
  gauntLeft:[-134.3,-14.6,-130.3,-128,-12.2,-131,10.6,43],
  gauntRight:[-134.3,-14.6,-130.3,-128,-12.2,-131,12.1,43],
  gauntDial:[-135,-14,-129.6,-128,-12.2,-131],
  hallDial:[-8,5,-318,-20,4.65,-320],
  stationDial:[239,6,-62,252,5.2,-66],
  treasuryPath:[153,-4,-1122,165,-9,-1125],
  treasuryGate:[110,-1,-1015,125,-7,-1037],
  treasuryPlan:[135,165,-1097,135,-8,-1096],
  gardenFork:[-742,0,479,-755,-3,492],
  gardenSeat:[-741,-1,586,-746,-3,589],
  gardenPlan:[-835,247,512,-835,-4,513],
  rialtoTwin:[-92,222,450,72,137,557],
  premierSky:[-293,205,1020,-187,113,832],
  premier:[-275,129,960,-187,106,832],
  premierTop:[-140,249,875,-188,198,833],
  spencerEntry:[-241,-9,870,-204,0,835],
  rialto:[-67,179,653,77,108,559],
  rialtoRoof:[133,265,518,80,211,562],
  rialtoNorth:[-31,75,535,60,110,552],
  kings:[465,33,555,425,-14,652],
  cityRoad:[825,65,499,899,-14,610],
  cityUnder:[864,-16,564,913,-15,670],
  rampMerge:[969,20,597,814,-12,637],
  crownSouth:[786,49,744,747,-11,662],
  spencerRail:[432,-9,847,469,-13,863,33],
  spencerTram:[382,-7,843,410,-13,862,28],
  casinoStop:[484,-11,850,505,-12,861,3],
  batmanStop:[327,-15,851,301,-17,865,3],
  spencer:[465,25,766,468,-15,865],
  spencerWalk:[413,-17.4,835,412,-17,884],
  crownRamp:[449,24,675,543,-15,683],
  kingsWay:[500,-5,670,597,-5,690],
  whiteman:[723,24,666,651,-8,691],
  crownWalk:[481,-17.4,649,491,-17.4,694],
  lowRamp:[471,-12,680,550,-16,702],
  quay:[486,-17.45,642,491,-17,667],
  station:[229,25,-302,261,-2,-249],
  customs:[250,-10,376,198,-11,348],
  lonsdale:[-462,1,214,-462,-6,-76],
  median:[-460.5,-13.3,-13,-464,-15.2,-8.4],
  treasuryStairs:[10,3,-1006,-8,5,-1028,16,56],
  springRise:[-15,5,-989,-145,6,-992,16,46],
  springSteps:[-251,7,-988,-230,14,-1020,16,58],
  springBasin:[-82,6.5,-1019,-99,6.7,-1027,16,54],
  springSlope:[-101,9,-989,19,1,-992,16,51],
  springTurn:[-455,9,-974,-464,3.7,-965],
  lonsdaleKerb:[-456,2,-861,-464,0,-825],
  lonsdaleWest:[-458,1,352,-463,-9,738],
  lonsdaleEast:[-457,5,-824,-465,-2,-595],
  lonsdaleValley:[-458,-12,-16,-464,-13,-205],
  latrobe:[-689,-2,-343,-694,-12,-83],
  flagstaffHill:[-689,4,383,-694,-10,68],
  latrobeWest:[-702,5,440,-696,-11,833]
}

async function simpleStage(){
  const scene=new Scene(),camera=new PerspectiveCamera(60,innerWidth/innerHeight,.12,1200)
  const renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(innerWidth,innerHeight)
  document.body.append(renderer.domElement)
  scene.background=new Color(0xaecce5)
  scene.fog=new Fog(0xaecce5,160,890)
  const sun=new DirectionalLight(0xffeaca,1.85)
  sun.position.set(70,95,-50)
  scene.add(sun,new HemisphereLight(0xe3efff,0xe4cebb,1.52))
  const surface=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  const water=new MeshBasicMaterial({color:0x37657a,side:DoubleSide})
  const ticks=[],shapes=[]
  const ctx={scene,camera,shapes,low:true,u:{},material:()=>surface,
    tick(fn){ticks.push(fn)},solid:collectSolids(shapes),step(){},finish(){}}
  ctx.clockStart=11*3600+3590
  await city(ctx,()=>{})
  scene.traverse(obj=>{
    if(obj.isMesh)obj.material=obj.geometry.attributes.color?surface:water
  })
  return {camera,renderer,draw(time){
    for(const tick of ticks)tick(time)
    renderer.render(scene,camera)
  }}
}

async function init(){
  const painted=new URLSearchParams(location.search).has('paint')
  const ctx=painted?await (await import('./paint.js')).paintedStage(city):await simpleStage()
  const {camera,renderer}=ctx
  window.renderMap=name=>{
    const [x,y,z,a,h,c,time=12,fov=60]=views[name]
    camera.fov=fov
    camera.updateProjectionMatrix()
    camera.position.set(x,y,z)
    camera.lookAt(a,h,c)
    ctx.draw(time)
    const gl=renderer.getContext(),pixel=new Uint8Array(4)
    let lo=255,hi=0
    for(let i=1;i<8;i++)for(let j=1;j<5;j++){
      gl.readPixels(i*innerWidth/8,j*innerHeight/5,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      lo=Math.min(lo,pixel[1])
      hi=Math.max(hi,pixel[1])
    }
    return {triangles:renderer.info.render.triangles,range:hi-lo}
  }
}
init().catch(e=>{window.mapFailure=e.stack})
