import { Float, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import RealisticFire from '../components/3d/RealisticFire.jsx'
import { SANCTUARY_STATIONS } from '../data/portfolioData.js'
import { useExperience } from '../state/experienceContext.js'
import { cursorPointer, stopEvent } from '../utils/interaction.js'
import {
  createBinaryMatrixPlate,
  createCodexPageTexture,
  createDispatchPlate,
  createProcessorPcbTexture,
} from '../utils/artifactCanvases.js'
import { usePbrTextureSet } from '../utils/textures.js'

const NORMAL_SCALE_MARBLE = new THREE.Vector2(0.85, 0.85)
const NORMAL_SCALE_WALL = new THREE.Vector2(1.15, 1.15)
const NORMAL_SCALE_OAK = new THREE.Vector2(1.1, 1.1)
const INDOOR_DRAFT = [0.018, 0.005]
const SCONCE_LIGHT_OFFSET = [0, 0.22, 0.52]

function seededRandom(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function SanctuaryLights({ transitionRef }) {
  const keyRef = useRef()
  const fillRef = useRef()
  const coreLightRef = useRef()

  useFrame(() => {
    const k = transitionRef.current
    if (keyRef.current) keyRef.current.intensity = 0.25 + 2.35 * k
    if (fillRef.current) fillRef.current.intensity = 0.12 + 1.0 * k
    if (coreLightRef.current) coreLightRef.current.intensity = 0.6 + 6.8 * k
  })

  return (
    <>
      <ambientLight intensity={0.44} color="#f6dec0" />
      <directionalLight
        ref={keyRef}
        castShadow
        position={[4.5, 10.5, 3.8]}
        intensity={2.4}
        color="#ffe2bd"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      <directionalLight
        ref={fillRef}
        position={[-6, 5, -0.5]}
        intensity={1.0}
        color="#a6b9e0"
      />
      <pointLight
        ref={coreLightRef}
        position={[0, 4.4, -4.8]}
        color="#ffcb82"
        intensity={7.2}
        distance={18}
        decay={1.8}
      />
    </>
  )
}

function SubtleDustMotes() {
  const pointsRef = useRef()
  const geo = useMemo(() => {
    const rand = seededRandom(88421)
    const count = 85
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 11
      pos[i * 3 + 1] = 0.6 + rand() * 4.5
      pos[i * 3 + 2] = -7.8 + rand() * 5.2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.12) * 0.04
    }
  })

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        size={0.03}
        sizeAttenuation
        color="#f5d59c"
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </points>
  )
}

