<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@lucide/vue'
import type * as ThreeNS from 'three'
import ProjectPreview from '@/components/projects/ProjectPreview.vue'
import type { Project } from '@/types/portfolio'

const props = defineProps<{
  projects: Project[]
}>()

const emit = defineEmits<{
  select: [project: Project]
}>()

interface FacePose {
  euler: [number, number, number]
  normalAxis: 'x' | 'y' | 'z'
  normalSign: 1 | -1
}

const FACE_POSES: FacePose[] = [
  { euler: [0, 0, 0], normalAxis: 'z', normalSign: 1 }, // 0: Front (+z)
  { euler: [0, -Math.PI / 2, 0], normalAxis: 'x', normalSign: 1 }, // 1: Right (+x)
  { euler: [0, Math.PI, 0], normalAxis: 'z', normalSign: -1 }, // 2: Back (-z)
  { euler: [0, Math.PI / 2, 0], normalAxis: 'x', normalSign: -1 }, // 3: Left (-x)
  { euler: [Math.PI / 2, 0, 0], normalAxis: 'y', normalSign: 1 }, // 4: Top (+y)
  { euler: [-Math.PI / 2, 0, 0], normalAxis: 'y', normalSign: -1 }, // 5: Bottom (-y)
]

// Authentic Western Rubik's Cube colors
const PALETTE = {
  light: {
    body: 0x16181d,
    u: 0xf8fafc,
    d: 0xfacc15,
    f: 0x16a34a,
    b: 0x2563eb,
    r: 0xdc2626,
    l: 0xf97316,
    tileBg: '#ffffff',
    tileImgBg: '#ececef',
    tileBorder: 'rgba(17, 19, 24, 0.14)',
    tileInk: '#111318',
    tileSecondary: '#4b515d',
    tileChipBg: '#ececef',
    tileAccent: '#0a58ca',
  },
  dark: {
    body: 0x111318,
    u: 0xf1f5f9,
    d: 0xfde047,
    f: 0x22c55e,
    b: 0x3b82f6,
    r: 0xef4444,
    l: 0xfb923c,
    tileBg: '#161920',
    tileImgBg: '#222630',
    tileBorder: 'rgba(255, 255, 255, 0.16)',
    tileInk: '#f5f5f7',
    tileSecondary: '#b6bcc7',
    tileChipBg: '#242934',
    tileAccent: '#66a3ff',
  },
} as const

const TURN_MS = 640
const WHEEL_COOLDOWN_MS = 680
const SETTLED_CAMERA_Z = 4.5
const ENTRY_START_Z = 7.1
const CAMERA_Y_OFFSET = -0.26
const CENTER_PLANE_HALF = 0.44
const CENTER_PLANE_Z = 1.472

const canvasHostRef = ref<HTMLElement | null>(null)
const activeIndex = ref(0)
const isTurning = ref(false)
const isEntering = ref(true)
const cubeReady = ref(false)
const centerSquarePx = ref(250)
const centerTopPx = ref<number | null>(null)

const currentProject = computed(() => props.projects[activeIndex.value] ?? props.projects[0])
const showFlushDomTile = computed(() => cubeReady.value && !isTurning.value && !isEntering.value)
const progressScale = computed(() => {
  if (props.projects.length === 0) return 0
  return (activeIndex.value + 1) / props.projects.length
})

let disposed = false
let lastWheelTime = 0
let touchStartX = 0
let touchStartY = 0
let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null

interface CenterTextureEntry {
  project: Project
  index: number
  canvas: HTMLCanvasElement
  texture: ThreeNS.CanvasTexture
  loadedImg: HTMLImageElement | null
}

// Three.js state
let THREE: typeof ThreeNS | null = null
let renderer: ThreeNS.WebGLRenderer | null = null
let scene: ThreeNS.Scene | null = null
let camera: ThreeNS.PerspectiveCamera | null = null
let cubeGroup: ThreeNS.Group | null = null
let slicePivot: ThreeNS.Group | null = null
let cubies: ThreeNS.Object3D[] = []
let bodyMat: ThreeNS.MeshStandardMaterial | null = null
let stickerMats: Record<'u' | 'd' | 'f' | 'b' | 'r' | 'l', ThreeNS.MeshStandardMaterial> | null =
  null
