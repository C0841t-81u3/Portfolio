import * as THREE from 'three'
import { DAIS_FRONT_Z, END_Z, THRONE_GATE_Z, THRONE_HALF, THRONE_HEIGHT, THRONE_Z } from '../game/layout.js'
import { Builder, archedWall, voussoirs } from './builder.js'
import { buildStele } from './stele.js'

const H = THRONE_HEIGHT
export const DAIS_TOP = 1.2

function column(b, x, z) {
  b.box('rock', [1.3, 0.4, 1.3], [x, 0.2, z])
  b.box('trim', [1.1, 0.2, 1.1], [x, 0.5, z])
  b.box('rock', [0.9, H - 2, 0.9], [x, (H - 2) / 2 + 0.6, z])
  b.box('dark', [0.14, 1.6, 0.04], [x, 3.4, z + 0.46])
  b.box('dark', [0.55, 0.14, 0.04], [x, 3.75, z + 0.46])
  b.torus('gold', [0.66, 0.04], [x, 5.6, z], [Math.PI / 2, 0, Math.PI / 4])
  b.box('trim', [1.15, 0.24, 1.15], [x, H - 1.25, z])
  b.box('rock', [1.45, 0.24, 1.45], [x, H - 1.01, z])
  b.box('wood', [1.9, 0.3, 1.0], [x, H - 0.74, z])
}

function throneSeat(b) {
  const y = DAIS_TOP
  const z = THRONE_Z
  b.box('wood', [3.3, 0.3, 2.3], [0, y + 0.15, z])
  b.box('gold', [3.36, 0.06, 2.36], [0, y + 0.31, z])
  b.box('wood', [2.1, 0.72, 1.5], [0, y + 0.7, z])
  b.box('gold', [1.7, 0.42, 0.04], [0, y + 0.7, z + 0.76])
  b.box('velvet', [1.56, 0.3, 0.05], [0, y + 0.7, z + 0.775])
  b.box('gold', [2.18, 0.08, 1.58], [0, y + 1.08, z])
  b.box('velvet', [1.85, 0.24, 1.35], [0, y + 1.22, z + 0.03])
  for (const side of [-1, 1]) {
    const x = side * 1.14
    for (const dz of [0.7, -0.7]) b.sphere('gold', 0.19, [x, y + 0.46, z + dz], [1, 0.85, 1])
    b.cyl('gold', [0.09, 0.12, 1.45, 14], [x, y + 1.2, z + 0.66])
    b.box('wood', [0.34, 0.2, 1.55], [x, y + 1.98, z - 0.02])
    b.box('gold', [0.38, 0.05, 1.58], [x, y + 2.1, z - 0.02])
    // gilded knobs ending the arms
    b.sphere('gold', 0.19, [x, y + 2.02, z + 0.78])
    b.torus('gold', [0.14, 0.03], [x, y + 2.02, z + 0.66], [0, 0, 0])
    // tall posts of the back
    b.cyl('gold', [0.11, 0.14, 4.2, 14], [x, y + 2.4, z - 0.72])
    for (const ly of [1.4, 2.4, 3.4]) b.torus('gold', [0.14, 0.035], [x, y + ly, z - 0.72], [Math.PI / 2, 0, 0])
    b.sphere('gold', 0.2, [x, y + 4.66, z - 0.72])
    b.box('gold', [0.07, 0.42, 0.07], [x, y + 5.0, z - 0.72])
    b.box('gold', [0.28, 0.07, 0.07], [x, y + 5.05, z - 0.72])
  }
  b.box('wood', [2.16, 3.0, 0.24], [0, y + 2.6, z - 0.74])
  b.cyl('wood', [1.08, 1.08, 0.24, 32], [0, y + 4.1, z - 0.74], [Math.PI / 2, 0, 0], [1, 1, 0.55])
  b.torus('gold', [1.08, 0.06, Math.PI], [0, y + 4.1, z - 0.62], [0, 0, 0])
  b.box('velvet', [1.55, 2.3, 0.08], [0, y + 2.65, z - 0.6])
  for (const side of [-1, 1]) b.box('gold', [0.07, 2.4, 0.06], [side * 0.8, y + 2.65, z - 0.56])
  b.box('gold', [1.67, 0.07, 0.06], [0, y + 3.84, z - 0.56])
  b.torus('gold', [0.5, 0.045], [0, y + 3.0, z - 0.54])
  // crown above the back
  const cy = y + 4.85
  b.lathe('gold', [[0.3, 0], [0.36, 0.05], [0.32, 0.12], [0.37, 0.34]], [0, cy, z - 0.74])
  b.sphere('velvet', 0.31, [0, cy + 0.24, z - 0.74], [1, 0.8, 1])
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    b.cone('gold', [0.07, 0.24, 6], [Math.cos(a) * 0.36, cy + 0.45, z - 0.74 + Math.sin(a) * 0.36])
  }
  b.torus('gold', [0.34, 0.025, Math.PI], [0, cy + 0.34, z - 0.74])
  b.box('gold', [0.07, 0.4, 0.07], [0, cy + 0.82, z - 0.74])
  b.box('gold', [0.26, 0.07, 0.07], [0, cy + 0.87, z - 0.74])
}

