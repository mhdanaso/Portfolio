import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer,
} from 'three'

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = `
  uniform sampler2D artwork;
  uniform vec2 crop;
  uniform vec2 center;
  uniform vec2 pointer;
  uniform float time;
  varying vec2 vUv;

  void main() {
    vec2 uv = (vUv - 0.5) * crop + center;
    vec2 fromSculpture = (uv - vec2(0.72, 0.51)) * vec2(1.0, 0.85);
    float influence = exp(-dot(fromSculpture, fromSculpture) * 15.0);
    float wave = sin(time * 0.8 + uv.y * 11.0 + uv.x * 5.0);
    vec2 shift = influence * (pointer * vec2(0.017, 0.021) + vec2(wave, cos(time * 0.7 + uv.x * 10.0)) * 0.004);
    vec3 color = texture2D(artwork, uv - shift).rgb;
    vec2 gleam = uv - vec2(0.72 + pointer.x * 0.18, 0.55 + pointer.y * 0.19);
    float light = exp(-dot(gleam, gleam) * 32.0) * influence;
    color += vec3(0.058, 0.038, 0.082) * light * (0.55 + wave * 0.25);
    gl_FragColor = vec4(color, 1.0);
  }
`

export function mountHeroScene(canvas, image, hero) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const texture = new Texture(image)
  texture.needsUpdate = true
  const uniforms = {
    artwork: { value: texture },
    crop: { value: new Vector2(1, 1) },
    center: { value: new Vector2(0.5, 0.5) },
    pointer: { value: new Vector2() },
    time: { value: 0 },
  }
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false })
  const geometry = new PlaneGeometry(2, 2)
  const plane = new Mesh(geometry, material)
  plane.frustumCulled = false
  scene.add(plane)

  const pointerTarget = new Vector2()
  let frame = 0
  let elapsed = 0
  let previousTime = 0
  let inView = false
  let contextLost = false

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const aspect = width / height
    const imageAspect = image.naturalWidth / image.naturalHeight
    const cropX = Math.min(1, aspect / imageAspect)
    const cropY = Math.min(1, imageAspect / aspect)
    const positionX = getComputedStyle(canvas).getPropertyValue('--art-position').trim() === 'right' ? 1 : 0.5
    uniforms.crop.value.set(cropX, cropY)
    uniforms.center.value.set(cropX * 0.5 + (1 - cropX) * positionX, 0.5)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height, false)
  }

  function draw(now) {
    const step = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0
    previousTime = now
    elapsed += step
    uniforms.time.value = elapsed
    uniforms.pointer.value.lerp(pointerTarget, 1 - Math.exp(-5 * step))
    renderer.render(scene, camera)
    canvas.dataset.ready = 'true'
    frame = requestAnimationFrame(draw)
  }

  function updateLoop() {
    cancelAnimationFrame(frame)
    previousTime = 0
    if (inView && !contextLost && document.visibilityState === 'visible') frame = requestAnimationFrame(draw)
  }

  function onMove(event) {
    if (event.pointerType === 'touch') return
    const rect = hero.getBoundingClientRect()
    pointerTarget.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2)
  }

  function onLeave() {
    pointerTarget.set(0, 0)
  }

  function onContextLost(event) {
    event.preventDefault()
    contextLost = true
    delete canvas.dataset.ready
    updateLoop()
  }

  function onContextRestored() {
    contextLost = false
    updateLoop()
  }

  resize()
  const resizeObserver = new ResizeObserver(resize)
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    updateLoop()
  })
  resizeObserver.observe(canvas)
  observer.observe(hero)
  hero.addEventListener('pointermove', onMove, { passive: true })
  hero.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  document.addEventListener('visibilitychange', updateLoop)

  return () => {
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    observer.disconnect()
    hero.removeEventListener('pointermove', onMove)
    hero.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    canvas.removeEventListener('webglcontextrestored', onContextRestored)
    document.removeEventListener('visibilitychange', updateLoop)
    delete canvas.dataset.ready
    geometry.dispose()
    material.dispose()
    texture.dispose()
    renderer.dispose()
  }
}