let centerTextures: CenterTextureEntry[] = []
let disposables: Array<{ dispose: () => void }> = []

function isDarkMode(): boolean {
  return document.documentElement.dataset.theme === 'dark'
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function renderOnce(): void {
  if (!renderer || !scene || !camera) return
  renderer.render(scene, camera)
}

function getTargetQuaternion(index: number): ThreeNS.Quaternion {
  const pose = FACE_POSES[index % FACE_POSES.length]
  const euler = new THREE!.Euler(pose.euler[0], pose.euler[1], pose.euler[2], 'XYZ')
  return new THREE!.Quaternion().setFromEuler(euler)
}

function snapCubie(cubie: ThreeNS.Object3D): void {
  if (!THREE) return
  cubie.position.set(
    Math.round(cubie.position.x),
    Math.round(cubie.position.y),
    Math.round(cubie.position.z),
  )
  const mat = new THREE.Matrix4().makeRotationFromQuaternion(cubie.quaternion)
  const e = mat.elements
  e[0] = Math.round(e[0])
  e[1] = Math.round(e[1])
  e[2] = Math.round(e[2])
  e[4] = Math.round(e[4])
  e[5] = Math.round(e[5])
  e[6] = Math.round(e[6])
  e[8] = Math.round(e[8])
  e[9] = Math.round(e[9])
  e[10] = Math.round(e[10])
  cubie.quaternion.setFromRotationMatrix(mat)
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.closePath()
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) {
      current = test
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length === maxLines - 1) break
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current)
  }

  const usedCount = lines.join(' ').split(/\s+/).length
  if (usedCount < words.length && lines.length > 0) {
    let last = lines[lines.length - 1]
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 3) {
      last = last.slice(0, -1)
    }
    lines[lines.length - 1] = `${last}…`
  }

  return lines
}

// Matching 3D WebGL tile texture shown strictly while the cube turns in 3D space
function paintCenterSquareTexture(entry: CenterTextureEntry): void {
  const { canvas, project, index, loadedImg, texture } = entry
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const size = canvas.width
  const theme = isDarkMode() ? PALETTE.dark : PALETTE.light
  const pad = 42

  ctx.clearRect(0, 0, size, size)
  ctx.fillStyle = theme.tileBg
  ctx.fillRect(0, 0, size, size)

  const imgX = pad
  const imgY = pad
  const imgW = size - pad * 2
  const imgH = 490

  ctx.save()
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 24)
  ctx.clip()
  ctx.fillStyle = theme.tileImgBg
  ctx.fillRect(imgX, imgY, imgW, imgH)

  if (loadedImg) {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    const scale = Math.max(imgW / loadedImg.width, imgH / loadedImg.height)
    const drawW = loadedImg.width * scale
    const drawH = loadedImg.height * scale
    const dx = imgX + (imgW - drawW) / 2
    ctx.drawImage(loadedImg, dx, imgY, drawW, drawH)
  } else {
    // Clean crosshair/diagram placeholder for projects without a screenshot yet (e.g., ValSens)
    const cx = imgX + imgW / 2
    const cy = imgY + imgH / 2
    ctx.strokeStyle = theme.tileAccent
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(cx, cy, 86, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - 120, cy)
    ctx.lineTo(cx - 32, cy)
    ctx.moveTo(cx + 32, cy)
    ctx.lineTo(cx + 120, cy)
    ctx.moveTo(cx, cy - 120)
    ctx.lineTo(cx, cy - 32)
    ctx.moveTo(cx, cy + 32)
    ctx.lineTo(cx, cy + 120)
    ctx.stroke()
    ctx.fillStyle = theme.tileAccent
    ctx.beginPath()
    ctx.arc(cx, cy, 10, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  ctx.strokeStyle = theme.tileBorder
  ctx.lineWidth = 3
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 24)
  ctx.stroke()

  const metaY = imgY + imgH + 54
  ctx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
  ctx.fillStyle = theme.tileSecondary
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(project.category, pad, metaY)

  const counterText = `${String(index + 1).padStart(2, '0')} / ${String(props.projects.length).padStart(2, '0')}`
  ctx.font = '600 28px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.textAlign = 'right'
  ctx.fillText(counterText, size - pad, metaY)

  ctx.textAlign = 'left'
  ctx.fillStyle = theme.tileInk
  ctx.font = '700 48px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
  const titleLines = wrapLines(ctx, project.title, imgW, 2)
  let cursorY = metaY + 60
  for (const line of titleLines) {
    ctx.fillText(line, pad, cursorY)
    cursorY += 54
  }

  ctx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
  ctx.fillStyle = theme.tileAccent
  ctx.fillText('Inspect details ↗', pad, size - pad - 8)

  texture.needsUpdate = true
}

