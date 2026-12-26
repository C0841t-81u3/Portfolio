import { useTexture } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { LOW_QUALITY } from '../game/runtime.js'
import { carpetTexture } from './art.js'

/* Photo-scanned CC0 surfaces. Each set: colour, normal, and packed AO/roughness. */
const SETS = [
  'gondar_wall', 'trim_stone', 'tuff_wall', 'carved_rock', 'monastery_floor', 'courtyard',
  'throne_floor', 'gate_wood', 'throne_wood', 'thatch', 'aged_metal',
  'gold', 'velvet', 'linen', 'leather', 'curls', 'bark', 'weave',
]
const KINDS = ['diff', 'nor', 'arm']
const DIR = LOW_QUALITY ? '/textures/ph/sm' : '/textures/ph'
const pathsFor = (names) => names.flatMap((s) => KINDS.map((k) => `${DIR}/${s}_${k}.webp`))
const PATHS = pathsFor(SETS)
const LEAVES = `${DIR}/leaves.webp`

export function preloadTextures() {
  useTexture.preload([...PATHS, LEAVES])
}

/** Groups loaded files into { name: { map, normalMap, arm } }, ready to tile. */
function prepare(textures, names) {
  const sets = {}
  names.forEach((name, i) => {
    const [map, normalMap, arm] = [0, 1, 2].map((k) => textures[i * 3 + k])
    for (const t of [map, normalMap, arm]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.anisotropy = LOW_QUALITY ? 4 : 8
      t.colorSpace = t === map ? THREE.SRGBColorSpace : THREE.NoColorSpace
      t.needsUpdate = true
    }
    sets[name] = { map, normalMap, arm }
  })
  return sets
}

/** A copy of a texture with its own repeat; the image itself is shared. */
export function tiled(texture, x, y = x) {
  const copy = texture.clone()
  copy.repeat.set(x, y)
  copy.needsUpdate = true
  return copy
}

/** Pass a constant array of set names. */
export function usePhotoSets(names) {
  const textures = useTexture(pathsFor(names))
  return useMemo(() => prepare(textures, names), [textures, names])
}

export function useMaterials(carpetLength) {
  const textures = useTexture(PATHS)
  const leaves = useTexture(LEAVES)

  const materials = useMemo(() => {
    const sets = prepare(textures, SETS)
    const leafMap = leaves.clone()
    leafMap.colorSpace = THREE.SRGBColorSpace
    leafMap.anisotropy = 4
    leafMap.needsUpdate = true

    const stone = (name, color, { normal = 1, rough = 1, ...rest } = {}) => {
      const { map, normalMap, arm } = sets[name]
      return new THREE.MeshStandardMaterial({
        map,
        normalMap,
        aoMap: arm,
        roughnessMap: arm,
        color,
        roughness: rough,
        metalness: 0,
        normalScale: new THREE.Vector2(normal, normal),
        ...rest,
      })
    }
    const flat = (color, params) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...params })

    // Polished gold: the scan is very glossy, so its roughness is scaled up.
    const gilt = (color, extra) =>
      new THREE.MeshStandardMaterial({
        map: sets.gold.map,
        normalMap: sets.gold.normalMap,
        roughnessMap: sets.gold.arm,
        metalnessMap: sets.gold.arm,
        metalness: 1,
        roughness: 3.4,
        color,
        emissive: '#4a2c05',
        emissiveMap: sets.gold.map,
        emissiveIntensity: 0.6,
        ...extra,
      })

    const all = {
      gondar: stone('gondar_wall', '#e6d2bb', { normal: 1.3 }),
      trim: stone('trim_stone', '#e2a183'),
      ivory: stone('trim_stone', '#fff0d4'),
      tuff: stone('tuff_wall', '#e6a68c', { normal: 1.2 }),
      tuffDark: stone('tuff_wall', '#8d5a4c'),
      rock: stone('carved_rock', '#d98e72'),
      granite: stone('carved_rock', '#a9a29c', { rough: 0.85 }),
      floor: stone('monastery_floor', '#e4cfbc', { rough: 0.82 }),
      courtyard: stone('courtyard', '#d7c3a8', { normal: 1.2 }),
      royalFloor: stone('throne_floor', '#e8b39c', { rough: 0.7 }),
      gateWood: stone('gate_wood', '#c99a6c', { rough: 0.85 }),
      wood: stone('throne_wood', '#d7a580', { rough: 0.85 }),
      thatch: stone('thatch', '#cdb284', { normal: 1.4 }),
      gold: gilt('#f2d69a'),
      // cast bronze for the fire bowls
      bronze: gilt('#8a5a30', { roughness: 6, emissiveIntensity: 0.25 }),
      iron: stone('aged_metal', '#6d625a', { rough: 0.75, metalness: 0.7 }),
      velvet: stone('velvet', '#b79a9a', { normal: 1.4 }),
      carpet: flat('#ffffff', {
        map: carpetTexture(carpetLength, sets.weave.map.image),
        normalMap: tiled(sets.weave.normalMap, 4, carpetLength * 1.6),
        roughness: 1,
      }),
      // shadowed openings still show the stone's surface
      dark: stone('carved_rock', '#3b2618', { rough: 1 }),
      // lamplit panes with a mottled, hand-made look
      glow: new THREE.MeshBasicMaterial({ map: tiled(sets.curls.map, 1.6), color: '#ffdc98', toneMapped: false }),
      moonGlow: new THREE.MeshBasicMaterial({ map: tiled(sets.curls.map, 2), color: '#fff0c8', toneMapped: false }),
      leaf: flat('#dbe6b0', {
        map: leafMap,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        emissive: '#ffffff',
        emissiveMap: leafMap,
        emissiveIntensity: 0.1,
      }),
      bark: stone('bark', '#d2b49a', { normal: 1.6 }),
    }

    // Surface relief for the flat, hand-painted pieces (kept out of the material list).
    Object.defineProperty(all, 'relief', {
      value: {
        canvas: tiled(sets.linen.normalMap, 3, 2.4),
        banner: tiled(sets.linen.normalMap, 2.5, 7),
        wood: tiled(sets.throne_wood.normalMap, 3, 1),
        metal: tiled(sets.gold.normalMap, 2, 1),
        leather: tiled(sets.leather.normalMap, 3, 2),
      },
    })
    return all
  }, [textures, leaves, carpetLength])

  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials])
  return materials
}
