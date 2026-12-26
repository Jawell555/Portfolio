<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type * as ThreeNS from 'three'
import { useProjectsViewMode } from '@/composables/useProjectsViewMode'

type Axis = 'x' | 'y' | 'z'
type Layer = -1 | 0 | 1

interface Move {
  axis: Axis
  layer: Layer
  dir: 1 | -1
}

interface SavedCubieTransform {
  p: [number, number, number]
  m: number[] // 9 integer rotation matrix entries (column-major 3x3)
}

const TURN_DURATION_MS = 480
const COALESCE_MS = 120
const MAX_QUEUE = 3
const STORAGE_KEY = 'portfolio-cube-3d-v1'
const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], input[type="submit"], input[type="button"], summary'

// Deterministic mixed starting state (applied once on first visit, never random on refresh)
const INITIAL_MOVES: Move[] = [
  { axis: 'y', layer: 1, dir: 1 },
  { axis: 'x', layer: 1, dir: -1 },
  { axis: 'z', layer: 1, dir: 1 },
  { axis: 'y', layer: 0, dir: -1 },
  { axis: 'x', layer: 1, dir: 1 },
]

// Visible outer faces (top +y, right +x, front +z) plus middle slices
const VISIBLE_SLICES: Array<{ axis: Axis; layer: Layer }> = [
  { axis: 'y', layer: 1 },
  { axis: 'z', layer: 1 },
  { axis: 'x', layer: 1 },
  { axis: 'y', layer: 0 },
  { axis: 'x', layer: 0 },
  { axis: 'z', layer: 0 },
]

// Authentic Western Rubik's Cube color scheme
// Opposites: White/Yellow (U/D), Green/Blue (F/B), Red/Orange (R/L)
const PALETTE = {
  light: {
    body: 0x181a1f, // Classic matte black plastic core
    u: 0xf8fafc, // White (Top)
    d: 0xfacc15, // Yellow (Bottom)
    f: 0x16a34a, // Green (Front)
    b: 0x2563eb, // Blue (Back)
    r: 0xdc2626, // Red (Right)
    l: 0xf97316, // Orange (Left)
  },
  dark: {
    body: 0x12141a, // Classic matte black plastic core
    u: 0xf1f5f9, // White (Top)
    d: 0xfde047, // Yellow (Bottom)
    f: 0x22c55e, // Green (Front)
    b: 0x3b82f6, // Blue (Back)
    r: 0xef4444, // Red (Right)
    l: 0xfb923c, // Orange (Left)
  },
} as const

const containerRef = ref<HTMLElement | null>(null)
const router = useRouter()
const { isCubeShowcaseActive } = useProjectsViewMode()

let disposed = false
let isAnimating = false
let lastMove: Move | null = null
let lastTriggerTime = 0
const moveQueue: Move[] = []

let removeAfterEach: (() => void) | null = null
let themeObserver: MutationObserver | null = null
let rafId: number | null = null

// Three.js runtime references (loaded dynamically after mount)
let THREE: typeof ThreeNS | null = null
let renderer: ThreeNS.WebGLRenderer | null = null
let scene: ThreeNS.Scene | null = null
let camera: ThreeNS.PerspectiveCamera | null = null
let cubeGroup: ThreeNS.Group | null = null
let pivotGroup: ThreeNS.Group | null = null
let cubieMeshes: ThreeNS.Object3D[] = []
let bodyMat: ThreeNS.MeshStandardMaterial | null = null
let stickerMats: Record<'u' | 'd' | 'f' | 'b' | 'r' | 'l', ThreeNS.MeshStandardMaterial> | null =
  null
let disposables: Array<{ dispose: () => void }> = []

function isDarkMode(): boolean {
  return document.documentElement.dataset.theme === 'dark'
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4)
}

function renderOnce(): void {
  if (!renderer || !scene || !camera) return
  renderer.render(scene, camera)
}

function snapCubieMatrix(cubie: ThreeNS.Object3D): void {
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
  cubie.updateMatrix()
}

