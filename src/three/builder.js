import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Texture repeats per metre for each surface. */
const DENSITY = {
  gondar: 0.3, trim: 0.55, ivory: 0.55, tuff: 0.36, tuffDark: 0.4, rock: 0.42, granite: 0.3,
  floor: 0.27, courtyard: 0.3, royalFloor: 0.3, gateWood: 0.45, wood: 0.6, thatch: 0.4,
  iron: 0.8, gold: 0.9, bronze: 1.2, velvet: 1.3, bark: 0.8,
  // 0 keeps the shape's own UVs (leaf cards)
  leaf: 0,
}

/** World-space box projection, so masonry runs continuously from block to block. */
function projectUV(geometry, density) {
  const pos = geometry.attributes.position
  const uv = new Float32Array(pos.count * 2)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const n = new THREE.Vector3()
  const e = new THREE.Vector3()
  for (let i = 0; i + 2 < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i)
    b.fromBufferAttribute(pos, i + 1)
    c.fromBufferAttribute(pos, i + 2)
    n.subVectors(c, b).cross(e.subVectors(a, b))
    const ax = Math.abs(n.x)
    const ay = Math.abs(n.y)
    const az = Math.abs(n.z)
    for (let k = 0; k < 3; k++) {
      const p = k === 0 ? a : k === 1 ? b : c
      let u = p.x
      let v = p.y
      if (ax >= ay && ax >= az) u = p.z
      else if (ay >= ax && ay >= az) v = p.z
      uv[(i + k) * 2] = u * density
      uv[(i + k) * 2 + 1] = v * density
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _one = new THREE.Vector3(1, 1, 1)

/**
 * Collects static pieces and merges them per material, so hundreds of stones
 * cost a handful of draw calls (important on phones).
 */
export class Builder {
  constructor() {
    this.parts = new Map()
    this.parent = null
  }

  /** Everything added inside `draw` is placed relative to a turned, moved origin. */
  frame([x, y, z], rotY, draw) {
    this.parent = new THREE.Matrix4().makeRotationY(rotY).setPosition(x, y, z)
    draw()
    this.parent = null
    return this
  }

  add(material, geometry, position = [0, 0, 0], rotation = [0, 0, 0], scale) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone()
    geometry.dispose()
    _q.setFromEuler(_e.set(...rotation))
    _m.compose(new THREE.Vector3(...position), _q, scale ? new THREE.Vector3(...scale) : _one)
    g.applyMatrix4(_m)
    if (this.parent) g.applyMatrix4(this.parent)
    const density = DENSITY[material] ?? 0.5
    if (density) projectUV(g, density)
    for (const key of Object.keys(g.attributes)) {
      if (!['position', 'normal', 'uv'].includes(key)) g.deleteAttribute(key)
    }
    g.morphAttributes = {}
    g.clearGroups()
    if (!this.parts.has(material)) this.parts.set(material, [])
    this.parts.get(material).push(g)
    return this
  }

  box(material, size, position, rotation) {
    return this.add(material, new THREE.BoxGeometry(...size), position, rotation)
  }

  cyl(material, [top, bottom, height, seg = 16], position, rotation, scale) {
    return this.add(material, new THREE.CylinderGeometry(top, bottom, height, seg), position, rotation, scale)
  }

  sphere(material, radius, position, scale, seg = 16) {
    return this.add(material, new THREE.SphereGeometry(radius, seg, Math.max(8, seg >> 1)), position, undefined, scale)
  }

  cone(material, [radius, height, seg = 12], position, rotation) {
    return this.add(material, new THREE.ConeGeometry(radius, height, seg), position, rotation)
  }

  lathe(material, profile, position, seg = 24) {
    const points = profile.map(([r, y]) => new THREE.Vector2(r, y))
    return this.add(material, new THREE.LatheGeometry(points, seg), position)
  }

  torus(material, [radius, tube, arc = Math.PI * 2], position, rotation) {
    return this.add(material, new THREE.TorusGeometry(radius, tube, 8, 24, arc), position, rotation)
  }

  build() {
    const out = []
    for (const [material, list] of this.parts) {
      const geometry = mergeGeometries(list, false)
      list.forEach((g) => g.dispose())
      geometry.computeBoundingSphere()
      out.push({ material, geometry })
    }
    this.parts.clear()
    return out
  }
}

/** A wall slab with a round or pointed doorway cut out of it. Centre of the opening is x = 0. */
export function archedWall(width, height, depth, half, spring, pointed = false) {
  const shape = new THREE.Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(-half, 0)
  shape.lineTo(-half, spring)
  if (pointed) {
    shape.quadraticCurveTo(-half, spring + half * 0.75, 0, spring + half * 1.1)
    shape.quadraticCurveTo(half, spring + half * 0.75, half, spring)
  } else {
    shape.absarc(0, spring, half, Math.PI, 0, true)
  }
  shape.lineTo(half, 0)
  shape.lineTo(width / 2, 0)
  shape.lineTo(width / 2, height)
  shape.lineTo(-width / 2, height)
  shape.closePath()
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 })
  g.translate(0, 0, -depth / 2)
  return g
}

/** Alternating red and ivory voussoirs around a round arch, as on Gondar’s castles. */
export function voussoirs(b, [cx, cy, cz], radius, { count = 13, size = 0.4, depth = 0.3, rotY = 0 } = {}) {
  const cos = Math.cos(rotY)
  const sin = Math.sin(rotY)
  const length = ((Math.PI * (radius + size / 2)) / count) * 0.96
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * Math.PI
    const r = radius + size / 2
    const lx = Math.cos(a) * r
    const g = new THREE.BoxGeometry(size, length, depth)
    g.rotateZ(a)
    g.rotateY(rotY)
    b.add(i % 2 ? 'ivory' : 'trim', g, [cx + lx * cos, cy + Math.sin(a) * r, cz - lx * sin])
  }
}
