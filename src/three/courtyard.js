import * as THREE from 'three'
import { BRAZIERS, HUTS, STELAE } from '../game/layout.js'
import { Builder, archedWall, voussoirs } from './builder.js'
import { buildStele } from './stele.js'

export const GATE_HALF = 2.2
export const GATE_SPRING = 3.4

/** Rounded merlons, the profile that crowns the walls of Fasil Ghebbi. */
function merlon(b, x, y, z, rotY = 0, s = 1) {
  b.frame([x, y, z], rotY, () => {
    b.box('gondar', [0.7 * s, 0.6 * s, 0.6 * s], [0, 0.3 * s, 0])
    b.cyl('gondar', [0.35 * s, 0.35 * s, 0.6 * s, 14], [0, 0.6 * s, 0], [Math.PI / 2, 0, 0])
  })
}

/** Glowing arched window with a red tuff surround. */
function archWindow(b, x, y, z, rotY = 0, w = 0.9, h = 1.4) {
  b.frame([x, y, z], rotY, () => {
    b.box('glow', [w, h, 0.08], [0, h / 2, 0])
    b.cyl('glow', [w / 2, w / 2, 0.08, 20], [0, h, 0], [Math.PI / 2, 0, 0])
    b.box('gateWood', [0.08, h + w / 2, 0.06], [0, (h + w / 2) / 2, 0.07])
    b.box('gateWood', [w, 0.08, 0.06], [0, h * 0.55, 0.07])
    // carved wooden lattice over the lit panes
    for (const s of [-1, 1]) b.box('gateWood', [0.05, h, 0.05], [(s * w) / 4, h / 2, 0.065])
    for (const t of [0.14, 0.34, 0.77, 0.97]) b.box('gateWood', [w, 0.045, 0.05], [0, h * t, 0.065])
    for (const s of [-1, 1]) b.box('trim', [0.2, h, 0.24], [s * (w / 2 + 0.1), h / 2, 0.08])
    b.box('trim', [w + 0.6, 0.18, 0.34], [0, -0.09, 0.1])
  })
  const cos = Math.cos(rotY)
  const sin = Math.sin(rotY)
  voussoirs(b, [x + sin * 0.08, y + h, z + cos * 0.08], w / 2, { count: 9, size: 0.24, depth: 0.24, rotY })
}

function dome(b, x, y, z, r) {
  const profile = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    profile.push([Math.cos((t * Math.PI) / 2) * r * (1 + 0.08 * Math.sin(t * Math.PI)), t * r * 1.35])
  }
  b.lathe('ivory', profile, [x, y, z], 32)
  b.cyl('trim', [0.14, 0.2, 0.5, 10], [x, y + r * 1.35 + 0.18, z])
  b.sphere('gold', 0.22, [x, y + r * 1.35 + 0.62, z])
  b.box('gold', [0.09, 0.9, 0.09], [x, y + r * 1.35 + 1.2, z])
  b.box('gold', [0.55, 0.09, 0.09], [x, y + r * 1.35 + 1.3, z])
}

function tower(b, x, z, r, height, windows) {
  b.cyl('gondar', [r, r * 1.08, height, 32], [x, height / 2, z])
  for (const y of [height * 0.55, height - 0.2]) b.torus('trim', [r + 0.06, 0.2], [x, y, z], [Math.PI / 2, 0, 0])
  b.cyl('gondar', [r + 0.28, r + 0.1, 0.5, 32], [x, height + 0.1, z])
  const count = Math.round(r * 5)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    merlon(b, x + Math.sin(a) * r, height + 0.3, z + Math.cos(a) * r, a, 0.75)
  }
  dome(b, x, height + 0.3, z, r * 0.72)
  for (const [a, y] of windows) {
    const rr = r * (1.08 - 0.08 * (y / height)) + 0.02
    archWindow(b, x + Math.sin(a) * rr, y, z + Math.cos(a) * rr, a, 0.6, 0.95)
  }
}

function hut(b, x, z) {
  b.cyl('tuffDark', [2.15, 2.25, 2.5, 28], [x, 1.25, z])
  b.cone('thatch', [2.95, 2.5, 32], [x, 3.6, z])
  b.cone('thatch', [1.3, 1.3, 24], [x, 4.5, z])
  b.cyl('wood', [0.07, 0.1, 0.7, 8], [x, 5.3, z])
  b.sphere('dark', 0.16, [x, 5.75, z])
  const a = x < 0 ? 1.9 : -1.9
  b.frame([x + Math.sin(a) * 2.2, 0, z + Math.cos(a) * 2.2], a, () => {
    b.box('gateWood', [0.95, 1.75, 0.14], [0, 0.875, 0])
    for (const s of [-1, 1]) b.box('wood', [0.14, 1.9, 0.2], [s * 0.55, 0.95, 0.02])
    b.box('wood', [1.35, 0.16, 0.24], [0, 1.9, 0.02])
  })
}