function createProjectCenterEntry(project: Project, index: number): CenterTextureEntry {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024

  const texture = new THREE!.CanvasTexture(canvas)
  texture.colorSpace = THREE!.SRGBColorSpace
  // Disable mipmapping so WebGL never blurs small text during 3D turns
  texture.generateMipmaps = false
  texture.minFilter = THREE!.LinearFilter
  texture.magFilter = THREE!.LinearFilter
  texture.anisotropy = Math.min(renderer?.capabilities.getMaxAnisotropy() ?? 4, 8)

  const entry: CenterTextureEntry = {
    project,
    index,
    canvas,
    texture,
    loadedImg: null,
  }

  paintCenterSquareTexture(entry)

  if (project.image) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (disposed) return
      entry.loadedImg = img
      paintCenterSquareTexture(entry)
      renderOnce()
    }
    img.src = project.image
  }

  return entry
}

function updateCenterHitbox(): void {
  if (!THREE || !camera || !canvasHostRef.value) return
  const rect = canvasHostRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  // Compute exact pixel size of the 3D center square at SETTLED_CAMERA_Z
  const savedZ = camera.position.z
  camera.position.z = SETTLED_CAMERA_Z
  camera.updateMatrixWorld(true)

  const tl = new THREE.Vector3(-CENTER_PLANE_HALF, CENTER_PLANE_HALF, CENTER_PLANE_Z).project(camera)
  const br = new THREE.Vector3(CENTER_PLANE_HALF, -CENTER_PLANE_HALF, CENTER_PLANE_Z).project(camera)
  const mid = new THREE.Vector3(0, 0, CENTER_PLANE_Z).project(camera)

  camera.position.z = savedZ
  camera.updateMatrixWorld(true)

  const wPx = Math.abs((br.x - tl.x) * 0.5 * rect.width)
  const hPx = Math.abs((tl.y - br.y) * 0.5 * rect.height)
  centerSquarePx.value = Math.max(150, Math.round(Math.min(wPx, hPx)))
  centerTopPx.value = Math.round(((1 - mid.y) * 0.5) * rect.height)
}

function syncFaceTextureForProject(projectIndex: number): void {
  const faceIdx = projectIndex % FACE_POSES.length
  const entry = centerTextures[faceIdx]
  const project = props.projects[projectIndex]
  if (!entry || !project) return
  if (entry.project.id === project.id && entry.index === projectIndex) return

  entry.project = project
  entry.index = projectIndex
  entry.loadedImg = null
  paintCenterSquareTexture(entry)

  if (project.image) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (disposed || entry.project.id !== project.id) return
      entry.loadedImg = img
      paintCenterSquareTexture(entry)
      renderOnce()
    }
    img.src = project.image
  }
}

