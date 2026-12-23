import { useGLTF, useKeyboardControls, useScroll, useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import RealisticFire from '../components/3d/RealisticFire.jsx'
import useAudio from '../hooks/useAudio.js'
import { useExperience } from '../state/experienceContext.js'
import { cursorPointer, stopEvent } from '../utils/interaction.js'
import { applyWorldScaleUVs, usePbrTextureSet } from '../utils/textures.js'

// Castle model has Gatehouse front face at local z = 18.2.
// With CASTLE_SCALE = 0.75 and CASTLE_POS = [0, 0, -14.75],
// Gatehouse front sits at world z = -1.10.
const CASTLE_SCALE = 0.75
const CASTLE_POS = [0, 0, -14.75]
const GATE_Z = -0.94

const NORMAL_SCALE_COBBLE = new THREE.Vector2(1.15, 1.15)
const NORMAL_SCALE_PATH = new THREE.Vector2(1.0, 1.0)
const NORMAL_SCALE_CURB = new THREE.Vector2(0.9, 0.9)
const NORMAL_SCALE_OAK = new THREE.Vector2(1.2, 1.2)

const GATE_WAIT_POS = new THREE.Vector3(0, 1.88, 1.55)
const INSIDE_ARRIVAL_POS = new THREE.Vector3(0, 1.98, -0.4)
const GATE_LOOK_POS = new THREE.Vector3(0, 1.62, -3.2)
const INSIDE_LOOK_POS = new THREE.Vector3(0, 1.6, -5.8)

const OUTDOOR_WIND = [0.065, 0.02]
const BRAZIER_LIGHT_OFFSET = [0, 0.36, 0]
const TORCH_LIGHT_OFFSET = [0, 0.22, 0.38]

function seededRandom(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Crisp pinpoint night sky starfield and textured lunar disc (no square sprite confetti). */
function MoonlitSky() {
  const moonTex = useTexture('/textures/moon_albedo.webp')
  const moonMap = useMemo(() => {
    const t = moonTex.clone()
    t.colorSpace = THREE.SRGBColorSpace
    t.needsUpdate = true
    return t
  }, [moonTex])

  const haloTex = useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const img = ctx.createImageData(size, size)
    const half = size / 2
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - half) / half
        const dy = (y - half) / half
        const dist = Math.sqrt(dx * dx + dy * dy)
        const falloff = Math.max(0, 1 - dist / 0.92)
        const alpha = Math.pow(falloff, 3.5) * 0.32
        const idx = (y * size + x) * 4
        img.data[idx] = 205
        img.data[idx + 1] = 220
        img.data[idx + 2] = 248
        img.data[idx + 3] = Math.round(alpha * 255)
      }
    }
    ctx.putImageData(img, 0, 0)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  const starGeo = useMemo(() => {
    const rand = seededRandom(202612)
    const count = 420
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(0.12 + rand() * 0.86) // upper hemisphere
      const r = 72 + rand() * 18
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)

      const tint = rand()
      const c = tint > 0.75 ? [0.82, 0.88, 1.0] : tint > 0.45 ? [0.98, 0.94, 0.86] : [0.9, 0.92, 0.96]
      const lum = 0.55 + rand() * 0.45
      colors[i * 3] = c[0] * lum
      colors[i * 3 + 1] = c[1] * lum
      colors[i * 3 + 2] = c[2] * lum
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [])

  return (
    <group>
      <points geometry={starGeo} frustumCulled={false}>
        <pointsMaterial
          size={0.22}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          fog={false}
        />
      </points>

      {/* Textured Moon in upper-left background */}
      <group position={[-19, 25, -52]}>
        <mesh>
          <sphereGeometry args={[2.5, 32, 32]} />
          <meshStandardMaterial
            map={moonMap}
            emissiveMap={moonMap}
            emissive="#dce6f7"
            emissiveIntensity={0.85}
            roughness={0.9}
            metalness={0.0}
            fog={false}
          />
        </mesh>
        {/* Soft atmospheric lunar halo */}
        <sprite position={[0, 0, -0.5]} scale={[14, 14, 1]}>
          <spriteMaterial
            map={haloTex}
            transparent
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>
    </group>
  )
}

