import {
  ACESFilmicToneMapping, AmbientLight, BufferGeometry, DirectionalLight,
  DoubleSide, Float32BufferAttribute, Group, Mesh, MeshPhysicalMaterial,
  PerspectiveCamera, PMREMGenerator, Scene, Vector2, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const bladeCount = 25
const segments = 112

// Three continuous surfaces share the same topology, allowing native GPU morphing
// between the individual blade meshes without creating geometry during animation.
function point(form, t, theta, radial, height) {
  const phase = t * Math.PI * 2.4
  if (form === 0) {
    const radius = .48 + 1.13 * Math.pow(Math.sin(Math.PI * t), .65)
    const wave = 1 + .23 * Math.cos(3 * theta + phase) + .07 * Math.sin(2 * theta - phase)
    const angle = theta + (t - .5) * 2.1
    const r = radius * wave + radial
    return [
      Math.cos(angle) * r + .34 * Math.sin(t * Math.PI * 2),
      (t - .5) * 3.22 + .16 * Math.sin(2 * theta + phase) + height,
      Math.sin(angle) * r * .85,
    ]
  }
  if (form === 1) {
    const cross = t * Math.PI * 2
    const radius = 1.24 + .53 * Math.cos(cross)
    const wave = 1 + .19 * Math.cos(5 * theta + cross * .65)
    const r = radius * wave + radial
    return [
      r * Math.cos(theta),
      .71 * Math.sin(cross) + .29 * Math.cos(5 * theta + cross) + height,
      r * Math.sin(theta),
    ]
  }
  const cross = t * Math.PI * 2
  const pathRadius = 1.1 + .42 * Math.cos(3 * theta)
  const r = pathRadius + (.23 + radial) * Math.cos(cross)
  return [
    r * Math.cos(2 * theta),
    .64 * Math.sin(3 * theta) + (.23 + radial) * Math.sin(cross) + height,
    r * Math.sin(2 * theta),
  ]
}

export function bladeGeometry(t) {
  const positions = [[], [], []]
  const indices = []
  for (let i = 0; i <= segments; i++) {
    const theta = i / segments * Math.PI * 2
    for (const [radial, height] of [[-.06,-.022],[.06,-.022],[.06,.022],[-.06,.022]]) {
      for (let form = 0; form < 3; form++) positions[form].push(...point(form,t,theta,radial,height))
    }
    if (i < segments) {
      for(let side=0;side<4;side++){
        const a=i*4+side, b=i*4+(side+1)%4
        indices.push(a,b,a+4,b,b+4,a+4)
      }
    }
  }
  const forms = positions.map(values=>{
    const geometry = new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(values,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return geometry
  })
  const [geometry,bloom,weave]=forms
  geometry.morphAttributes.position=[bloom.attributes.position,weave.attributes.position]
  geometry.morphAttributes.normal=[bloom.attributes.normal,weave.attributes.normal]
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius=3.1
  bloom.dispose();weave.dispose()
  return geometry
}

export function mountHeroScene(canvas,stage,onReady,onFormChange) {
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.setClearColor(0x000000,0)
  renderer.toneMapping=ACESFilmicToneMapping
  renderer.toneMappingExposure=1.0
  const scene=new Scene()
  const camera=new PerspectiveCamera(37,1,.1,60)
  camera.position.set(0,.35,7.55);camera.lookAt(0,0,0)
  const pmrem=new PMREMGenerator(renderer)
  const room=new RoomEnvironment()
  const environment=pmrem.fromScene(room,.035)
  scene.environment=environment.texture
  room.dispose();pmrem.dispose()
  const titanium=new MeshPhysicalMaterial({color:'#73777c',metalness:.96,roughness:.19,clearcoat:.6,clearcoatRoughness:.11,envMapIntensity:1.48,side:DoubleSide})
  const silver=new MeshPhysicalMaterial({color:'#cbd0d3',metalness:.98,roughness:.15,clearcoat:.55,envMapIntensity:1.45,side:DoubleSide})
  const group=new Group()
  group.rotation.set(.22,-.38,-.17)
  scene.add(group)
  const blades=Array.from({length:bladeCount},(_,i)=>{
    const mesh=new Mesh(bladeGeometry(i/(bladeCount-1)),i%5===0?silver:titanium)
    group.add(mesh);return mesh
  })
  scene.add(new AmbientLight(0xffffff,.23))
  const key=new DirectionalLight(0xffffff,2.4);key.position.set(-4,5,5);scene.add(key)
  const rim=new DirectionalLight(0xb7c6dc,1.6);rim.position.set(4,0,-4);scene.add(rim)
  const fill=new DirectionalLight(0xffffff,.65);fill.position.set(1,-4,3);scene.add(fill)

  const pointer=new Vector2(),spin=new Vector2()
  const weights=[1,0,0],startWeights=[1,0,0]
  let target=0,shown=0,transitionTime=1.8,holdTime=0,elapsed=0
  let frame=0,previous=0,active=true,visible=true,lost=false,running=true,dragging=false
  let previousX=0,previousY=0
  const transitionDuration=1.8
  const holdDuration=4.2

  function chooseForm(index, instant = false) {
    if(index===target&&transitionTime<transitionDuration)return
    startWeights.splice(0,3,...weights)
    target=index;transitionTime=0;holdTime=0
    if(instant){for(let i=0;i<3;i++)weights[i]=i===index?1:0;transitionTime=transitionDuration}
    if(shown!==index){shown=index;onFormChange(index)}
  }

  function resize(){
    const {clientWidth:width,clientHeight:height}=stage
    if(!width||!height)return
    camera.aspect=width/height
    camera.position.z=camera.aspect<1?7.7/Math.max(camera.aspect,.75):7.5
    camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(width,height,false)
    if(!lost)renderer.render(scene,camera)
  }
  function draw(now){
    frame=0
    const step=previous?Math.min((now-previous)/1000,.05):.016
    previous=now
    if(running&&!dragging)elapsed+=step
    if(transitionTime<transitionDuration){
      transitionTime=Math.min(transitionTime+step,transitionDuration)
      const t=transitionTime/transitionDuration
      const smooth=t*t*t*(t*(t*6-15)+10)
      for(let i=0;i<3;i++)weights[i]=startWeights[i]+((i===target?1:0)-startWeights[i])*smooth
    }else if(running&&!dragging){
      holdTime+=step
      if(holdTime>=holdDuration)chooseForm((target+1)%3)
    }
    const damping=1-Math.exp(-8*step)
    const targetX=.22+spin.y+pointer.y*.19
    const targetY=-.38+spin.x+pointer.x*.25+elapsed*.16
    group.rotation.x+=(targetX-group.rotation.x)*damping
    group.rotation.y+=(targetY-group.rotation.y)*damping
    group.rotation.z=-.17+Math.sin(elapsed*.4)*.055
    group.position.y=Math.sin(elapsed*.65)*.085
    blades.forEach(blade=>{
      blade.morphTargetInfluences[0]=weights[1]
      blade.morphTargetInfluences[1]=weights[2]
    })
    renderer.render(scene,camera)
    const unsettled=Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)>.003
    if(running||dragging||transitionTime<transitionDuration||unsettled)frame=requestAnimationFrame(draw)
    else previous=0
  }
  function update(){cancelAnimationFrame(frame);frame=0;previous=0;if(active&&visible&&!lost&&document.visibilityState==='visible')frame=requestAnimationFrame(draw)}
  function move(event){
    if(dragging){spin.x+=(event.clientX-previousX)*.011;spin.y=Math.max(-1,Math.min(1,spin.y+(event.clientY-previousY)*.008));previousX=event.clientX;previousY=event.clientY}
    else if(event.pointerType!=='touch'){const rect=stage.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1)}
    if(!frame)update()
  }
  function start(event){if(event.button!==0)return;dragging=true;previousX=event.clientX;previousY=event.clientY;canvas.setPointerCapture(event.pointerId);if(!frame)update()}
  function end(){dragging=false}
  function leave(){pointer.set(0,0);if(!frame)update()}
  function contextLost(event){event.preventDefault();lost=true;onReady(false);update()}
  function contextRestored(){lost=false;onReady(true);resize();update()}
  resize();onReady(true)
  const resizeObserver=new ResizeObserver(resize),observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()})
  resizeObserver.observe(stage);observer.observe(stage)
  canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end)
  canvas.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',contextLost);canvas.addEventListener('webglcontextrestored',contextRestored)
  document.addEventListener('visibilitychange',update);update()
  return{
    choose(index,instant=false){chooseForm(index,instant);update()},
    pause(value){running=!value;update()},
    rotate(horizontal){spin.x+=horizontal;update()},
    reset(){spin.set(0,0);pointer.set(0,0);elapsed=0;chooseForm(0);update()},
    dispose(){
      active=false;cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect()
      canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',end);canvas.removeEventListener('pointercancel',end);canvas.removeEventListener('lostpointercapture',end)
      canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',contextRestored)
      document.removeEventListener('visibilitychange',update)
      blades.forEach(blade=>blade.geometry.dispose());titanium.dispose();silver.dispose();environment.dispose();renderer.dispose()
    },
  }
}