/** Royal canopy with a gold fringe. */
function canopy(b) {
  const y = DAIS_TOP
  const z = THRONE_Z
  for (const side of [-1, 1]) {
    for (const dz of [-1.35, 0.55]) {
      b.cyl('gold', [0.07, 0.09, 5.7, 10], [side * 2.15, y + 2.85, z + dz])
      b.sphere('gold', 0.15, [side * 2.15, y + 6.15, z + dz])
    }
  }
  b.box('velvet', [4.6, 0.22, 2.2], [0, y + 5.72, z - 0.4])
  b.box('gold', [4.7, 0.07, 2.3], [0, y + 5.86, z - 0.4])
  b.box('velvet', [4.6, 0.42, 0.06], [0, y + 5.45, z + 0.7])
  for (let x = -2.2; x <= 2.21; x += 0.16) b.cone('gold', [0.045, 0.22, 5], [x, y + 5.14, z + 0.7], [Math.PI, 0, 0])
}

/** Gilded sunburst set into the end wall behind the seat. */
function sunburst(b) {
  const z = END_Z + 0.42
  const cy = 5.2
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const len = i % 2 ? 1.5 : 2.5
    const r = 3.0 + len / 2
    if (cy + Math.sin(a) * (r + len / 2) < 1.3) continue
    b.box('gold', [len, i % 2 ? 0.07 : 0.12, 0.05], [Math.cos(a) * r, cy + Math.sin(a) * r, z], [0, 0, a])
  }
  b.torus('gold', [2.9, 0.09], [0, cy, z])
}

