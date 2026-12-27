import {
  ACESFilmicToneMapping, AmbientLight, Color, DirectionalLight, Group, Mesh,
  MeshPhysicalMaterial, MeshBasicMaterial, PerspectiveCamera, PMREMGenerator,
  Scene, TorusGeometry, TorusKnotGeometry, Vector2, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function mountHeroScene(canvas, stage, onReady) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = .86
  const scene = new Scene()
  const camera = new PerspectiveCamera(36, 1, 0.1, 50)
  camera.position.set(0, 0, 7.6)
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.035)
  scene.environment = env.texture
  room.dispose()
  pmrem.dispose()

  const glass = new MeshPhysicalMaterial({
    color: new Color('#87b3d7'), metalness: 0.30, roughness: 0.12,
    transmission: 0.47, thickness: 0.84, ior: 1.48,
    clearcoat: 1, clearcoatRoughness: 0.07,
    iridescence: 0.74, iridescenceIOR: 1.37,
    iridescenceThicknessRange: [100, 390], envMapIntensity: 1.05,
  })
  const knotGeometry = new TorusKnotGeometry(1.08, 0.285, 220, 32, 2, 3)
  const knot = new Mesh(knotGeometry, glass)
  const sculpture = new Group()
  sculpture.add(knot)
  sculpture.rotation.set(0.32, -0.35, -0.32)
  scene.add(sculpture)

  const orbitGeometry = new TorusGeometry(2.04, 0.008, 6, 160)
  const orbitMaterial = new MeshBasicMaterial({ color: '#9dbfe0', transparent: true, opacity: 0.24, depthWrite: false })
  const orbit = new Mesh(orbitGeometry, orbitMaterial)
  orbit.rotation.set(0.47, 0.72, -0.5)
  scene.add(orbit)

  scene.add(new AmbientLight(0xc5d9ff, .35))
  const key = new DirectionalLight(0xc7dcff, 2.2)
  key.position.set(-3, 4, 6)
  scene.add(key)
  const blue = new DirectionalLight(0x487aff, 2.5)
  blue.position.set(4, 0, -3)
  scene.add(blue)
  const rim = new DirectionalLight(0xffcbac, 1.8)
  rim.position.set(2, -4, 3)
  scene.add(rim)

  const pointer = new Vector2()
  const spin = new Vector2()
  let frame = 0
  let active = true
  let visible = true
  let lost = false
  let running = true
  let dragging = false
  let previousX = 0
  let previousY = 0
  let motionTime = 0
  let lastTime = 0

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage
    if (!width || !height) return
    camera.aspect = width / height
    camera.position.z = camera.aspect < 1 ? 8.2 / Math.max(camera.aspect, 0.65) : 7.6
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(width, height, false)
    if (!lost) renderer.render(scene, camera)
  }

  function draw(now) {
    const step = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0
    lastTime = now
    if (running && !dragging) motionTime += step
    const targetX = 0.32 + spin.y + pointer.y * 0.16
    const targetY = -0.35 + spin.x + pointer.x * 0.24 + motionTime * 0.20
    const damping = 1 - Math.exp(-8 * Math.max(step, 0.016))
    sculpture.rotation.x += (targetX - sculpture.rotation.x) * damping
    sculpture.rotation.y += (targetY - sculpture.rotation.y) * damping
    sculpture.position.y = Math.sin(motionTime * 0.8) * 0.12
    orbit.rotation.z = -0.5 + motionTime * 0.045
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }

  function update() {
    cancelAnimationFrame(frame)
    lastTime = 0
    if (active && visible && !lost && document.visibilityState === 'visible') {
      frame = requestAnimationFrame(draw)
    }
  }

  function move(event) {
    const rect = stage.getBoundingClientRect()
    if (dragging) {
      spin.x += (event.clientX - previousX) * 0.012
      spin.y += (event.clientY - previousY) * 0.009
      previousX = event.clientX
      previousY = event.clientY
    } else if (event.pointerType !== 'touch') {
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1)
    }
  }
  function start(event) {
    if (event.button !== 0) return
    dragging = true
    previousX = event.clientX
    previousY = event.clientY
    canvas.setPointerCapture(event.pointerId)
  }
  function end() { dragging = false }
  function leave() { pointer.set(0, 0) }
  function contextLost(event) { event.preventDefault(); lost = true; onReady(false); update() }
  function contextRestored() { lost = false; onReady(true); resize(); update() }

  resize()
  onReady(true)
  const resizeObserver = new ResizeObserver(resize)
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
  resizeObserver.observe(stage)
  observer.observe(stage)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
  canvas.addEventListener('lostpointercapture', end)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', contextRestored)
  document.addEventListener('visibilitychange', update)
  update()

  return {
    pause(value) { running = !value },
    rotate(horizontal, vertical = 0) { spin.x += horizontal; spin.y += vertical },
    reset() { spin.set(0, 0); pointer.set(0, 0); motionTime = 0 },
    dispose() {
      active = false
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      observer.disconnect()
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', end)
      canvas.removeEventListener('pointercancel', end)
      canvas.removeEventListener('lostpointercapture', end)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', contextLost)
      canvas.removeEventListener('webglcontextrestored', contextRestored)
      document.removeEventListener('visibilitychange', update)
      knotGeometry.dispose(); glass.dispose()
      orbitGeometry.dispose(); orbitMaterial.dispose()
      env.dispose(); renderer.dispose()
    },
  }
}