function goToProject(nextIndex: number): void {
  const total = props.projects.length
  if (total === 0) return

  const normalized = ((nextIndex % total) + total) % total
  if (normalized === activeIndex.value || isTurning.value) return

  // Ensure the target cube face displays the exact project even when total > 6
  syncFaceTextureForProject(normalized)

  const prevIndex = activeIndex.value
  const direction = (normalized - prevIndex + total) % total <= total / 2 ? 1 : -1

  if (!THREE || !cubeGroup || !slicePivot || !camera) {
    activeIndex.value = normalized
    return
  }

  isTurning.value = true
  const startQuat = cubeGroup.quaternion.clone()
  const endQuat = getTargetQuaternion(normalized)
  const sameFaceWrap = normalized % FACE_POSES.length === prevIndex % FACE_POSES.length
  const midWrapQuat = sameFaceWrap
    ? startQuat
        .clone()
        .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, direction * Math.PI, 0)))
    : null

  const pose = FACE_POSES[prevIndex % FACE_POSES.length]
  const twistAxis = pose.normalAxis
  const twistLayer = pose.normalSign
  const twistAngle = direction * (Math.PI / 2)

  slicePivot.rotation.set(0, 0, 0)
  slicePivot.updateMatrixWorld(true)

  const ringCubies = cubies.filter((c) => {
    const rx = Math.round(c.position.x)
    const ry = Math.round(c.position.y)
    const rz = Math.round(c.position.z)
    const onLayer = Math.round(c.position[twistAxis]) === twistLayer
    const isCenter = Math.abs(rx) + Math.abs(ry) + Math.abs(rz) === 1
    return onLayer && !isCenter
  })
  for (const c of ringCubies) slicePivot.attach(c)

  const startTime = performance.now()

  const animateFrame = (now: number): void => {
    if (disposed || !cubeGroup || !slicePivot || !camera) return
    const rawT = Math.min((now - startTime) / TURN_MS, 1)

    const twistT = easeOutCubic(Math.min(rawT / 0.56, 1))
    slicePivot.rotation[twistAxis] = twistAngle * twistT

    const orbitT = easeInOutCubic(Math.max(0, (rawT - 0.14) / 0.86))
    if (midWrapQuat) {
      if (orbitT < 0.5) {
        cubeGroup.quaternion.slerpQuaternions(startQuat, midWrapQuat, orbitT * 2)
      } else {
        cubeGroup.quaternion.slerpQuaternions(midWrapQuat, endQuat, (orbitT - 0.5) * 2)
      }
    } else {
      cubeGroup.quaternion.slerpQuaternions(startQuat, endQuat, orbitT)
    }

    camera.position.z = SETTLED_CAMERA_Z + Math.sin(rawT * Math.PI) * 1.35

    renderOnce()

    if (rawT < 1) {
      rafId = window.requestAnimationFrame(animateFrame)
      return
    }

    slicePivot.rotation[twistAxis] = twistAngle
    slicePivot.updateMatrixWorld(true)
    for (const c of ringCubies) {
      cubeGroup.attach(c)
      snapCubie(c)
    }
    slicePivot.rotation.set(0, 0, 0)
    cubeGroup.quaternion.copy(endQuat)
    camera.position.z = SETTLED_CAMERA_Z
    renderOnce()
    updateCenterHitbox()

    activeIndex.value = normalized
    isTurning.value = false
    rafId = null
  }

  rafId = window.requestAnimationFrame(animateFrame)
}

function nextProject(): void {
  goToProject(activeIndex.value + 1)
}

function prevProject(): void {
  goToProject(activeIndex.value - 1)
}

function openCurrentProject(): void {
  if (!currentProject.value || isTurning.value) return
  emit('select', currentProject.value)
}

function handleWheel(event: WheelEvent): void {
  if (Math.abs(event.deltaY) < 18) return

  const goingNext = event.deltaY > 0
  const atStart = activeIndex.value === 0
  const atEnd = activeIndex.value === props.projects.length - 1

  if ((!goingNext && atStart) || (goingNext && atEnd)) {
    return
  }

  event.preventDefault()
  const now = performance.now()
  if (now - lastWheelTime < WHEEL_COOLDOWN_MS || isTurning.value) return
  lastWheelTime = now

  if (goingNext) nextProject()
  else prevProject()
}

function handleTouchStart(event: TouchEvent): void {
  const touch = event.touches[0]
  if (!touch) return
  touchStartX = touch.clientX
  touchStartY = touch.clientY
}

function handleTouchEnd(event: TouchEvent): void {
  const touch = event.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    if (dx < 0) nextProject()
    else prevProject()
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (document.querySelector('[role="dialog"]')) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    nextProject()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prevProject()
  }
}