export function buildThroneRoom() {
  const lights = []
  const flames = []
  const b = new Builder()
  const z0 = THRONE_GATE_Z
  const depth = z0 - END_Z
  const mid = (z0 + END_Z) / 2
  const W = THRONE_HALF * 2

  b.box('royalFloor', [W + 0.6, 0.2, depth], [0, -0.1, mid])
  b.box('gateWood', [W + 0.6, 0.2, depth], [0, H + 0.1, mid])
  b.box('tuff', [W + 0.6, H, 0.6], [0, H / 2, END_Z])
  for (const side of [-1, 1]) {
    b.box('tuff', [0.5, H, depth], [side * (THRONE_HALF + 0.25), H / 2, mid])
    b.box('granite', [0.16, 1.1, depth], [side * (THRONE_HALF - 0.05), 0.55, mid])
    b.box('gold', [0.06, 0.07, depth], [side * (THRONE_HALF - 0.15), 1.14, mid])
    b.box('wood', [0.2, 0.26, depth], [side * (THRONE_HALF - 0.08), 9.6, mid])
    for (let z = z0 - 0.6; z > END_Z; z -= 0.85) {
      b.cyl('wood', [0.13, 0.13, 0.34, 10], [side * (THRONE_HALF - 0.16), 9.95, z], [0, 0, Math.PI / 2])
    }
    for (const dz of [-5, -11, -18]) column(b, side * 6.4, z0 + dz)
  }
  for (let z = z0 - 2; z > END_Z; z -= 3.4) b.box('wood', [W, 0.42, 0.42], [0, H - 0.21, z])

  // entrance arch of the throne room
  b.add('tuffDark', archedWall(W + 0.6, H, 0.9, 3.2, 4.0), [0, 0, z0])
  voussoirs(b, [0, 4.0, z0 + 0.52], 3.2, { count: 21, size: 0.6, depth: 0.18 })
  voussoirs(b, [0, 4.0, z0 - 0.52], 3.2, { count: 21, size: 0.6, depth: 0.18 })
  for (const side of [-1, 1]) {
    b.cyl('gold', [0.2, 0.24, 3.9, 14], [side * 3.5, 1.95, z0 + 0.62])
    b.box('trim', [0.7, 0.3, 0.6], [side * 3.5, 4.0, z0 + 0.62])
  }
  lights.push({ pos: [0, 7.4, z0 + 2.4], color: '#ffc889', intensity: 16, distance: 11 })

  // four steps up to the dais
  for (let k = 0; k < 4; k++) {
    const front = DAIS_FRONT_Z - k * 0.6
    const width = 12.4 - k * 0.7
    const h = 0.3 * (k + 1)
    b.box(k % 2 ? 'trim' : 'ivory', [width, h, front - END_Z], [0, h / 2 - 0.004 * k, (front + END_Z) / 2])
    b.box('velvet', [2.8, 0.025, 0.62], [0, h + 0.012, front - 0.3])
    b.box('velvet', [2.8, 0.3, 0.025], [0, h - 0.15, front + 0.012])
    for (const side of [-1, 1]) b.box('gold', [0.09, 0.035, 0.62], [side * 1.45, h + 0.018, front - 0.3])
    b.box('gold', [width, 0.035, 0.05], [0, h - 0.02, front + 0.012])
  }
  b.box('velvet', [2.8, 0.025, DAIS_FRONT_Z - 2.4 - (THRONE_Z + 1.2)], [0, DAIS_TOP + 0.012, (DAIS_FRONT_Z - 2.4 + THRONE_Z + 1.2) / 2])

  throneSeat(b)
  canopy(b)
  sunburst(b)

  for (const side of [-1, 1]) {
    buildStele(b, [side * 7.6, 0, THRONE_Z - 1.4], -side * 0.35, 1.7, 9.2)
    // ceremonial umbrellas
    const ux = side * 4.9
    const uz = THRONE_Z + 0.6
    const cloth = 'velvet'
    b.cyl('gold', [0.045, 0.045, 4.3, 8], [ux, DAIS_TOP + 2.15, uz])
    b.cone(cloth, [1.05, 0.55, 12], [ux, DAIS_TOP + 4.5, uz])
    b.torus('gold', [1.03, 0.04], [ux, DAIS_TOP + 4.24, uz], [Math.PI / 2, 0, 0])
    b.sphere('gold', 0.12, [ux, DAIS_TOP + 4.85, uz])
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      b.cone('gold', [0.05, 0.26, 5], [ux + Math.cos(a) * 1.02, DAIS_TOP + 4.07, uz + Math.sin(a) * 1.02], [Math.PI, 0, 0])
    }
    // great braziers before the dais
    const bx = side * 4.6
    const bz = DAIS_FRONT_Z + 0.9
    b.cyl('granite', [0.34, 0.5, 1.1, 8], [bx, 0.55, bz])
    b.cyl('gold', [0.62, 0.26, 0.42, 16], [bx, 1.3, bz])
    b.torus('gold', [0.62, 0.05], [bx, 1.52, bz], [Math.PI / 2, 0, 0])
    flames.push({ pos: [bx, 1.42, bz], scale: 1.6 })
    lights.push({ pos: [bx, 2.6, bz + 0.3], color: '#ff9e4a', intensity: 30, distance: 15 })
    lights.push({ pos: [side * 3.6, 6.2, THRONE_Z + 3.6], color: '#ffd9a2', intensity: 34, distance: 15 })
  }
  lights.push({ pos: [0, 9.8, END_Z + 2.4], color: '#ffd08a', intensity: 34, distance: 13 })
  lights.push({ pos: [0, 10, z0 - 8], color: '#ffd4a0', intensity: 40, distance: 22 })

  return { meshes: b.build(), lights, flames }
}

export const throneCrossPosition = new THREE.Vector3(0, DAIS_TOP + 3.0, THRONE_Z - 0.53)