function saveCubeState(): void {
  if (!THREE || cubieMeshes.length !== 26) return
  try {
    const payload: SavedCubieTransform[] = cubieMeshes.map((cubie) => {
      const m = new THREE!.Matrix4().makeRotationFromQuaternion(cubie.quaternion).elements
      return {
        p: [
          Math.round(cubie.position.x),
          Math.round(cubie.position.y),
          Math.round(cubie.position.z),
        ],
        m: [
          Math.round(m[0]),
          Math.round(m[1]),
          Math.round(m[2]),
          Math.round(m[4]),
          Math.round(m[5]),
          Math.round(m[6]),
          Math.round(m[8]),
          Math.round(m[9]),
          Math.round(m[10]),
        ],
      }
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage access errors
  }
}

function restoreCubeState(): boolean {
  if (!THREE || cubieMeshes.length !== 26) return false
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as SavedCubieTransform[]
    if (!Array.isArray(parsed) || parsed.length !== 26) return false

    const mat = new THREE.Matrix4()
    for (let i = 0; i < 26; i++) {
      const item = parsed[i]
      if (!item || !Array.isArray(item.p) || !Array.isArray(item.m) || item.m.length !== 9) {
        return false
      }
      const cubie = cubieMeshes[i]
      cubie.position.set(item.p[0], item.p[1], item.p[2])
      mat.set(
        item.m[0],
        item.m[3],
        item.m[6],
        0,
        item.m[1],
        item.m[4],
        item.m[7],
        0,
        item.m[2],
        item.m[5],
        item.m[8],
        0,
        0,
        0,
        0,
        1,
      )
      cubie.quaternion.setFromRotationMatrix(mat)
    }
    return true
  } catch {
    return false
  }
}

function applyInstantMove(move: Move): void {
  if (!cubeGroup || !pivotGroup) return
  pivotGroup.rotation.set(0, 0, 0)
  pivotGroup.updateMatrixWorld(true)

  const affected = cubieMeshes.filter((c) => Math.round(c.position[move.axis]) === move.layer)
  for (const c of affected) pivotGroup.attach(c)

  pivotGroup.rotation[move.axis] = move.dir * (Math.PI / 2)
  pivotGroup.updateMatrixWorld(true)

  for (const c of affected) {
    cubeGroup.attach(c)
    snapCubieMatrix(c)
  }
  pivotGroup.rotation.set(0, 0, 0)
}

function pickRandomMove(): Move {
  const dirs: Array<-1 | 1> = [-1, 1]
  for (let attempt = 0; attempt < 10; attempt++) {
    const slice = VISIBLE_SLICES[Math.floor(Math.random() * VISIBLE_SLICES.length)]
    const dir = dirs[Math.floor(Math.random() * dirs.length)]
    const candidate: Move = { axis: slice.axis, layer: slice.layer, dir }

    const isImmediateUndo =
      lastMove &&
      lastMove.axis === candidate.axis &&
      lastMove.layer === candidate.layer &&
      lastMove.dir === -candidate.dir
    if (!isImmediateUndo) return candidate
  }
  return { axis: 'y', layer: 1, dir: 1 }
}

function runAnimatedMove(move: Move): void {
  if (disposed || !cubeGroup || !pivotGroup) {
    isAnimating = false
    return
  }

  isAnimating = true
  lastMove = move

  pivotGroup.rotation.set(0, 0, 0)
  pivotGroup.updateMatrixWorld(true)

  const affected = cubieMeshes.filter((c) => Math.round(c.position[move.axis]) === move.layer)
  for (const c of affected) pivotGroup.attach(c)

  const targetAngle = move.dir * (Math.PI / 2)
  const startTime = performance.now()
  const baseRotX = 0
  const baseRotY = 0

  const step = (now: number): void => {
    if (disposed || !cubeGroup || !pivotGroup) return
    const elapsed = now - startTime
    const rawT = Math.min(elapsed / TURN_DURATION_MS, 1)
    const eased = easeOutQuart(rawT)

    pivotGroup.rotation[move.axis] = targetAngle * eased

    // Gentle whole-cube physical follow-through recoil
    const recoil = Math.sin(rawT * Math.PI) * 0.045 * move.dir
    cubeGroup.rotation.x = baseRotX + (move.axis === 'x' ? recoil : 0)
    cubeGroup.rotation.y = baseRotY + (move.axis === 'y' ? recoil : move.axis === 'z' ? recoil * 0.6 : 0)

    renderOnce()

    if (rawT < 1) {
      rafId = window.requestAnimationFrame(step)
      return
    }

    // Bake exact final 90-degree orientation back into cubeGroup
    pivotGroup.rotation[move.axis] = targetAngle
    pivotGroup.updateMatrixWorld(true)
    for (const c of affected) {
      cubeGroup.attach(c)
      snapCubieMatrix(c)
    }
    pivotGroup.rotation.set(0, 0, 0)
    cubeGroup.rotation.set(0, 0, 0)
    saveCubeState()
    renderOnce()

    isAnimating = false
    rafId = null

    if (moveQueue.length > 0) {
      const nextMove = moveQueue.shift()
      if (nextMove) {
        rafId = window.requestAnimationFrame(() => runAnimatedMove(nextMove))
      }
    }
  }

  rafId = window.requestAnimationFrame(step)
}

function triggerTurn(): void {
  if (disposed || !renderer || isCubeShowcaseActive.value) return

  const now = performance.now()
  if (now - lastTriggerTime < COALESCE_MS) return
  lastTriggerTime = now

  const move = pickRandomMove()
  if (isAnimating) {
    if (moveQueue.length < MAX_QUEUE) {
      moveQueue.push(move)
    }
    return
  }

  runAnimatedMove(move)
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
  renderOnce()
}

function handleCaptureClick(event: MouseEvent): void {
  const target = event.target as Element | null
  if (!target) return
  if (target.closest(INTERACTIVE_SELECTOR)) {
    triggerTurn()
  }
}

function handleCaptureSubmit(): void {
  triggerTurn()
}

function handleCaptureKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    if (document.querySelector('[role="dialog"]')) {
      triggerTurn()
    }
    return
  }

  if (event.key === 'Enter' || event.key === ' ') {
    const target = event.target as Element | null
    if (target?.closest(INTERACTIVE_SELECTOR)) {
      triggerTurn()
    }
  }
}