function acacia(b, x, z, s, seed) {
  b.cyl('bark', [0.18 * s, 0.34 * s, 3 * s, 8], [x, 1.5 * s, z], [0, 0, 0.08])
  const branches = [[-1.3, 0.3], [1.2, -0.4], [0.2, 1.1], [-0.4, -1.2]]
  branches.forEach(([dx, dz], i) => {
    const end = new THREE.Vector3(x + dx * s - 0.24 * s, 4.3 * s, z + dz * s)
    const base = new THREE.Vector3(x - 0.2 * s, 2.7 * s, z)
    const dir = end.clone().sub(base)
    const g = new THREE.CylinderGeometry(0.07 * s, 0.13 * s, dir.length(), 6)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()))
    b.add('bark', g, base.clone().lerp(end, 0.5).toArray())
    // a flat acacia crown, made of photographed sprigs
    for (let k = 0; k < 22; k++) {
      const n = Math.sin(seed * 13.7 + i * 7.3 + k * 3.1)
      const m = Math.cos(seed * 5.3 + i * 2.9 + k * 4.7)
      const spread = Math.sqrt((k + 0.5) / 22) * 1.35 * s
      const turn = k * 2.4 + i
      b.add(
        'leaf',
        new THREE.PlaneGeometry((1.15 + 0.35 * n) * s, (1.15 + 0.35 * n) * s),
        [end.x + Math.cos(turn) * spread, end.y + 0.3 * s + m * 0.28 * s, end.z + Math.sin(turn) * spread],
        [-Math.PI / 2 + n * 0.55, m * 0.55, turn * 1.7],
      )
    }
  })
}