function applyThemeMaterials(): void {
  if (!bodyMat || !stickerMats) return
  const colors = isDarkMode() ? PALETTE.dark : PALETTE.light
  bodyMat.color.setHex(colors.body)
  stickerMats.u.color.setHex(colors.u)
  stickerMats.d.color.setHex(colors.d)
  stickerMats.f.color.setHex(colors.f)
  stickerMats.b.color.setHex(colors.b)
  stickerMats.r.color.setHex(colors.r)
  stickerMats.l.color.setHex(colors.l)
  for (const entry of centerTextures) {
    paintCenterSquareTexture(entry)
  }
  renderOnce()
}

function updateCanvasSize(): void {
  if (!renderer || !camera || !canvasHostRef.value) return
  const rect = canvasHostRef.value.getBoundingClientRect()
  const width = Math.max(260, Math.round(rect.width))
  const height = Math.max(260, Math.round(rect.height))
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  updateCenterHitbox()
  renderOnce()
}

async function initStage(): Promise<void> {
  const host = canvasHostRef.value
  if (!host) return

  const [threeMod, { RoundedBoxGeometry }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/geometries/RoundedBoxGeometry.js'),
  ])
  if (disposed || !canvasHostRef.value) return
  THREE = threeMod

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
  } catch {
    cubeReady.value = true
    isEntering.value = false
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.className = 'stage-canvas'
  host.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  camera.position.set(0, CAMERA_Y_OFFSET, ENTRY_START_Z)
  camera.lookAt(0, CAMERA_Y_OFFSET, 0)

  const ambient = new THREE.AmbientLight(0xffffff, 1.45)
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45)
  keyLight.position.set(5, 7, 9)
  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.75)
  fillLight.position.set(-6, -4, 5)
  scene.add(ambient, keyLight, fillLight)

  cubeGroup = new THREE.Group()
  slicePivot = new THREE.Group()
  cubeGroup.add(slicePivot)
  scene.add(cubeGroup)

  const colors = isDarkMode() ? PALETTE.dark : PALETTE.light
  bodyMat = new THREE.MeshStandardMaterial({
    color: colors.body,
    roughness: 0.48,
    metalness: 0.12,
  })

  const makeStickerMat = (hex: number) =>
    new THREE!.MeshStandardMaterial({
      color: hex,
      roughness: 0.34,
      metalness: 0.04,
    })

  stickerMats = {
    u: makeStickerMat(colors.u),
    d: makeStickerMat(colors.d),
    f: makeStickerMat(colors.f),
    b: makeStickerMat(colors.b),
    r: makeStickerMat(colors.r),
    l: makeStickerMat(colors.l),
  }

  const bodyGeo = new RoundedBoxGeometry(0.935, 0.935, 0.935, 4, 0.08)
  const stickerGeo = new RoundedBoxGeometry(0.8, 0.8, 0.036, 2, 0.018)
  const centerImgGeo = new THREE.PlaneGeometry(CENTER_PLANE_HALF * 2, CENTER_PLANE_HALF * 2)

  disposables = [
    bodyGeo,
    stickerGeo,
    centerImgGeo,
    bodyMat,
    stickerMats.u,
    stickerMats.d,
    stickerMats.f,
    stickerMats.b,
    stickerMats.r,
    stickerMats.l,
  ]

  const centerDefs: Array<{
    pos: [number, number, number]
    rot: [number, number, number]
    projectIdx: number
  }> = [
    { pos: [0, 0, 1], rot: [0, 0, 0], projectIdx: 0 },
    { pos: [1, 0, 0], rot: [0, Math.PI / 2, 0], projectIdx: 1 },
    { pos: [0, 0, -1], rot: [0, Math.PI, 0], projectIdx: 2 },
    { pos: [-1, 0, 0], rot: [0, -Math.PI / 2, 0], projectIdx: 3 },
    { pos: [0, 1, 0], rot: [-Math.PI / 2, 0, 0], projectIdx: 4 },
    { pos: [0, -1, 0], rot: [Math.PI / 2, 0, 0], projectIdx: 5 },
  ]

  cubies = []
  centerTextures = []
  const offset = 0.46

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue

        const cubie = new THREE.Group()
        cubie.position.set(x, y, z)
        cubie.add(new THREE.Mesh(bodyGeo, bodyMat))

        const isCenter = Math.abs(x) + Math.abs(y) + Math.abs(z) === 1
        if (isCenter) {
          const def = centerDefs.find(
            (d) => d.pos[0] === x && d.pos[1] === y && d.pos[2] === z,
          )
          const project = def ? props.projects[def.projectIdx] : undefined
          if (def && project) {
            const entry = createProjectCenterEntry(project, def.projectIdx)
            centerTextures.push(entry)

            const mat = new THREE.MeshBasicMaterial({ map: entry.texture })
            disposables.push(entry.texture, mat)

            const imgPlane = new THREE.Mesh(centerImgGeo, mat)
            imgPlane.rotation.set(def.rot[0], def.rot[1], def.rot[2])
            imgPlane.position.set(x * (offset + 0.012), y * (offset + 0.012), z * (offset + 0.012))
            cubie.add(imgPlane)
          }
        } else {
          if (y === 1) {
            const tile = new THREE.Mesh(stickerGeo, stickerMats.u)
            tile.rotation.x = -Math.PI / 2
            tile.position.y = offset
            cubie.add(tile)
          }
          if (y === -1) {
            const tile = new THREE.Mesh(stickerGeo, stickerMats.d)
            tile.rotation.x = Math.PI / 2
            tile.position.y = -offset
            cubie.add(tile)
          }
          if (z === 1) {
            const tile = new THREE.Mesh(stickerGeo, stickerMats.f)
            tile.position.z = offset
            cubie.add(tile)
          }
          if (z === -1) {
            const tile = new THREE.Mesh(stickerGeo, stickerMats.b)
            tile.rotation.y = Math.PI
            tile.position.z = -offset
            cubie.add(tile)
          }
          if (x === 1) {
            const tile = new THREE.Mesh(stickerGeo, stickerMats.r)
            tile.rotation.y = Math.PI / 2
            tile.position.x = offset
            cubie.add(tile)
          }
          if (x === -1) {
            const tile = new THREE.Mesh(stickerGeo, stickerMats.l)
            tile.rotation.y = -Math.PI / 2
            tile.position.x = -offset
            cubie.add(tile)
          }
        }

        cubeGroup.add(cubie)
        cubies.push(cubie)
      }
    }
  }

  const entryStartQuat = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-0.34, -0.48, 0.04, 'XYZ'),
  )
  const entryEndQuat = getTargetQuaternion(0)

  cubeGroup.quaternion.copy(entryStartQuat)
  camera.position.z = ENTRY_START_Z
  updateCanvasSize()
  cubeReady.value = true

  const entryStart = performance.now()
  const ENTRY_MS = 560
  const animateEntry = (now: number): void => {
    if (disposed || !cubeGroup || !camera) return
    const t = Math.min((now - entryStart) / ENTRY_MS, 1)
    const eased = easeOutCubic(t)
    cubeGroup.quaternion.slerpQuaternions(entryStartQuat, entryEndQuat, eased)
    camera.position.z = ENTRY_START_Z + (SETTLED_CAMERA_Z - ENTRY_START_Z) * eased
    renderOnce()
    if (t < 1) {
      rafId = window.requestAnimationFrame(animateEntry)
    } else {
      updateCenterHitbox()
      isEntering.value = false
      rafId = null
    }
  }
  rafId = window.requestAnimationFrame(animateEntry)

  resizeObserver = new ResizeObserver(() => updateCanvasSize())
  resizeObserver.observe(host)

  themeObserver = new MutationObserver(() => applyThemeMaterials())
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  void initStage()
})