/** Textured cobblestone courtyard, dressed-stone causeway, and flanking iron fire braziers. */
function CourtyardGround({ transitionRef, active }) {
  const cobbleMaps = usePbrTextureSet('cobblestone', [26, 26])
  const pathMaps = usePbrTextureSet('dark_stone', [1.4, 9.5])
  const curbMaps = usePbrTextureSet('stone_wall', [1.0, 9.5])
  const ironMaps = usePbrTextureSet('wrought_iron', [1, 1])

  const groundMatRef = useRef()

  useFrame(() => {
    const k = transitionRef.current
    if (groundMatRef.current) {
      groundMatRef.current.roughness = 0.86 + k * 0.1
    }
  })

  const brazierZPositions = [1.8, 7.2, 13.2]

  return (
    <group>
      {/* Main cobblestone courtyard */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          ref={groundMatRef}
          {...cobbleMaps}
          normalScale={NORMAL_SCALE_COBBLE}
          color="#a8b0bf"
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>

      {/* Dressed stone causeway leading through the castle gate */}
      <mesh position={[0, 0.015, 10.6]} receiveShadow castShadow>
        <boxGeometry args={[3.4, 0.06, 30.8]} />
        <meshStandardMaterial
          {...pathMaps}
          normalScale={NORMAL_SCALE_PATH}
          color="#b7beca"
          roughness={0.82}
          metalness={0.06}
        />
      </mesh>

      {/* Raised stone curbs along the approach */}
      {[-1.84, 1.84].map((x, idx) => (
        <mesh key={idx} position={[x, 0.065, 12.2]} receiveShadow castShadow>
          <boxGeometry args={[0.28, 0.14, 27.6]} />
          <meshStandardMaterial
            {...curbMaps}
            normalScale={NORMAL_SCALE_CURB}
            color="#c3c8d2"
            roughness={0.88}
            metalness={0.04}
          />
        </mesh>
      ))}

      {/* Stone plinths & wrought-iron fire braziers lining the approach */}
      {brazierZPositions.map((zPos, rowIdx) =>
        [-2.25, 2.25].map((xPos, colIdx) => {
          const i = rowIdx * 2 + colIdx
          return (
            <group key={`${zPos}-${xPos}`} position={[xPos, 0, zPos]}>
              {/* Stone plinth */}
              <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.52, 0.96, 0.52]} />
                <meshStandardMaterial {...curbMaps} color="#9aa1af" roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.99, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.62, 0.1, 0.62]} />
                <meshStandardMaterial {...pathMaps} color="#8a92a1" roughness={0.78} />
              </mesh>
              {/* Forged iron brazier bowl & rim */}
              <mesh position={[0, 1.15, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.14, 0.22, 12]} />
                <meshStandardMaterial {...ironMaps} color="#585d66" metalness={0.84} roughness={0.52} />
              </mesh>
              <mesh position={[0, 1.255, 0]} rotation-x={Math.PI / 2} castShadow>
                <torusGeometry args={[0.24, 0.02, 8, 18]} />
                <meshStandardMaterial {...ironMaps} color="#474c54" metalness={0.86} roughness={0.48} />
              </mesh>
              <RealisticFire
                position={[0, 1.21, 0]}
                scale={1.12}
                seed={1.7 + i * 2.43}
                active={active}
                lightIntensity={rowIdx === 0 ? 3.8 : rowIdx === 2 ? 2.8 : 0}
                lightDistance={rowIdx === 0 ? 11.5 : 10.0}
                lightOffset={BRAZIER_LIGHT_OFFSET}
                wind={OUTDOOR_WIND}
              />
            </group>
          )
        }),
      )}
    </group>
  )
}

