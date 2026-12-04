import { useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'

/**
 * Configures repeating wrap mode, anisotropy, and color space on a loaded PBR texture map.
 */
export function configureTexture(tex, { srgb = false, repeat = [1, 1], anisotropy = 8 } = {}) {
  if (!tex) return null
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat[0], repeat[1])
  tex.anisotropy = anisotropy
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Loads a standard PBR texture triplet (albedo, normal, roughness) from `/textures/<name>_*.webp`
 * and clones/configures repeat tiling without mutating shared texture cache instances.
 */
export function usePbrTextureSet(name, repeat = [1, 1], options = {}) {
  const { hasEmissive = false } = options
  const [rx, ry] = repeat
  const paths = useMemo(() => {
    const mapPaths = {
      map: `/textures/${name}_albedo.webp`,
      normalMap: `/textures/${name}_normal.webp`,
      roughnessMap: `/textures/${name}_roughness.webp`,
    }
    if (hasEmissive) {
      mapPaths.emissiveMap = `/textures/${name}_emissive.webp`
    }
    return mapPaths
  }, [name, hasEmissive])

  const loaded = useTexture(paths)

  return useMemo(() => {
    const cloneCfg = (src, srgb) => {
      if (!src) return null
      const t = src.clone()
      return configureTexture(t, { srgb, repeat: [rx, ry] })
    }
    return {
      map: cloneCfg(loaded.map, true),
      normalMap: cloneCfg(loaded.normalMap, false),
      roughnessMap: cloneCfg(loaded.roughnessMap, false),
      emissiveMap: hasEmissive ? cloneCfg(loaded.emissiveMap, true) : undefined,
    }
  }, [loaded, rx, ry, hasEmissive])
}

const _p0 = new THREE.Vector3()
const _p1 = new THREE.Vector3()
const _p2 = new THREE.Vector3()
const _e1 = new THREE.Vector3()
const _e2 = new THREE.Vector3()
const _n = new THREE.Vector3()
const _t = new THREE.Vector3()
const _b = new THREE.Vector3()

/**
 * Computes distortion-free world-scale UVs on a glTF mesh whose node has non-uniform scale
 * (e.g. unit cubes/cones stretched into walls, towers, roofs, and spires).
 * Converts indexed meshes to non-indexed so perpendicular faces never share UV seams.
 */
export function applyWorldScaleUVs(mesh, uvDensity = 0.34, worldScale = 1.0) {
  if (!mesh || !mesh.geometry) return
  const geom = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
  const posAttr = geom.attributes.position
  if (!posAttr) return

  const count = posAttr.count
  const uvArray = new Float32Array(count * 2)
  const sx = Math.abs(mesh.scale?.x || 1) * worldScale
  const sy = Math.abs(mesh.scale?.y || 1) * worldScale
  const sz = Math.abs(mesh.scale?.z || 1) * worldScale
  const q = mesh.quaternion

  const readWorldScaled = (idx, out) => {
    out.set(
      posAttr.getX(idx) * sx,
      posAttr.getY(idx) * sy,
      posAttr.getZ(idx) * sz,
    )
    if (q) out.applyQuaternion(q)
  }

  for (let i = 0; i + 2 < count; i += 3) {
    readWorldScaled(i, _p0)
    readWorldScaled(i + 1, _p1)
    readWorldScaled(i + 2, _p2)

    _e1.subVectors(_p1, _p0)
    _e2.subVectors(_p2, _p0)
    _n.crossVectors(_e1, _e2)
    const len = _n.length()
    if (len < 1e-8) continue
    _n.divideScalar(len)

    const verts = [_p0, _p1, _p2]
    if (Math.abs(_n.y) > 0.85) {
      for (let k = 0; k < 3; k++) {
        uvArray[(i + k) * 2] = verts[k].x * uvDensity
        uvArray[(i + k) * 2 + 1] = verts[k].z * uvDensity
      }
    } else {
      _t.set(-_n.z, 0, _n.x)
      if (_t.lengthSq() < 1e-6) _t.set(1, 0, 0)
      else _t.normalize()
      _b.crossVectors(_n, _t).normalize()

      for (let k = 0; k < 3; k++) {
        uvArray[(i + k) * 2] = verts[k].dot(_t) * uvDensity
        uvArray[(i + k) * 2 + 1] = verts[k].dot(_b) * uvDensity
      }
    }
  }

  const uvAttr = new THREE.BufferAttribute(uvArray, 2)
  geom.setAttribute('uv', uvAttr)
  geom.setAttribute('uv2', uvAttr)
  mesh.geometry = geom
}