onBeforeUnmount(() => {
  disposed = true
  window.removeEventListener('keydown', handleKeydown)
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  if (rafId !== null) window.cancelAnimationFrame(rafId)

  for (const item of disposables) item.dispose()
  disposables = []
  centerTextures = []
  renderer?.dispose()
  renderer?.domElement.remove()
  renderer = null
  scene = null
  camera = null
  cubeGroup = null
  slicePivot = null
  cubies = []
})
</script>

<template>
  <div
    class="cube-showcase"
    @wheel="handleWheel"
    @touchstart.passive="handleTouchStart"
    @touchend.passive="handleTouchEnd"
  >
    <!-- Single-screen 3D Cube Stage with flush center project tile & floating bottom controls -->
    <div class="cube-stage-viewport">
      <div
        ref="canvasHostRef"
        class="cube-canvas-host"
        :class="{ 'cube-canvas-host--ready': cubeReady }"
        aria-hidden="true"
      ></div>

      <!-- Native DOM tile fitted 1:1 flush inside the center square's exact projected pixel bounds -->
      <button
        v-if="currentProject"
        type="button"
        class="flush-center-tile"
        :class="{ 'flush-center-tile--visible': showFlushDomTile }"
        :style="{
          width: `${centerSquarePx}px`,
          height: `${centerSquarePx}px`,
          top: centerTopPx !== null ? `${centerTopPx}px` : '43%',
        }"
        :aria-label="`Inspect ${currentProject.title} details`"
        @click="openCurrentProject"
      >
        <div class="flush-tile-img">
          <img
            v-if="currentProject.image"
            :src="currentProject.image"
            :alt="currentProject.imageAlt"
            class="h-full w-full object-cover object-top"
          />
          <ProjectPreview
            v-else
            :image="null"
            :image-alt="currentProject.imageAlt"
            :placeholder-theme="currentProject.placeholderTheme"
            :title="currentProject.title"
            in-modal
            class="h-full w-full !aspect-auto !rounded-none !border-0"
          />
        </div>

        <div class="flush-tile-body">
          <div class="flex items-center justify-between gap-1.5">
            <span class="truncate text-[0.66rem] font-medium text-[var(--color-ink-tertiary)] sm:text-[0.7rem]">
              {{ currentProject.category }}
            </span>
            <span class="flush-counter">
              {{ String(activeIndex + 1).padStart(2, '0') }}/{{ String(projects.length).padStart(2, '0') }}
            </span>
          </div>

          <h2 class="flush-title">
            {{ currentProject.title }}
          </h2>

          <p class="flush-summary">
            {{ currentProject.summary }}
          </p>

          <div class="mt-auto flex items-center justify-between gap-1.5 pt-1">
            <div class="flex min-w-0 flex-wrap gap-1 overflow-hidden">
              <span
                v-for="tech in currentProject.technologies.slice(0, 2)"
                :key="tech"
                class="flush-chip"
              >
                {{ tech }}
              </span>
            </div>

            <span class="flush-cta shrink-0">
              Details
              <ArrowUpRight :size="12" :stroke-width="2.1" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>

      <!-- Floating bottom controls & progress bar docked inside the stage (zero page scroll needed) -->
      <div class="floating-dock">
        <div class="flex items-center justify-between gap-2">
          <button
            type="button"
            class="step-btn"
            :disabled="isTurning"
            aria-label="Previous project"
            @click="prevProject"
          >
            <ChevronLeft :size="16" :stroke-width="2" aria-hidden="true" />
            <span class="hidden sm:inline">Previous</span>
          </button>

          <div class="min-w-0 flex-1 text-center">
            <p class="m-0 truncate text-[0.84rem] font-semibold text-[var(--color-ink)]">
              {{ currentProject?.title }}
            </p>
            <p class="m-0 text-[0.7rem] text-[var(--color-ink-tertiary)]">
              Scroll, swipe, or arrows · Click center for details
            </p>
          </div>

          <button
            type="button"
            class="step-btn"
            :disabled="isTurning"
            aria-label="Next project"
            @click="nextProject"
          >
            <span class="hidden sm:inline">Next</span>
            <ChevronRight :size="16" :stroke-width="2" aria-hidden="true" />
          </button>
        </div>

        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="activeIndex + 1"
          aria-valuemin="1"
          :aria-valuemax="projects.length"
          :aria-label="`Project ${activeIndex + 1} of ${projects.length}`"
        >
          <div
            class="progress-fill"
            :style="{ transform: `scaleX(${progressScale})` }"
          ></div>
        </div>

        <div class="dock-pills" role="tablist" aria-label="Select project face">
          <button
            v-for="(project, idx) in projects"
            :key="project.id"
            type="button"
            role="tab"
            :aria-selected="idx === activeIndex"
            :title="project.title"
            class="step-pill"
            :class="{ 'step-pill--active': idx === activeIndex }"
            :disabled="isTurning"
            @click="goToProject(idx)"
          >
            <span class="step-pill-index">{{ idx + 1 }}</span>
            <span class="hidden lg:inline max-w-[11ch] truncate">{{ project.title }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cube-showcase {
  margin-top: 1.25rem;
}

.cube-stage-viewport {
  position: relative;
  width: 100%;
  height: clamp(29rem, calc(100svh - 13.5rem), 43rem);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  touch-action: pan-y;
}

.cube-canvas-host {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(0.92);
  transition: opacity 420ms var(--ease-out), transform 460ms var(--ease-out);
  pointer-events: none;
}

.cube-canvas-host--ready {
  opacity: 1;
  transform: scale(1);
}

.cube-canvas-host :deep(.stage-canvas) {
  width: 100%;
  height: 100%;
  display: block;
}

/* Native Retina DOM tile sitting 1:1 flush INSIDE the 3D center square */
.flush-center-tile {
  position: absolute;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.6rem;
  text-align: left;
  border-radius: 5px;
  border: 1.5px solid transparent;
  background-color: var(--color-surface);
  color: var(--color-ink);
  cursor: pointer;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  transition: border-color var(--duration-fast) var(--ease-out);
}

.flush-center-tile--visible {
  opacity: 1;
  pointer-events: auto;
}

.flush-tile-img {
  flex: 0 0 48%;
  width: 100%;
  overflow: hidden;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-subtle);
}