function SanctuaryArchitecture({ active }) {
  const marbleMaps = usePbrTextureSet('marble_floor', [5.5, 5.5])
  const wallStoneMaps = usePbrTextureSet('stone_wall', [3.2, 2.2])
  const wingStoneMaps = usePbrTextureSet('stone_wall', [2.2, 2.2])
  const darkStoneMaps = usePbrTextureSet('dark_stone', [1.4, 2.4])
  const oakMaps = usePbrTextureSet('oak_wood', [3.5, 1.0])
  const brassMaps = usePbrTextureSet('aged_brass', [2.0, 2.0])
  const ironMaps = usePbrTextureSet('wrought_iron', [1.5, 1.5])
  const glassMaps = usePbrTextureSet('stained_glass', [2.0, 2.0], { hasEmissive: true })

  const pillarPositions = useMemo(
    () => [
      [-5.6, 3.3, -3.5],
      [5.6, 3.3, -3.5],
      [-5.6, 3.3, -7.4],
      [5.6, 3.3, -7.4],
    ],
    [],
  )

  const roseSpokes = useMemo(() => [0, 1, 2, 3, 4, 5], [])

  return (
    <group>
      {/* Honed dark marble sanctuary floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -5.2]} receiveShadow>
        <circleGeometry args={[14.5, 64]} />
        <meshStandardMaterial
          {...marbleMaps}
          normalScale={NORMAL_SCALE_MARBLE}
          color="#cfc7bd"
          roughness={0.78}
          metalness={0.1}
        />
      </mesh>

      {/* Inlaid brushed brass floor compass rings */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, -5.4]} receiveShadow>
        <ringGeometry args={[2.68, 2.8, 64]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#d9ae5e"
          roughness={0.65}
          metalness={0.86}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, -5.4]} receiveShadow>
        <ringGeometry args={[5.05, 5.14, 64]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#c99b4c"
          roughness={0.7}
          metalness={0.84}
        />
      </mesh>

      {/* Back Sanctuary Stone Gallery Wall */}
      <group position={[0, 3.4, -8.6]}>
        <mesh receiveShadow>
          <boxGeometry args={[13.6, 7.2, 0.5]} />
          <meshStandardMaterial
            {...wallStoneMaps}
            normalScale={NORMAL_SCALE_WALL}
            color="#a39c93"
            roughness={0.92}
            metalness={0.04}
          />
        </mesh>

        {/* Oak lower wainscoting */}
        <mesh position={[0, -2.55, 0.28]} receiveShadow>
          <boxGeometry args={[13.4, 1.85, 0.12]} />
          <meshStandardMaterial
            {...oakMaps}
            normalScale={NORMAL_SCALE_OAK}
            color="#8e7154"
            roughness={0.85}
            metalness={0.05}
          />
        </mesh>
        {/* Brass dado molding rail */}
        <mesh position={[0, -1.6, 0.34]}>
          <boxGeometry args={[13.5, 0.09, 0.16]} />
          <meshStandardMaterial {...brassMaps} color="#cfa252" metalness={0.84} roughness={0.55} />
        </mesh>

        {/* Stone cornice & brass trim */}
        <mesh position={[0, 3.38, 0.28]}>
          <boxGeometry args={[14.0, 0.36, 0.52]} />
          <meshStandardMaterial {...darkStoneMaps} color="#8c8680" roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.16, 0.34]}>
          <boxGeometry args={[13.8, 0.08, 0.42]} />
          <meshStandardMaterial {...brassMaps} color="#cfa252" metalness={0.85} roughness={0.5} />
        </mesh>

        {/* Leaded Stained-Glass Rose Window */}
        <group position={[0, 1.15, 0.28]}>
          <mesh castShadow>
            <torusGeometry args={[1.48, 0.14, 16, 48]} />
            <meshStandardMaterial {...darkStoneMaps} color="#7d7873" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <torusGeometry args={[1.34, 0.045, 12, 48]} />
            <meshStandardMaterial {...brassMaps} color="#d9ac5b" metalness={0.88} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <circleGeometry args={[1.33, 48]} />
            <meshStandardMaterial
              map={glassMaps.map}
              normalMap={glassMaps.normalMap}
              roughnessMap={glassMaps.roughnessMap}
              emissiveMap={glassMaps.emissiveMap}
              color="#9a8d82"
              emissive="#d9a460"
              emissiveIntensity={0.62}
              roughness={0.32}
              metalness={0.12}
            />
          </mesh>
          {roseSpokes.map((idx) => (
            <mesh key={idx} position={[0, 0, 0.02]} rotation-z={(idx * Math.PI) / 6}>
              <boxGeometry args={[2.64, 0.045, 0.05]} />
              <meshStandardMaterial {...ironMaps} color="#44464d" metalness={0.85} roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.03]}>
            <torusGeometry args={[0.68, 0.035, 10, 36]} />
            <meshStandardMaterial {...ironMaps} color="#44464d" metalness={0.85} roughness={0.5} />
          </mesh>
        </group>

        {/* Wall-mounted wrought-iron torch sconces flanking the rose window */}
        {[-3.4, 3.4].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0.65, 0.36]}>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.042, 0.028, 0.54, 10]} />
              <meshStandardMaterial {...ironMaps} color="#4f525a" metalness={0.85} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.095, 0.048, 0.11, 10]} />
              <meshStandardMaterial {...ironMaps} color="#444850" metalness={0.86} roughness={0.46} />
            </mesh>
            <mesh position={[0, 0.095, 0]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.095, 0.013, 8, 14]} />
              <meshStandardMaterial {...ironMaps} color="#3b3e46" metalness={0.88} roughness={0.44} />
            </mesh>
            <RealisticFire
              position={[0, 0.08, 0]}
              scale={0.56}
              seed={31.2 + idx * 5.7}
              active={active}
              lightIntensity={2.8}
              lightDistance={9.5}
              lightOffset={SCONCE_LIGHT_OFFSET}
              showSmoke={false}
              wind={INDOOR_DRAFT}
            />
          </group>
        ))}
      </group>

      {/* Angled Left & Right Sanctuary Wing Walls */}
      {[
        { pos: [-7.2, 3.4, -4.6], rotY: Math.PI / 2.65 },
        { pos: [7.2, 3.4, -4.6], rotY: -Math.PI / 2.65 },
      ].map((wing, idx) => (
        <group key={idx} position={wing.pos} rotation-y={wing.rotY}>
          <mesh receiveShadow>
            <boxGeometry args={[9.2, 7.2, 0.45]} />
            <meshStandardMaterial
              {...wingStoneMaps}
              normalScale={NORMAL_SCALE_WALL}
              color="#9a938a"
              roughness={0.92}
            />
          </mesh>
          <mesh position={[0, -2.55, 0.26]} receiveShadow>
            <boxGeometry args={[9.0, 1.85, 0.1]} />
            <meshStandardMaterial {...oakMaps} color="#85684c" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Ribbed overhead ceiling vault beams */}
      {[-3.6, -5.8, -7.8].map((zPos, idx) => (
        <mesh key={idx} position={[0, 6.75, zPos]}>
          <boxGeometry args={[12.8, 0.38, 0.42]} />
          <meshStandardMaterial {...darkStoneMaps} color="#6f6a64" roughness={0.9} />
        </mesh>
      ))}

      {/* Dressed stone & brass sanctuary columns */}
      {pillarPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.37, 6.6, 16]} />
            <meshStandardMaterial
              {...darkStoneMaps}
              normalScale={NORMAL_SCALE_WALL}
              color="#857f78"
              roughness={0.86}
              metalness={0.05}
            />
          </mesh>
          <mesh position={[0, -3.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.38, 0.92]} />
            <meshStandardMaterial {...darkStoneMaps} color="#726c66" roughness={0.88} />
          </mesh>
          <mesh position={[0, -2.86, 0]}>
            <cylinderGeometry args={[0.42, 0.48, 0.18, 16]} />
            <meshStandardMaterial {...brassMaps} color="#c89a4d" metalness={0.85} roughness={0.5} />
          </mesh>
          <mesh position={[0, 3.05, 0]}>
            <cylinderGeometry args={[0.48, 0.36, 0.22, 16]} />
            <meshStandardMaterial {...brassMaps} color="#c89a4d" metalness={0.85} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Framed brushed-brass & dark-iron rectangular display housing shared by plate artifacts. */
function PlateFrame({ width, height, depth = 0.042, ironMaps, brassMaps, hovered, active }) {
  const rimEmissive = active ? 0.35 : hovered ? 0.2 : 0.06
  return (
    <group>
      {/* Heavy wrought-iron back chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial {...ironMaps} color="#474c56" metalness={0.86} roughness={0.48} />
      </mesh>
      {/* Brushed antique-brass bevel border strips */}
      <mesh position={[0, height / 2 - 0.018, depth / 2 + 0.005]} castShadow>
        <boxGeometry args={[width + 0.016, 0.036, 0.018]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#deb464"
          emissive="#8a5e18"
          emissiveIntensity={rimEmissive}
          metalness={0.88}
          roughness={0.36}
        />
      </mesh>
      <mesh position={[0, -height / 2 + 0.018, depth / 2 + 0.005]} castShadow>
        <boxGeometry args={[width + 0.016, 0.036, 0.018]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#deb464"
          emissive="#8a5e18"
          emissiveIntensity={rimEmissive}
          metalness={0.88}
          roughness={0.36}
        />
      </mesh>
      <mesh position={[-width / 2 + 0.018, 0, depth / 2 + 0.005]} castShadow>
        <boxGeometry args={[0.036, height - 0.02, 0.018]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#deb464"
          emissive="#8a5e18"
          emissiveIntensity={rimEmissive}
          metalness={0.88}
          roughness={0.36}
        />
      </mesh>
      <mesh position={[width / 2 - 0.018, 0, depth / 2 + 0.005]} castShadow>
        <boxGeometry args={[0.036, height - 0.02, 0.018]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#deb464"
          emissive="#8a5e18"
          emissiveIntensity={rimEmissive}
          metalness={0.88}
          roughness={0.36}
        />
      </mesh>
    </group>
  )
}

/**
 * [1] PROJECTS: Rectangular Binary Plate with live randomly changing 0 & 1 matrix bits.
 */
function BinaryPlateArtifact({ hovered, active, ironMaps, brassMaps, isVisible }) {
  const plateRef = useRef(null)
  const matRef = useRef(null)
  const accRef = useRef(0)

  useEffect(() => {
    const plate = createBinaryMatrixPlate()
    plateRef.current = plate
    if (matRef.current) {
      matRef.current.map = plate.texture
      matRef.current.emissiveMap = plate.texture
      matRef.current.needsUpdate = true
    }
    return () => {
      plate.dispose()
      plateRef.current = null
    }
  }, [])

  useFrame((_, dt) => {
    if (!isVisible || !plateRef.current) return
    accRef.current += dt
    const interval = hovered || active ? 0.065 : 0.11
    if (accRef.current < interval) return
    accRef.current = 0
    plateRef.current.step(hovered || active)
  })

  return (
    <group rotation-x={-0.14}>
      <PlateFrame
        width={0.9}
        height={0.62}
        ironMaps={ironMaps}
        brassMaps={brassMaps}
        hovered={hovered}
        active={active}
      />
      <mesh position={[0, 0, 0.023]}>
        <planeGeometry args={[0.81, 0.54]} />
        <meshStandardMaterial
          ref={matRef}
          emissive="#ffffff"
          emissiveIntensity={active ? 1.15 : hovered ? 1.0 : 0.85}
          roughness={0.22}
          metalness={0.12}
        />
      </mesh>
    </group>
  )
}

/**
 * [2] ABOUT: Open Architect's Oak & Brass Codex with illuminated identity & schematic folio.
 */
function CodexArtifact({ hovered, active, oakMaps, brassMaps, ironMaps }) {
  const matRef = useRef(null)

  useEffect(() => {
    const tex = createCodexPageTexture()
    if (matRef.current) {
      matRef.current.map = tex
      matRef.current.emissiveMap = tex
      matRef.current.needsUpdate = true
    }
    return () => tex.dispose()
  }, [])

  return (
    <group rotation-x={-0.22}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.62, 0.045]} />
        <meshStandardMaterial {...oakMaps} color="#96704c" roughness={0.78} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0, 0.024]}>
        <boxGeometry args={[0.04, 0.61, 0.018]} />
        <meshStandardMaterial
          {...brassMaps}
          color="#dcb05e"
          emissive="#785016"
          emissiveIntensity={active ? 0.35 : hovered ? 0.2 : 0.06}
          metalness={0.86}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, -0.3, 0.032]} castShadow>
        <boxGeometry args={[0.9, 0.03, 0.04]} />
        <meshStandardMaterial {...ironMaps} color="#545a66" metalness={0.85} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.005, 0.026]}>
        <planeGeometry args={[0.83, 0.54]} />
        <meshStandardMaterial
          ref={matRef}
          emissive="#ffe8c2"
          emissiveIntensity={active ? 0.55 : hovered ? 0.42 : 0.28}
          roughness={0.62}
          metalness={0.04}
        />
      </mesh>
    </group>
  )
}