export function buildCourtyard() {
  const lights = []
  const flames = []
  const b = new Builder()

  // ground
  b.box('courtyard', [31, 0.2, 38], [0, -0.12, 19.6])
  b.box('royalFloor', [4.6, 0.04, 34], [0, -0.005, 18])
  for (const s of [-1, 1]) b.box('ivory', [0.24, 0.12, 34], [s * 2.42, 0.05, 18])

  // the front wall and its gateway
  b.add('gondar', archedWall(32, 10, 2, GATE_HALF, GATE_SPRING), [0, 0, 0])
  voussoirs(b, [0, GATE_SPRING, 1.1], GATE_HALF, { count: 17, size: 0.62, depth: 0.34 })
  voussoirs(b, [0, GATE_SPRING, 1.02], GATE_HALF + 0.66, { count: 27, size: 0.22, depth: 0.2 })
  voussoirs(b, [0, GATE_SPRING, -1.05], GATE_HALF, { count: 17, size: 0.5, depth: 0.14 })
  for (const s of [-1, 1]) {
    b.box('trim', [0.62, GATE_SPRING, 0.34], [s * (GATE_HALF + 0.31), GATE_SPRING / 2, 1.1])
    b.box('ivory', [0.9, 0.28, 0.5], [s * (GATE_HALF + 0.31), GATE_SPRING, 1.14])
  }
  b.box('trim', [32, 0.28, 0.24], [0, 6.75, 1.06])
  b.box('trim', [32, 0.36, 2.3], [0, 10.05, 0])
  for (let x = -12.6; x <= 12.7; x += 1.15) merlon(b, x, 10.2, 0.75)
  for (const x of [-10.2, -6.4, 6.4, 10.2]) {
    archWindow(b, x, 2.6, 1.02)
    archWindow(b, x, 7.3, 1.02, 0, 0.8, 1.1)
  }

  // wooden balcony over the gate
  b.box('wood', [5.6, 0.2, 1.3], [0, 6.95, 1.55])
  for (let x = -2.6; x <= 2.61; x += 0.4) b.cyl('wood', [0.05, 0.05, 0.9, 8], [x, 7.5, 2.1])
  b.box('wood', [5.6, 0.12, 0.16], [0, 7.98, 2.1])
  for (let x = -2.4; x <= 2.41; x += 1.2) b.cyl('wood', [0.11, 0.11, 0.55, 10], [x, 6.72, 1.6], [Math.PI / 2, 0, 0])
  archWindow(b, 0, 7.1, 1.02, 0, 1.5, 1.7)

  // royal keep above and behind
  b.box('gondar', [11.4, 6, 3], [0, 13, -1.6])
  b.box('trim', [11.8, 0.3, 3.4], [0, 16.05, -1.6])
  for (let x = -5.2; x <= 5.3; x += 1.15) merlon(b, x, 16.2, -0.2)
  for (const x of [-3.4, 0, 3.4]) archWindow(b, x, 11.4, -0.08, 0, 1.05, 1.8)

  tower(b, -15.4, -0.4, 3.1, 12.5, [[0.5, 3], [0.5, 8.4], [-0.3, 8.4]])
  tower(b, 15.4, -0.4, 3.1, 12.5, [[-0.5, 3], [-0.5, 8.4], [0.3, 8.4]])
  tower(b, -6.6, -1.6, 1.7, 18, [[0.25, 14]])
  tower(b, 6.6, -1.6, 1.7, 18, [[-0.25, 14]])
  // the tall square tower behind, as at Fasilides’ castle
  b.box('gondar', [4.6, 23, 4.6], [-9.8, 11.5, -7])
  b.box('trim', [5, 0.34, 5], [-9.8, 23.1, -7])
  for (const dx of [-1.8, -0.6, 0.6, 1.8]) merlon(b, -9.8 + dx, 23.25, -4.9, 0, 0.9)
  archWindow(b, -9.8, 18.6, -4.66, 0, 1.1, 1.7)
  dome(b, -9.8, 23.3, -7, 1.9)

  // enclosing walls
  for (const s of [-1, 1]) {
    b.box('gondar', [1.1, 4.2, 37], [s * 15, 2.1, 19.4])
    b.box('trim', [1.3, 0.2, 37], [s * 15, 4.28, 19.4])
    for (let z = 3; z < 37; z += 1.5) merlon(b, s * 15, 4.36, z, Math.PI / 2, 0.8)
    tower(b, s * 15, 37.6, 2.1, 6.4, [])
  }
  b.box('gondar', [30, 3.4, 1.1], [0, 1.7, 38])
  for (let x = -12; x <= 12.1; x += 1.5) merlon(b, x, 3.4, 38, 0, 0.8)

  STELAE.forEach(([x, z, h]) => buildStele(b, [x, 0, z], x < 0 ? 0.35 : -0.35, h * 0.2, h))
  HUTS.forEach(([x, z]) => hut(b, x, z))
  acacia(b, -13, 8.5, 1.15, 2)
  acacia(b, 12.8, 33, 1.25, 5)
  acacia(b, -12.5, 35, 0.9, 9)

  BRAZIERS.forEach(([x, z], i) => {
    b.box('gondar', [0.56, 1.0, 0.56], [x, 0.5, z])
    b.box('trim', [0.7, 0.12, 0.7], [x, 1.06, z])
    b.cyl('bronze', [0.34, 0.16, 0.3, 12], [x, 1.27, z])
    b.torus('bronze', [0.34, 0.03], [x, 1.43, z], [Math.PI / 2, 0, 0])
    flames.push({ pos: [x, 1.36, z], scale: 1.0 })
    lights.push({ pos: [x, 2.2, z], color: '#ff9d4a', intensity: i < 2 ? 22 : 16, distance: 13 })
  })
  for (const s of [-1, 1]) {
    b.box('iron', [0.5, 0.08, 0.08], [s * 3.15, 3.6, 1.24])
    b.cyl('iron', [0.2, 0.09, 0.3, 10], [s * 3.25, 3.62, 1.42])
    flames.push({ pos: [s * 3.25, 3.7, 1.42], scale: 0.85 })
    lights.push({ pos: [s * 3.25, 4.2, 2.3], color: '#ffa552', intensity: 26, distance: 14 })
  }

  return { meshes: b.build(), lights, flames }
}

/** One leaf of the gate, hinged at x = 0 and reaching toward the middle. */
export function gateLeafGeometry() {
  const r = GATE_HALF
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.lineTo(r - 0.02, 0)
  shape.lineTo(r - 0.02, GATE_SPRING + r)
  shape.absarc(r, GATE_SPRING, r, Math.PI / 2, Math.PI, false)
  shape.closePath()
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false, curveSegments: 20 })
  g.translate(0, 0, -0.09)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.4)
  return g
}