async function initScene(): Promise<void> {
  const host = containerRef.value
  if (!host) return

  const [threeMod, { RoundedBoxGeometry }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/geometries/RoundedBoxGeometry.js'),
  ])

  if (disposed || !containerRef.value) return
  THREE = threeMod

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    })
  } catch {
    // Gracefully skip if WebGL is unavailable
    return
  }

  const size = 320
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(size, size, false)
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.className = 'cube-canvas'
  host.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100)
  camera.position.set(5.9, 4.7, 6.3)
  camera.lookAt(0, 0, 0)

  // Soft studio lighting
  const ambient = new THREE.AmbientLight(0xffffff, 1.35)
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55)
  keyLight.position.set(6, 10, 8)
  const rimLight = new THREE.DirectionalLight(0xcbd5ff, 0.75)
  rimLight.position.set(-7, -3, -5)
  scene.add(ambient, keyLight, rimLight)

  cubeGroup = new THREE.Group()
  pivotGroup = new THREE.Group()
  cubeGroup.add(pivotGroup)
  scene.add(cubeGroup)

  const colors = isDarkMode() ? PALETTE.dark : PALETTE.light
  bodyMat = new THREE.MeshStandardMaterial({
    color: colors.body,
    roughness: 0.52,
    metalness: 0.1,
  })

  const makeStickerMat = (hex: number) =>
    new THREE!.MeshStandardMaterial({
      color: hex,
      roughness: 0.36,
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

  const bodyGeo = new RoundedBoxGeometry(0.92, 0.92, 0.92, 4, 0.09)
  const stickerGeo = new RoundedBoxGeometry(0.75, 0.75, 0.036, 2, 0.018)

  disposables = [
    bodyGeo,
    stickerGeo,
    bodyMat,
    stickerMats.u,
    stickerMats.d,
    stickerMats.f,
    stickerMats.b,
    stickerMats.r,
    stickerMats.l,
  ]

  cubieMeshes = []
  const offset = 0.454

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue

        const cubie = new THREE.Group()
        cubie.position.set(x, y, z)

        const core = new THREE.Mesh(bodyGeo, bodyMat)
        cubie.add(core)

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

        cubeGroup.add(cubie)
        cubieMeshes.push(cubie)
      }
    }
  }

  if (!restoreCubeState()) {
    for (const move of INITIAL_MOVES) {
      applyInstantMove(move)
    }
    saveCubeState()
  }

  renderOnce()

  // Watch Light/Dark theme changes to re-tint materials and repaint 1 frame
  themeObserver = new MutationObserver(() => applyThemeMaterials())
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
}

onMounted(() => {
  document.addEventListener('click', handleCaptureClick, { capture: true, passive: true })
  document.addEventListener('submit', handleCaptureSubmit, { capture: true, passive: true })
  document.addEventListener('keydown', handleCaptureKeydown, { capture: true, passive: true })

  removeAfterEach = router.afterEach((to, from) => {
    if (from.matched.length > 0 && to.path !== from.path) {
      triggerTurn()
    }
  })

  void initScene()
})

onBeforeUnmount(() => {
  disposed = true
  document.removeEventListener('click', handleCaptureClick, true)
  document.removeEventListener('submit', handleCaptureSubmit, true)
  document.removeEventListener('keydown', handleCaptureKeydown, true)
  removeAfterEach?.()
  themeObserver?.disconnect()
  if (rafId !== null) window.cancelAnimationFrame(rafId)

  for (const item of disposables) item.dispose()
  disposables = []
  renderer?.dispose()
  renderer?.domElement.remove()
  renderer = null
  scene = null
  camera = null
  cubeGroup = null
  pivotGroup = null
  cubieMeshes = []
})
</script>

<template>
  <div
    ref="containerRef"
    class="cube-backdrop no-print"
    :class="{ 'cube-backdrop--handoff': isCubeShowcaseActive }"
    aria-hidden="true"
  ></div>
</template>

<style scoped>
.cube-backdrop {
  position: fixed;
  left: -2.25rem;
  bottom: -1.75rem;
  z-index: 0;
  width: 20rem;
  height: 20rem;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: var(--cube-opacity);
  transition: opacity 340ms var(--ease-out),
    transform 420ms var(--ease-out);
  mask-image: radial-gradient(circle at 52% 48%, #000 66%, transparent 98%);
  -webkit-mask-image: radial-gradient(circle at 52% 48%, #000 66%, transparent 98%);
}

.cube-backdrop--handoff {
  opacity: 0;
  transform: translate(16vw, -16vh) scale(1.24);
}

.cube-backdrop :deep(.cube-canvas) {
  width: 100%;
  height: 100%;
  display: block;
}

@media (max-width: 767px) {
  .cube-backdrop {
    left: -4.5rem;
    bottom: -3.75rem;
    width: 15rem;
    height: 15rem;
    opacity: var(--cube-opacity-mobile);
  }
}
</style>