/**
 * [3] SKILLS: Gold-Traced Silicon Processor Package & Bus Board (C++20 / RUST / QNX8 / GL4.5).
 */
function ProcessorModuleArtifact({ hovered, active, ironMaps, brassMaps }) {
  const matRef = useRef(null)
  const dieRef = useRef(null)

  useEffect(() => {
    const tex = createProcessorPcbTexture()
    if (matRef.current) {
      matRef.current.map = tex
      matRef.current.emissiveMap = tex
      matRef.current.needsUpdate = true
    }
    return () => tex.dispose()
  }, [])

  useFrame((state) => {
    if (dieRef.current) {
      const pulse = 0.35 + 0.25 * Math.sin(state.clock.getElapsedTime() * 2.4)
      dieRef.current.material.emissiveIntensity =
        (active ? 0.85 : hovered ? 0.65 : 0.32) + pulse * 0.25
    }
  })

  return (
    <group rotation-x={-0.25}>
      <PlateFrame
        width={0.72}
        height={0.72}
        depth={0.04}
        ironMaps={ironMaps}
        brassMaps={brassMaps}
        hovered={hovered}
        active={active}
      />
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.64, 0.64]} />
        <meshStandardMaterial
          ref={matRef}
          emissive="#f5d59c"
          emissiveIntensity={active ? 0.85 : hovered ? 0.68 : 0.45}
          roughness={0.35}
          metalness={0.45}
        />
      </mesh>
      <mesh position={[0, 0, 0.04]} castShadow>
        <boxGeometry args={[0.3, 0.3, 0.032]} />
        <meshStandardMaterial {...brassMaps} color="#dfb566" metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh ref={dieRef} position={[0, 0, 0.058]}>
        <boxGeometry args={[0.16, 0.16, 0.008]} />
        <meshStandardMaterial
          color="#96c4e8"
          emissive="#5898d4"
          emissiveIntensity={0.45}
          roughness={0.18}
          metalness={0.5}
        />
      </mesh>
    </group>
  )
}

