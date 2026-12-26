import { ARCHES, BAYS, HALL_HALF, HALL_HEIGHT, ARCH_HALF, THRONE_GATE_Z } from '../game/layout.js'
import { Builder, archedWall, voussoirs } from './builder.js'

const CHUNK = 18
const H = HALL_HEIGHT

function pilaster(b, side, z) {
  const x = side * (HALL_HALF - 0.22)
  b.box('rock', [0.75, 0.42, 1.05], [x - side * 0.08, 0.21, z])
  b.box('rock', [0.5, 5.1, 0.78], [x, 2.95, z])
  // carved recess and stepped Aksumite capital
  b.box('dark', [0.04, 1.3, 0.16], [x - side * 0.25, 1.7, z])
  b.box('dark', [0.04, 0.16, 0.5], [x - side * 0.25, 2, z])
  b.box('trim', [0.72, 0.18, 0.98], [x - side * 0.06, 5.55, z])
  b.box('rock', [0.92, 0.18, 1.18], [x - side * 0.14, 5.73, z])
  b.box('rock', [0.46, H - 5.8, 0.6], [x + side * 0.02, (H + 5.8) / 2, z])
}

function torch(b, lights, flames, side, z) {
  const x = side * (HALL_HALF - 0.72)
  b.box('iron', [0.34, 0.07, 0.07], [side * (HALL_HALF - 0.58), 3.2, z])
  b.cyl('iron', [0.17, 0.07, 0.24, 10], [x, 3.22, z])
  b.torus('gold', [0.17, 0.018], [x, 3.35, z], [Math.PI / 2, 0, 0])
  flames.push({ pos: [x, 3.3, z], scale: 0.62 })
  lights.push({ pos: [x - side * 0.35, 3.8, z], color: '#ffad5c', intensity: 16, distance: 11 })
}

/** Cross-shaped opening, after the rock-hewn windows of Lalibela. */
function crossWindow(b, side, z) {
  const x = side * (HALL_HALF + 0.02)
  b.box('trim', [0.16, 1.7, 1.7], [x, 7.5, z])
  b.box('dark', [0.06, 1.36, 1.36], [x - side * 0.08, 7.5, z])
  b.box('moonGlow', [0.04, 1.14, 0.3], [x - side * 0.11, 7.5, z])
  b.box('moonGlow', [0.04, 0.3, 1.14], [x - side * 0.115, 7.5, z])
  for (const [dy, dz] of [[0.57, 0], [-0.57, 0], [0, 0.57], [0, -0.57]]) {
    b.box('moonGlow', [0.04, dy ? 0.16 : 0.46, dy ? 0.46 : 0.16], [x - side * 0.112, 7.5 + dy, z + dz])
  }
}

function chapterArch(b, lights, z, depth = 0.8) {
  b.add('tuffDark', archedWall(HALL_HALF * 2 + 0.6, H, depth, ARCH_HALF, 3.5), [0, 0, z])
  for (const face of [1, -1]) {
    voussoirs(b, [0, 3.5, z + face * (depth / 2 + 0.06)], ARCH_HALF, { count: 19, size: 0.5, depth: 0.16 })
    for (const side of [-1, 1]) {
      const x = side * (ARCH_HALF + 0.28)
      const zz = z + face * (depth / 2 + 0.14)
      b.cyl('rock', [0.2, 0.22, 3.0, 14], [x, 1.8, zz])
      b.box('trim', [0.56, 0.3, 0.44], [x, 0.15, zz])
      b.box('trim', [0.56, 0.22, 0.44], [x, 3.4, zz])
      b.torus('gold', [0.22, 0.025], [x, 3.22, zz], [Math.PI / 2, 0, 0])
    }
  }
  lights.push({ pos: [0, 6.4, z + 2.2], color: '#ffc889', intensity: 14, distance: 10 })
}