/** Carved stone Gothic archway, double oak-and-iron doors, and recessed sanctuary portal. */
function CastleGate({ isOpen, onOpen, transitionRef, active }) {
  const leftHinge = useRef()
  const rightHinge = useRef()
  const portalGlow = useRef()
  const [hovered, setHovered] = useState(false)

  const oakMaps = usePbrTextureSet('oak_wood', [1.0, 1.4])
  const ironMaps = usePbrTextureSet('wrought_iron', [1.5, 1.5])
  const archStoneMaps = usePbrTextureSet('dark_stone', [1.2, 1.8])
  const trimStoneMaps = usePbrTextureSet('stone_wall', [1.2, 1.2])

  useEffect(() => {
    cursorPointer(hovered)
    return () => cursorPointer(false)
  }, [hovered])

  useEffect(() => {
    if (isOpen) {
      if (leftHinge.current) {
        gsap.to(leftHinge.current.rotation, {
          y: -Math.PI * 0.58,
          duration: 1.9,
          ease: 'power2.inOut',
        })
      }
      if (rightHinge.current) {
        gsap.to(rightHinge.current.rotation, {
          y: Math.PI * 0.58,
          duration: 1.9,
          ease: 'power2.inOut',
        })
      }
    } else {
      if (leftHinge.current) {
        gsap.killTweensOf(leftHinge.current.rotation)
        leftHinge.current.rotation.y = 0
      }
      if (rightHinge.current) {
        gsap.killTweensOf(rightHinge.current.rotation)
        rightHinge.current.rotation.y = 0
      }
    }
  }, [isOpen])

  const triggerOpen = useCallback(() => {
    if (!isOpen) onOpen?.()
  }, [isOpen, onOpen])

  useFrame((state) => {
    const k = transitionRef.current
    const pulse = 0.5 + 0.5 * Math.sin(state.clock.getElapsedTime() * 1.8)
    if (portalGlow.current) {
      // Softly illuminate the recessed tunnel when outside/opening, then bloom into a warm threshold veil at cross-over (k ~ 0.56)
      const thresholdVeil = THREE.MathUtils.smoothstep(k, 0.28, 0.55)
      portalGlow.current.material.opacity =
        0.24 + pulse * 0.08 + (hovered ? 0.14 : 0) + thresholdVeil * 0.62
    }
  })

  const renderDoorLeaf = (side) => {
    const isLeft = side === 'left'
    const centerX = isLeft ? 0.45 : -0.45
    const handleX = isLeft ? 0.72 : -0.72
    return (
      <group>
        {/* Main oak timber door */}
        <mesh
          position={[centerX, 0, 0]}
          castShadow
          receiveShadow
          onPointerOver={(e) => (stopEvent(e), setHovered(true))}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => (stopEvent(e), triggerOpen())}
        >
          <boxGeometry args={[0.9, 3.0, 0.12]} />
          <meshStandardMaterial
            {...oakMaps}
            normalScale={NORMAL_SCALE_OAK}
            color={hovered ? '#b59272' : '#967658'}
            roughness={0.86}
            metalness={0.05}
          />
        </mesh>

        {/* Forged wrought-iron hinge straps */}
        {[-0.95, 0.0, 0.95].map((yPos, idx) => (
          <mesh key={idx} position={[centerX, yPos, 0.068]} castShadow>
            <boxGeometry args={[0.82, 0.09, 0.025]} />
            <meshStandardMaterial
              {...ironMaps}
              color="#7a808a"
              roughness={0.48}
              metalness={0.85}
            />
          </mesh>
        ))}

        {/* Iron outer frame strip */}
        <mesh position={[isLeft ? 0.87 : -0.87, 0, 0.065]}>
          <boxGeometry args={[0.05, 2.98, 0.03]} />
          <meshStandardMaterial {...ironMaps} color="#686e78" roughness={0.5} metalness={0.86} />
        </mesh>

        {/* Forged iron ring pull */}
        <mesh position={[handleX, -0.15, 0.095]} castShadow>
          <torusGeometry args={[0.085, 0.018, 10, 24]} />
          <meshStandardMaterial
            {...ironMaps}
            color="#b59458"
            roughness={0.38}
            metalness={0.88}
            emissive={hovered ? '#b47824' : '#000000'}
            emissiveIntensity={hovered ? 0.35 : 0}
          />
        </mesh>
      </group>
    )
  }

  return (
    <group position={[0, 1.5, GATE_Z]}>
      {/* Carved Gothic stone archway jambs & pointed arch surround */}
      {[-1.08, 1.08].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0, 0.06]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.36, 3.3, 0.48]} />
            <meshStandardMaterial {...archStoneMaps} color="#9aa1ae" roughness={0.86} />
          </mesh>
          {/* Column base & capital */}
          <mesh position={[0, -1.42, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.32, 0.56]} />
            <meshStandardMaterial {...trimStoneMaps} color="#aeb5c2" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.56, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.24, 0.56]} />
            <meshStandardMaterial {...trimStoneMaps} color="#aeb5c2" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Arch lintel and stepped stone crown */}
      <mesh position={[0, 1.72, 0.08]} castShadow receiveShadow>
        <boxGeometry args={[2.68, 0.36, 0.52]} />
        <meshStandardMaterial {...archStoneMaps} color="#9299a6" roughness={0.86} />
      </mesh>
      <mesh position={[0, 2.02, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.32, 0.44]} />
        <meshStandardMaterial {...trimStoneMaps} color="#adb4c2" roughness={0.85} />
      </mesh>
      {/* Carved keystone */}
      <mesh position={[0, 1.78, 0.32]} castShadow>
        <boxGeometry args={[0.32, 0.46, 0.14]} />
        <meshStandardMaterial {...trimStoneMaps} color="#c3cad6" roughness={0.8} />
      </mesh>

      {/* Warm sanctuary threshold veil recessed inside the open stone gateway tunnel */}
      <mesh ref={portalGlow} position={[0, 0.02, -0.95]}>
        <planeGeometry args={[2.1, 3.2]} />
        <meshBasicMaterial
          color="#f6c57a"
          transparent
          opacity={0.28}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight
        position={[0, 0.45, -0.85]}
        color="#ffbe6b"
        intensity={hovered || isOpen ? 2.8 : 1.1}
        distance={6.5}
        decay={2}
      />

      {/* Left Door pivoted on outer left hinge */}
      <group ref={leftHinge} position={[-0.91, 0, 0.08]}>
        {renderDoorLeaf('left')}
      </group>

      {/* Right Door pivoted on outer right hinge */}
      <group ref={rightHinge} position={[0.91, 0, 0.08]}>
        {renderDoorLeaf('right')}
      </group>

      {/* Stone-bracket wrought-iron wall torches flanking the archway */}
      {[-1.72, 1.72].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0.95, 0.04]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.036, 0.58, 10]} />
            <meshStandardMaterial {...ironMaps} color="#585d66" metalness={0.85} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.045, 0]} castShadow>
            <cylinderGeometry args={[0.105, 0.052, 0.12, 10]} />
            <meshStandardMaterial {...ironMaps} color="#484d56" metalness={0.86} roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.105, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.105, 0.014, 8, 14]} />
            <meshStandardMaterial {...ironMaps} color="#3d4149" metalness={0.88} roughness={0.44} />
          </mesh>
          <RealisticFire
            position={[0, 0.09, 0]}
            scale={0.62}
            seed={17.3 + idx * 4.1}
            active={active}
            lightIntensity={3.6}
            lightDistance={11}
            lightOffset={TORCH_LIGHT_OFFSET}
            wind={OUTDOOR_WIND}
          />
        </group>
      ))}
    </group>
  )
}