/**
 * [4] CONTACT: Brass & Oak Telegraph Dispatch Plate with pulsing signal waves and brass key.
 */
function DispatchKeyArtifact({ hovered, active, ironMaps, brassMaps, isVisible }) {
  const plateRef = useRef(null)
  const matRef = useRef(null)
  const phaseRef = useRef(0)
  const accRef = useRef(0)
  const leverRef = useRef(null)

  useEffect(() => {
    const plate = createDispatchPlate()
    plateRef.current = plate
    if (matRef.current) {
      matRef.current.map = plate.texture
      matRef.current.emissiveMap = plate.texture
      matRef.current.needsUpdate = true
    }
    return () => {
      plate.dispose()
      plateRef.current = null
    }
  }, [])

  useFrame((_, dt) => {
    if (!isVisible || !plateRef.current) return
    accRef.current += dt
    if (accRef.current >= 0.08) {
      phaseRef.current += accRef.current * (hovered || active ? 1.5 : 0.7)
      accRef.current = 0
      plateRef.current.draw(phaseRef.current)
    }
    if (leverRef.current) {
      const targetRot = hovered || active ? -0.18 : 0.04
      leverRef.current.rotation.x = THREE.MathUtils.damp(
        leverRef.current.rotation.x,
        targetRot,
        10,
        Math.min(dt, 0.05),
      )
    }
  })

  return (
    <group rotation-x={-0.18}>
      <PlateFrame
        width={0.88}
        height={0.6}
        ironMaps={ironMaps}
        brassMaps={brassMaps}
        hovered={hovered}
        active={active}
      />
      <mesh position={[0, 0, 0.023]}>
        <planeGeometry args={[0.79, 0.52]} />
        <meshStandardMaterial
          ref={matRef}
          emissive="#ffffff"
          emissiveIntensity={active ? 1.05 : hovered ? 0.9 : 0.72}
          roughness={0.26}
          metalness={0.14}
        />
      </mesh>
      <group position={[0, -0.33, 0.06]} ref={leverRef}>
        <mesh castShadow>
          <boxGeometry args={[0.18, 0.03, 0.14]} />
          <meshStandardMaterial {...ironMaps} color="#4d525c" metalness={0.85} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.028, 0.03]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.025, 16]} />
          <meshStandardMaterial {...brassMaps} color="#e5bd6c" metalness={0.9} roughness={0.32} />
        </mesh>
      </group>
    </group>
  )
}