/** Everything that stays put between the gate and the throne arch, cut into cullable lengths. */
export function buildHall() {
  const lights = []
  const flames = []
  const chunks = []
  const start = -1
  const end = THRONE_GATE_Z

  for (let z0 = start; z0 > end; z0 -= CHUNK) {
    const z1 = Math.max(end, z0 - CHUNK)
    const len = z0 - z1
    const mid = (z0 + z1) / 2
    const b = new Builder()

    b.box('floor', [HALL_HALF * 2 + 0.6, 0.2, len], [0, -0.1, mid])
    b.box('gateWood', [HALL_HALF * 2 + 0.6, 0.2, len], [0, H + 0.1, mid])

    for (const side of [-1, 1]) {
      b.box('tuff', [0.5, H, len], [side * (HALL_HALF + 0.25), H / 2, mid])
      b.box('granite', [0.14, 0.95, len], [side * (HALL_HALF - 0.05), 0.47, mid])
      b.box('trim', [0.22, 0.12, len], [side * (HALL_HALF - 0.08), 1.0, mid])
      // Aksumite timber bands with their round beam ends ("monkey heads")
      b.box('wood', [0.16, 0.2, len], [side * (HALL_HALF - 0.06), 5.95, mid])
      b.box('wood', [0.16, 0.2, len], [side * (HALL_HALF - 0.06), 6.55, mid])
      for (let z = z0 - 0.4; z > z1; z -= 0.75) {
        b.cyl('wood', [0.11, 0.11, 0.28, 10], [side * (HALL_HALF - 0.14), 6.25, z], [0, 0, Math.PI / 2])
      }
    }

    for (let z = z0 - 1.5; z > z1; z -= 3) {
      b.box('wood', [HALL_HALF * 2, 0.34, 0.34], [0, H - 0.17, z])
    }

    for (const z of BAYS) {
      if (z > z0 || z <= z1) continue
      for (const side of [-1, 1]) {
        pilaster(b, side, z)
        torch(b, lights, flames, side, z)
      }
    }
    BAYS.forEach((z, i) => {
      const next = BAYS[i + 1]
      if (next === undefined || z - next > 9) return
      const at = (z + next) / 2
      if (at <= z0 && at > z1 && !ARCHES.some((a) => Math.abs(a.z - at) < 1.6)) {
        crossWindow(b, -1, at)
        crossWindow(b, 1, at)
      }
    })

    for (const arch of ARCHES) {
      if (arch.id !== 'throne' && arch.z <= z0 && arch.z > z1) chapterArch(b, lights, arch.z)
    }
    lights.push({ pos: [0, 7.4, mid], color: '#ffd4a0', intensity: 18, distance: 16 })

    chunks.push({ zMin: z1, zMax: z0, meshes: b.build() })
  }

  buildVestibule(chunks[0])
  return { chunks, lights, flames }
}

/** Welcome corner: a coffee ceremony set beside a woven mesob. */
function buildVestibule(chunk) {
  const b = new Builder()
  const x = 5.15
  const z = -7.5
  b.box('velvet', [1.3, 0.03, 2.6], [x, 0.03, z])
  b.box('wood', [0.8, 0.08, 1.15], [x, 0.3, z - 0.55])
  for (const [dx, dz] of [[-0.32, -0.48], [0.32, -0.48], [-0.32, 0.48], [0.32, 0.48]]) {
    b.box('wood', [0.08, 0.26, 0.08], [x + dx, 0.14, z - 0.55 + dz])
  }
  // jebena: round clay pot, long neck, spout and handle
  b.lathe('dark', [[0, 0], [0.12, 0.01], [0.2, 0.1], [0.19, 0.2], [0.09, 0.3], [0.05, 0.36], [0.05, 0.48], [0.08, 0.52], [0, 0.53]], [x + 0.08, 0.34, z - 0.25])
  b.cyl('dark', [0.018, 0.035, 0.24, 8], [x - 0.13, 0.6, z - 0.25], [0, 0, 0.75])
  b.torus('dark', [0.11, 0.02, Math.PI], [x + 0.2, 0.66, z - 0.25], [0, 0, -Math.PI / 2])
  for (let i = 0; i < 6; i++) {
    b.cyl('ivory', [0.045, 0.03, 0.07, 10], [x - 0.2 + (i % 2) * 0.2, 0.38, z - 1.0 + Math.floor(i / 2) * 0.16])
  }
  chunk.meshes.push(...b.build())
}