/** Loads the cathedral GLB and replaces flat untextured shaders with world-scale PBR stone, slate, brass, and leaded glass. */
function CastleModel() {
  const { scene } = useGLTF('/model.glb')
  const wallStoneMaps = usePbrTextureSet('stone_wall', [1, 1])
  const darkStoneMaps = usePbrTextureSet('dark_stone', [1, 1])
  const roofMaps = usePbrTextureSet('slate_roof', [1, 1])
  const brassMaps = usePbrTextureSet('aged_brass', [1, 1])
  const glassMaps = usePbrTextureSet('stained_glass', [1, 1], { hasEmissive: true })

  const castle = useMemo(() => scene?.clone(true), [scene])

  useEffect(() => {
    if (!castle) return

    const glassTints = {
      GlassBlue: { color: '#5c8ce8', emissive: '#4d7ee6', intensity: 1.05 },
      GlassAmber: { color: '#e6a84c', emissive: '#e69d38', intensity: 1.2 },
      GlassRuby: { color: '#d44c63', emissive: '#cc3b54', intensity: 1.0 },
    }

    const matWallStone = new THREE.MeshStandardMaterial({
      ...wallStoneMaps,
      normalScale: new THREE.Vector2(1.15, 1.15),
      color: '#cfd5df',
      roughness: 1.0,
      metalness: 0.04,
    })

    const matLightStone = new THREE.MeshStandardMaterial({
      ...wallStoneMaps,
      normalScale: new THREE.Vector2(1.1, 1.1),
      color: '#dde2ea',
      roughness: 1.0,
      metalness: 0.04,
    })

    const matDarkStone = new THREE.MeshStandardMaterial({
      ...darkStoneMaps,
      normalScale: new THREE.Vector2(1.2, 1.2),
      color: '#a8b0be',
      roughness: 1.0,
      metalness: 0.06,
    })

    const matRoof = new THREE.MeshStandardMaterial({
      ...roofMaps,
      normalScale: new THREE.Vector2(1.3, 1.3),
      color: '#9aa7bf',
      roughness: 1.0,
      metalness: 0.08,
    })

    const matGold = new THREE.MeshStandardMaterial({
      ...brassMaps,
      normalScale: new THREE.Vector2(0.8, 0.8),
      color: '#e5bc6a',
      emissive: '#785016',
      emissiveIntensity: 0.14,
      roughness: 0.85,
      metalness: 0.88,
    })

    const glassMats = Object.fromEntries(
      Object.entries(glassTints).map(([key, cfg]) => [
        key,
        new THREE.MeshStandardMaterial({
          map: glassMaps.map,
          normalMap: glassMaps.normalMap,
          roughnessMap: glassMaps.roughnessMap,
          emissiveMap: glassMaps.emissiveMap,
          normalScale: new THREE.Vector2(0.9, 0.9),
          color: cfg.color,
          emissive: cfg.emissive,
          emissiveIntensity: cfg.intensity,
          roughness: 0.4,
          metalness: 0.12,
        }),
      ]),
    )

    const createdGeos = []
    const piercedNodes = []

    castle.traverse((o) => {
      if (!o || !o.isMesh) return

      // Hide flat ground slab, solid GateArch block, and unpierced front Gatehouse/Wall_0
      if (
        o.name === 'Ground' ||
        o.name === 'GateArch' ||
        o.name === 'Gatehouse' ||
        o.name === 'Wall_0'
      ) {
        o.visible = false
        return
      }

      o.castShadow = true
      o.receiveShadow = true

      const firstMat = Array.isArray(o.material) ? o.material[0] : o.material
      const matName = firstMat?.name || ''

      let density = 0.30
      let nextMat = matLightStone

      if (glassMats[matName]) {
        density = 0.72
        nextMat = glassMats[matName]
      } else if (matName === 'Gold') {
        density = 0.75
        nextMat = matGold
      } else if (matName === 'Roof') {
        density = 0.42
        nextMat = matRoof
      } else if (matName === 'DarkStone') {
        density = 0.34
        nextMat = matDarkStone
      } else if (matName === 'WallStone') {
        density = 0.30
        nextMat = matWallStone
      }

      applyWorldScaleUVs(o, density, CASTLE_SCALE)
      o.material = nextMat
    })

    // Rebuild Wall_0 and Gatehouse with a real open stone gateway passage (|x| < 1.20, y < 4.05 local)
    const doorwayBlocks = [
      // Wall_0 left & right flanking curtain segments (outside Gatehouse x = [-3, 3])
      { pos: [-7.5, 2.0, 16.0], size: [9.0, 4.0, 1.0], mat: matWallStone, density: 0.30 },
      { pos: [7.5, 2.0, 16.0], size: [9.0, 4.0, 1.0], mat: matWallStone, density: 0.30 },
      // Gatehouse left & right masonry piers flanking the doorway
      { pos: [-2.1, 3.5, 16.85], size: [1.8, 7.0, 2.7], mat: matWallStone, density: 0.30 },
      { pos: [2.1, 3.5, 16.85], size: [1.8, 7.0, 2.7], mat: matWallStone, density: 0.30 },
      // Gatehouse upper bridge above the doorway opening (y = 4.05..7.0)
      { pos: [0, 5.525, 16.85], size: [2.4, 2.95, 2.7], mat: matWallStone, density: 0.30 },
      // Dark dressed stone gateway passage vault ceiling
      { pos: [0, 4.02, 16.85], size: [2.4, 0.14, 2.7], mat: matDarkStone, density: 0.34 },
    ]

    for (const blk of doorwayBlocks) {
      const geo = new THREE.BoxGeometry(blk.size[0], blk.size[1], blk.size[2])
      const mesh = new THREE.Mesh(geo, blk.mat)
      mesh.position.set(blk.pos[0], blk.pos[1], blk.pos[2])
      mesh.castShadow = true
      mesh.receiveShadow = true
      applyWorldScaleUVs(mesh, blk.density, CASTLE_SCALE)
      castle.add(mesh)
      createdGeos.push(geo)
      piercedNodes.push(mesh)
    }

    return () => {
      for (const m of piercedNodes) castle.remove(m)
      for (const g of createdGeos) g.dispose()
      matWallStone.dispose()
      matLightStone.dispose()
      matDarkStone.dispose()
      matRoof.dispose()
      matGold.dispose()
      Object.values(glassMats).forEach((m) => m.dispose())
    }
  }, [castle, wallStoneMaps, darkStoneMaps, roofMaps, brassMaps, glassMaps])

  return castle ? <primitive object={castle} /> : null
}