function SanctuaryPedestal({ station, phase, active, showLabel, onActivate, sharedMaps }) {
  const floatGroupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const { darkStoneMaps, marbleMaps, brassMaps, ironMaps, oakMaps } = sharedMaps
  const isVisible = phase !== 'outside'

  useEffect(() => {
    cursorPointer(hovered)
    return () => cursorPointer(false)
  }, [hovered])

  useFrame((_, dt) => {
    if (!floatGroupRef.current) return
    const safeDt = Math.min(dt, 0.05)
    const targetScale = hovered || active ? 1.08 : 1.0
    const s = THREE.MathUtils.damp(floatGroupRef.current.scale.x, targetScale, 8, safeDt)
    floatGroupRef.current.scale.setScalar(s)
    const targetY = hovered || active ? 0.5 : 0.44
    floatGroupRef.current.position.y = THREE.MathUtils.damp(
      floatGroupRef.current.position.y,
      targetY,
      8,
      safeDt,
    )
  })

  return (
    <group position={station.position}>
      {/* Interactive artifact */}
      <Float speed={1.5} rotationIntensity={0.04} floatIntensity={0.14}>
        <group
          ref={floatGroupRef}
          position={[0, 0.44, 0]}
          onPointerOver={(e) => (stopEvent(e), setHovered(true))}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => (stopEvent(e), onActivate?.(station.id))}
        >
          {station.id === 'projects' ? (
            <BinaryPlateArtifact
              hovered={hovered}
              active={active}
              ironMaps={ironMaps}
              brassMaps={brassMaps}
              isVisible={isVisible}
            />
          ) : station.id === 'about' ? (
            <CodexArtifact
              hovered={hovered}
              active={active}
              oakMaps={oakMaps}
              brassMaps={brassMaps}
              ironMaps={ironMaps}
            />
          ) : station.id === 'skills' ? (
            <ProcessorModuleArtifact
              hovered={hovered}
              active={active}
              ironMaps={ironMaps}
              brassMaps={brassMaps}
            />
          ) : (
            <DispatchKeyArtifact
              hovered={hovered}
              active={active}
              ironMaps={ironMaps}
              brassMaps={brassMaps}
              isVisible={isVisible}
            />
          )}
        </group>
      </Float>

      {/* Stepped Architectural Stone & Marble Pedestal */}
      <group
        onPointerOver={(e) => (stopEvent(e), setHovered(true))}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => (stopEvent(e), onActivate?.(station.id))}
      >
        <mesh position={[0, -1.36, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.08, 0.22, 1.08]} />
          <meshStandardMaterial {...darkStoneMaps} color="#726c66" roughness={0.86} />
        </mesh>
        <mesh position={[0, -0.72, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.38, 0.45, 1.12, 8]} />
          <meshStandardMaterial {...darkStoneMaps} color="#867f78" roughness={0.84} />
        </mesh>
        <mesh position={[0, -0.09, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.92, 0.14, 0.92]} />
          <meshStandardMaterial {...marbleMaps} color="#d4ccc2" roughness={0.65} metalness={0.1} />
        </mesh>
        <mesh position={[0, -0.17, 0]}>
          <boxGeometry args={[0.84, 0.035, 0.84]} />
          <meshStandardMaterial
            {...brassMaps}
            color="#d8ab5a"
            emissive="#9a6b1e"
            emissiveIntensity={hovered || active ? 0.35 : 0.06}
            metalness={0.88}
            roughness={0.42}
          />
        </mesh>
        <mesh position={[0, -0.64, 0.405]}>
          <boxGeometry args={[0.46, 0.21, 0.018]} />
          <meshStandardMaterial {...ironMaps} color="#4d525c" metalness={0.86} roughness={0.46} />
        </mesh>
        <mesh position={[0, -0.64, 0.418]}>
          <boxGeometry args={[0.40, 0.16, 0.015]} />
          <meshStandardMaterial
            {...brassMaps}
            color="#ebc472"
            emissive="#704c14"
            emissiveIntensity={active ? 0.4 : 0.18}
            metalness={0.86}
            roughness={0.32}
          />
        </mesh>
      </group>

      {/* Architectural plaque label (mounted only inside; hidden when modal is open) */}
      {phase === 'inside' ? (
        <Html
          position={[0, 1.06, 0]}
          center
          distanceFactor={8}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={() => onActivate?.(station.id)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-center text-xs font-medium tracking-wide border backdrop-blur-md transition duration-200 ${
              showLabel
                ? 'pointer-events-auto cursor-pointer opacity-100'
                : 'pointer-events-none opacity-0'
            } ${
              active
                ? 'border-amber-300/60 bg-stone-950/90 text-amber-100 shadow-[0_4px_18px_rgba(0,0,0,0.6)]'
                : hovered
                  ? 'border-amber-200/40 bg-stone-950/85 text-stone-100'
                  : 'border-stone-500/30 bg-stone-950/75 text-stone-200/90 hover:border-amber-200/40'
            }`}
          >
            <span className="font-mono text-[10px] text-amber-300/75 mr-1.5">
              0{station.shortcut}
            </span>
            <span>{station.label}</span>
          </button>
        </Html>
      ) : null}
    </group>
  )
}

function InsideContent({ transitionRef }) {
  const { phase, activePanel, setActivePanel } = useExperience()
  const darkStoneMaps = usePbrTextureSet('dark_stone', [1.2, 1.2])
  const marbleMaps = usePbrTextureSet('marble_floor', [1.0, 1.0])
  const brassMaps = usePbrTextureSet('aged_brass', [1.0, 1.0])
  const ironMaps = usePbrTextureSet('wrought_iron', [1.0, 1.0])
  const oakMaps = usePbrTextureSet('oak_wood', [1.0, 1.0])

  const sharedMaps = useMemo(
    () => ({ darkStoneMaps, marbleMaps, brassMaps, ironMaps, oakMaps }),
    [darkStoneMaps, marbleMaps, brassMaps, ironMaps, oakMaps],
  )

  const showLabels = phase === 'inside' && !activePanel

  return (
    <>
      <SanctuaryLights transitionRef={transitionRef} />
      <SanctuaryArchitecture active={phase !== 'outside'} />
      <SubtleDustMotes />

      {SANCTUARY_STATIONS.map((station) => (
        <SanctuaryPedestal
          key={station.id}
          station={station}
          phase={phase}
          active={activePanel === station.id}
          showLabel={showLabels}
          sharedMaps={sharedMaps}
          onActivate={(id) =>
            setActivePanel((prev) => (prev === id ? null : id))
          }
        />
      ))}
    </>
  )
}

export default function InsideScene({ transitionRef }) {
  const { phase, activePanel } = useExperience()
  const insideGroupRef = useRef()

  // Smoothly damped camera & lookAt targets so pedestal focus transitions never snap
  const lookTargetRef = useRef(new THREE.Vector3(0, 1.6, -5.8))
  const desiredLookRef = useRef(new THREE.Vector3(0, 1.6, -5.8))

  useFrame((state, dt) => {
    if (insideGroupRef.current) {
      insideGroupRef.current.visible =
        phase === 'inside' || (phase === 'transition' && transitionRef.current >= 0.54)
    }

    if (phase !== 'inside') return
    const safeDt = Math.min(dt, 0.05)

    const focused = SANCTUARY_STATIONS.find((s) => s.id === activePanel)
    const targetX = (focused ? focused.position[0] * 0.24 : 0) + state.pointer.x * 0.36
    const targetY = 1.98 + state.pointer.y * 0.18
    const targetZ = focused ? -1.25 : -0.4

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 4.2, safeDt)
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 4.2, safeDt)
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 4.2, safeDt)

    desiredLookRef.current.set(focused ? focused.position[0] * 0.32 : 0, 1.6, -5.8)
    lookTargetRef.current.x = THREE.MathUtils.damp(lookTargetRef.current.x, desiredLookRef.current.x, 4.5, safeDt)
    lookTargetRef.current.y = THREE.MathUtils.damp(lookTargetRef.current.y, desiredLookRef.current.y, 4.5, safeDt)
    lookTargetRef.current.z = THREE.MathUtils.damp(lookTargetRef.current.z, desiredLookRef.current.z, 4.5, safeDt)
    state.camera.lookAt(lookTargetRef.current)
  })

  return (
    <group ref={insideGroupRef} visible={false}>
      <Suspense fallback={null}>
        <InsideContent transitionRef={transitionRef} />
      </Suspense>
    </group>
  )
}