.flush-tile-body {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: 0.18rem;
}

.flush-counter {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink-tertiary);
}

.flush-title {
  margin: 0;
  font-size: clamp(0.82rem, 1.25vw, 0.98rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.016em;
  color: var(--color-ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.flush-summary {
  margin: 0;
  font-size: clamp(0.68rem, 1vw, 0.76rem);
  line-height: 1.36;
  color: var(--color-ink-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.flush-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.08rem 0.38rem;
  border-radius: var(--radius-pill);
  font-size: 0.64rem;
  font-weight: 500;
  color: var(--color-ink-secondary);
  background-color: var(--color-surface-subtle);
  white-space: nowrap;
}

.flush-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-accent);
}

@media (hover: hover) and (pointer: fine) {
  .flush-center-tile:hover {
    border-color: var(--color-accent);
  }
}

/* Floating bottom control dock inside the stage */
.floating-dock {
  position: absolute;
  left: 0.85rem;
  right: 0.85rem;
  bottom: 0.85rem;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.7rem 0.9rem;
  border-radius: 16px;
  background-color: color-mix(in srgb, var(--color-surface) 78%, transparent);
  backdrop-filter: blur(18px) saturate(180%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  border: 1px solid var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.dock-pills {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
}

.dock-pills::-webkit-scrollbar {
  display: none;
}

.step-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  min-height: 2.15rem;
  padding: 0.35rem 0.78rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface);
  color: var(--color-ink);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: transform var(--duration-press) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.step-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.step-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.progress-track {
  position: relative;
  width: 100%;
  height: 4px;
  border-radius: var(--radius-pill);
  background-color: var(--color-surface-subtle);
  overflow: hidden;
}

.progress-fill {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-pill);
  background-color: var(--color-ink);
  transform-origin: left center;
  transition: transform 420ms var(--ease-out);
}

.step-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  min-height: 1.75rem;
  padding: 0.18rem 0.58rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-ink-secondary);
  font-size: 0.74rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: transform var(--duration-press) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.step-pill-index {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
}

.step-pill--active {
  background-color: var(--color-btn-primary-bg);
  border-color: var(--color-btn-primary-bg);
  color: var(--color-btn-primary-ink);
}

.step-pill:active:not(:disabled) {
  transform: scale(0.96);
}

@media (hover: hover) and (pointer: fine) {
  .step-btn:hover:not(:disabled) {
    background-color: var(--color-surface-subtle);
  }

  .step-pill:hover:not(:disabled):not(.step-pill--active) {
    background-color: var(--color-surface-subtle);
    color: var(--color-ink);
    border-color: var(--color-border-strong);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .floating-dock {
    background-color: var(--color-surface);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cube-canvas-host,
  .progress-fill {
    transition-duration: 160ms;
  }
}
</style>