function PlaceholderCastle() {
  return (
    <group position={[0, 0, 10]}>
      <mesh castShadow receiveShadow position={[0, 3, 0]}>
        <boxGeometry args={[6, 6, 6]} />
        <meshStandardMaterial color="#343a47" roughness={0.9} metalness={0.05} />
      </mesh>
    </group>
  )
}

export default function OutsideScene({ transitionRef }) {
  const {
    phase,
    setPhase,
    muted,
    exitRequestId,
  } = useExperience()

  const { camera } = useThree()
  const [, getKeys] = useKeyboardControls()
  const scroll = useScroll()
  const audio = useAudio({ muted })

  const exteriorGroupRef = useRef()
  const scrollElRef = useRef(null)
  const openedOnce = useRef(false)
  const manualOffset = useRef(new THREE.Vector3(0, 0, 0))
  const transitionElapsed = useRef(0)
  const transitionStartPosRef = useRef(new THREE.Vector3(0.6, 4.1, 25.5))
  const transitionStartLookRef = useRef(new THREE.Vector3(0, 6.4, GATE_Z - 7))
  const outsideLookRef = useRef(new THREE.Vector3(0, 6.4, GATE_Z - 7))
  const tempLookRef = useRef(new THREE.Vector3())

  useEffect(() => {
    scrollElRef.current = scroll?.el ?? null
  }, [scroll])

  useEffect(() => {
    audio.setMuted(muted)
  }, [audio, muted])

  const beginEntry = useCallback(() => {
    if (openedOnce.current) return
    openedOnce.current = true
    setPhase('transition')
  }, [setPhase])

  // Capture exact camera pose & start gate creak when entering transition
  useEffect(() => {
    if (phase === 'transition') {
      openedOnce.current = true
      transitionElapsed.current = 0
      transitionStartPosRef.current.copy(camera.position)
      transitionStartLookRef.current.copy(outsideLookRef.current)
      audio.playGate()
    } else if (phase === 'inside' && scrollElRef.current) {
      scrollElRef.current.scrollTop = 0
    }
  }, [phase, audio, camera])

  useEffect(() => {
    if (exitRequestId > 0) {
      openedOnce.current = false
      transitionElapsed.current = 0
      transitionRef.current = 0
      manualOffset.current.set(0, 0, 0)
      if (scrollElRef.current) {
        scrollElRef.current.scrollTop = 0
      }
      camera.position.set(0.6, 4.1, 25.5)
      outsideLookRef.current.set(0, 6.4, GATE_Z - 7)
      camera.lookAt(outsideLookRef.current)
      audio.startOutside()
    }
  }, [exitRequestId, transitionRef, camera, audio])

  useFrame((state, dt) => {
    const safeDt = Math.min(dt, 0.05)

    if (exteriorGroupRef.current) {
      exteriorGroupRef.current.visible =
        phase === 'outside' || (phase === 'transition' && transitionRef.current < 0.56)
    }

    if (phase === 'outside') {
      const s = THREE.MathUtils.clamp(scroll?.offset ?? 0, 0, 1)
      const reveal = THREE.MathUtils.smootherstep(s, 0.0, 1.0)

      const { forward, backward, left, right, turnLeft, turnRight, sprint } = getKeys()
      const moveSpeed = sprint ? 7.5 : 4.2
      const strafeL = left || turnLeft
      const strafeR = right || turnRight
      if (forward || backward || strafeL || strafeR) {
        const dx = (strafeR ? 1 : 0) - (strafeL ? 1 : 0)
        const dz = (backward ? 1 : 0) - (forward ? 1 : 0)
        manualOffset.current.x = THREE.MathUtils.clamp(
          manualOffset.current.x + dx * moveSpeed * safeDt,
          -6,
          6,
        )
        manualOffset.current.z = THREE.MathUtils.clamp(
          manualOffset.current.z + dz * moveSpeed * safeDt,
          -19,
          6,
        )
      }

      const targetZ = THREE.MathUtils.clamp(
        THREE.MathUtils.lerp(25.5, 5.2, reveal) + manualOffset.current.z,
        GATE_Z + 1.4,
        29,
      )
      const targetX = THREE.MathUtils.lerp(0.6, 0, reveal) + manualOffset.current.x
      const targetY = THREE.MathUtils.lerp(4.1, 1.9, reveal)

      state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 5.5, safeDt)
      state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 5.5, safeDt)
      state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 5.5, safeDt)

      const t = state.clock.getElapsedTime()
      state.camera.position.x += Math.sin(t * 0.52) * 0.007
      state.camera.position.y += Math.sin(t * 0.82) * 0.005

      const lookY = THREE.MathUtils.lerp(6.4, 2.2, reveal)
      outsideLookRef.current.y = THREE.MathUtils.damp(outsideLookRef.current.y, lookY, 6.0, safeDt)
      outsideLookRef.current.x = THREE.MathUtils.damp(outsideLookRef.current.x, 0, 6.0, safeDt)
      outsideLookRef.current.z = GATE_Z - 7
      state.camera.lookAt(outsideLookRef.current)

      const distToGate = Math.abs(state.camera.position.z - GATE_Z)
      const proximity = THREE.MathUtils.clamp(1 - distToGate / 14, 0, 1)
      audio.setGateProximity(proximity)

      if (distToGate < 2.2 && Math.abs(state.camera.position.x) < 2.0) {
        beginEntry()
      }
    } else if (phase === 'transition') {
      transitionElapsed.current += safeDt
      const duration = 2.75
      const rawK = THREE.MathUtils.clamp(transitionElapsed.current / duration, 0, 1)

      if (rawK < 0.52) {
        // Stage 1: Smoothly glide from current courtyard position up to the opening gatehouse
        const k1 = THREE.MathUtils.smootherstep(rawK / 0.52, 0, 1)
        state.camera.position.lerpVectors(transitionStartPosRef.current, GATE_WAIT_POS, k1)
        tempLookRef.current.lerpVectors(transitionStartLookRef.current, GATE_LOOK_POS, k1)
        state.camera.lookAt(tempLookRef.current)
        transitionRef.current = k1 * 0.14
      } else {
        // Stage 2: Pass cleanly through the glowing archway directly to InsideScene's camera pose
        const k2 = THREE.MathUtils.smootherstep((rawK - 0.52) / 0.48, 0, 1)
        state.camera.position.lerpVectors(GATE_WAIT_POS, INSIDE_ARRIVAL_POS, k2)
        tempLookRef.current.lerpVectors(GATE_LOOK_POS, INSIDE_LOOK_POS, k2)
        state.camera.lookAt(tempLookRef.current)
        transitionRef.current = 0.14 + k2 * 0.86
      }

      audio.crossfadeOutsideToInside(transitionRef.current)

      if (rawK >= 1) {
        transitionRef.current = 1
        state.camera.position.copy(INSIDE_ARRIVAL_POS)
        state.camera.lookAt(INSIDE_LOOK_POS)
        setPhase('inside')
        audio.playEnter()
        audio.startInside()
      }
    }
  })

  return (
    <group ref={exteriorGroupRef}>
      <ambientLight intensity={0.38} color="#9db4e2" />
      <hemisphereLight args={['#8aa4cf', '#1a1e29', 0.5]} />
      <directionalLight
        castShadow
        position={[14, 28, 20]}
        intensity={2.35}
        color="#d7e4f8"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={26}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      {/* Cool moonlit architectural rim light */}
      <directionalLight position={[-15, 16, -12]} intensity={0.75} color="#7690c8" />

      <Suspense fallback={null}>
        <MoonlitSky />
        <CourtyardGround transitionRef={transitionRef} active={phase !== 'inside'} />

        <group position={CASTLE_POS} scale={CASTLE_SCALE}>
          <Suspense fallback={<PlaceholderCastle />}>
            <CastleModel />
          </Suspense>
        </group>

        <CastleGate
          isOpen={phase !== 'outside'}
          onOpen={beginEntry}
          transitionRef={transitionRef}
          active={phase !== 'inside'}
        />
      </Suspense>
    </group>
  )
}

useGLTF.preload('/model.glb')
