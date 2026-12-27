import {
  ACESFilmicToneMapping, AmbientLight, BufferGeometry, Color, DirectionalLight,
  EdgesGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, Line,
  LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  OctahedronGeometry, PerspectiveCamera, PMREMGenerator, Points, PointsMaterial,
  Scene, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const positions = [
  new Vector3(-1.48, 1.14, .42),
  new Vector3(1.63, .48, -.36),
  new Vector3(-.20, -1.55, .25),
]
const colors = ['#cfff63', '#dfeae4', '#91d9af']

export function mountHeroScene(canvas, stage, labels, onReady) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = .94
  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, .1, 40)
  camera.position.set(0, 0, 7.8)
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, .04)
  scene.environment = environment.texture
  room.dispose(); pmrem.dispose()

  const group = new Group()
  scene.add(group)
  const core = new Mesh(new IcosahedronGeometry(.72, 2), new MeshPhysicalMaterial({
    color: '#c6d9ca', metalness: .60, roughness: .19,
    transmission: .22, thickness: .7, clearcoat: 1, iridescence: .6, envMapIntensity: 1.2,
  }))
  group.add(core)
  const edgeGeometry = new IcosahedronGeometry(.83, 1)
  const coreEdges = new LineSegments(new EdgesGeometry(edgeGeometry), new LineBasicMaterial({ color: '#cfff63', transparent: true, opacity: .50 }))
  edgeGeometry.dispose()
  group.add(coreEdges)
  const outerRing = new Mesh(new TorusGeometry(1.04, .012, 5, 100), new MeshBasicMaterial({ color: '#cfff63', transparent: true, opacity: .5 }))
  outerRing.rotation.set(.8, .9, .15)
  group.add(outerRing)

  const nodes = positions.map((position, index) => {
    const node = new Group()
    node.position.copy(position)
    const geometry = index === 0 ? new OctahedronGeometry(.49, 0) :
      index === 1 ? new IcosahedronGeometry(.48, 1) : new RoundedBoxGeometry(.75,.75,.75,4,.12)
    const material = new MeshPhysicalMaterial({
      color: colors[index], metalness: .48, roughness: .25, clearcoat: .85,
      transmission: .12, thickness: .4, emissive: colors[index], emissiveIntensity: .05,
      envMapIntensity: 1.1,
    })
    const object = new Mesh(geometry, material)
    object.rotation.set(.29, .18, -.18)
    node.add(object)
    const edge = new LineSegments(new EdgesGeometry(geometry), new LineBasicMaterial({ color: colors[index], transparent: true, opacity: .3 }))
    object.add(edge)
    const ring = new Mesh(new TorusGeometry(.63, .009, 5, 70), new MeshBasicMaterial({ color: colors[index], transparent: true, opacity: .55 }))
    ring.rotation.set(.2 + index*.55,.75,index*.5)
    node.add(ring)
    const route = new Line(new BufferGeometry().setFromPoints([new Vector3(), position]), new LineBasicMaterial({ color: colors[index], transparent: true, opacity: .55 }))
    group.add(route, node)
    const signal = new Mesh(new SphereGeometry(.044, 10, 8), new MeshBasicMaterial({ color: colors[index] }))
    group.add(signal)
    return { node, object, ring, material, route, signal }
  })

  const dots = []
  // A deterministic spherical point cloud gives the project map depth without an external asset.
  for (let i = 0; i < 240; i++) {
    const y = 1 - i / 239 * 2
    const theta = i * 2.39996323
    const radius = Math.sqrt(1-y*y) * 2.42
    dots.push(Math.cos(theta)*radius, y*2.42, Math.sin(theta)*radius)
  }
  const starGeometry = new BufferGeometry()
  starGeometry.setAttribute('position',new Float32BufferAttribute(dots,3))
  const stars = new Points(starGeometry,new PointsMaterial({color:'#c2e394',size:.027,transparent:true,opacity:.47,sizeAttenuation:true}))
  group.add(stars)
  const orbitMaterial = new MeshBasicMaterial({color:'#b7de92',opacity:.19,transparent:true})
  for(let i=0;i<2;i++){
    const orbit = new Mesh(new TorusGeometry(2.35,.006,4,120),orbitMaterial)
    orbit.rotation.set(.46 + i*.9,.3 + i*.8,i*.45)
    group.add(orbit)
  }
  scene.add(new AmbientLight(0xdce9dd,.5))
  const key=new DirectionalLight(0xe1f2e0,2.5);key.position.set(-4,4,5);scene.add(key)
  const rim=new DirectionalLight(0xb4ff51,2.1);rim.position.set(4,-2,-5);scene.add(rim)
  const fill=new DirectionalLight(0x9fcbb3,1.0);fill.position.set(1,-4,2);scene.add(fill)

  const pointer = new Vector2()
  const spin = new Vector2()
  const point = new Vector3()
  let frame=0, previous=0, elapsed=0, selected=0
  let active=true, visible=true, lost=false, running=true, dragging=false
  let previousX=0,previousY=0

  function layoutLabels() {
    group.updateMatrixWorld(true)
    for (let i=0;i<nodes.length;i++) {
      const label=labels[i]
      if (!label) continue
      nodes[i].node.getWorldPosition(point)
      point.project(camera)
      const x=Math.max(16,Math.min(84,(point.x*.5+.5)*100))
      const y=Math.max(8,Math.min(88,(-point.y*.5+.5)*100))
      label.style.left=x+'%'
      label.style.top=y+'%'
    }
  }
  function resize() {
    const {clientWidth:width,clientHeight:height}=stage
    if(!width||!height)return
    camera.aspect=width/height
    camera.position.z=camera.aspect<1 ? 7.8/Math.max(camera.aspect,.72) : 7.6
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(width,height,false)
    if(!lost){renderer.render(scene,camera);layoutLabels()}
  }
  function draw(now) {
    frame=0
    const step=previous?Math.min((now-previous)/1000,.05):.016
    previous=now
    if(running&&!dragging)elapsed+=step
    const targetX=spin.y+pointer.y*.13
    const targetY=spin.x+pointer.x*.20+Math.sin(elapsed*.33)*.42
    const damping=1-Math.exp(-8*step)
    group.rotation.x+=(targetX-group.rotation.x)*damping
    group.rotation.y+=(targetY-group.rotation.y)*damping
    core.rotation.set(.3+elapsed*.13,.25+elapsed*.18,elapsed*.05)
    coreEdges.rotation.copy(core.rotation)
    outerRing.rotation.z=.15+elapsed*.13
    for(let i=0;i<nodes.length;i++){
      const {node,object,ring,material,route,signal}=nodes[i]
      object.rotation.y=.18+elapsed*(.2+i*.045)
      object.rotation.x=.29+Math.sin(elapsed*.7+i)*.14
      const scale=i===selected?1.16:1
      node.scale.lerp(new Vector3(scale,scale,scale),damping)
      material.emissiveIntensity=i===selected?.20:.035
      ring.rotation.z=i*.5+elapsed*.23
      route.material.opacity=i===selected?.88:.25
      signal.position.copy(positions[i]).multiplyScalar((elapsed*.6+i*.29)%1)
    }
    renderer.render(scene,camera);layoutLabels()
    const unsettled=Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)>.003 ||
      nodes.some(({node},i)=>Math.abs(node.scale.x-(i===selected?1.16:1))>.003)
    if(running||dragging||unsettled)frame=requestAnimationFrame(draw)
    else previous=0
  }
  function update(){cancelAnimationFrame(frame);frame=0;previous=0;if(active&&visible&&!lost&&document.visibilityState==='visible')frame=requestAnimationFrame(draw)}
  function move(event){
    if(dragging){
      spin.x+=(event.clientX-previousX)*.009
      spin.y=Math.max(-.65,Math.min(.65,spin.y+(event.clientY-previousY)*.006))
      previousX=event.clientX;previousY=event.clientY
    }else if(event.pointerType!=='touch'){
      const rect=stage.getBoundingClientRect()
      pointer.set((event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1)
    }
    if(!frame)update()
  }
  function start(event){if(event.button!==0)return;dragging=true;previousX=event.clientX;previousY=event.clientY;canvas.setPointerCapture(event.pointerId);if(!frame)update()}
  function end(){dragging=false}
  function leave(){pointer.set(0,0);if(!frame)update()}
  function contextLost(event){event.preventDefault();lost=true;onReady(false);update()}
  function contextRestored(){lost=false;onReady(true);resize();update()}
  resize();onReady(true)
  const resizeObserver=new ResizeObserver(resize)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()})
  resizeObserver.observe(stage);observer.observe(stage)
  canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move)
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end)
  canvas.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',contextLost);canvas.addEventListener('webglcontextrestored',contextRestored)
  document.addEventListener('visibilitychange',update);update()
  return{
    select(index){selected=index;update()},
    pause(value){running=!value;update()},
    rotate(horizontal){spin.x+=horizontal;update()},
    reset(){spin.set(0,0);pointer.set(0,0);elapsed=0;update()},
    dispose(){
      active=false;cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect()
      canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointermove',move)
      canvas.removeEventListener('pointerup',end);canvas.removeEventListener('pointercancel',end);canvas.removeEventListener('lostpointercapture',end)
      canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',contextRestored)
      document.removeEventListener('visibilitychange',update)
      const geometries=new Set(),materials=new Set()
      group.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)materials.add(object.material)})
      geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose())
      environment.dispose();renderer.dispose()
    },
  }
}

