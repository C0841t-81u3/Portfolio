import { Float, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { SANCTUARY_STATIONS } from '../data/portfolioData.js'
import { useExperience } from '../state/experienceContext.js'
import { cursorPointer, stopEvent } from '../utils/interaction.js'
import { usePbrTextureSet } from '../utils/textures.js'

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
    if (keyRef.current) keyRef.current.intensity = 0.15 + 2.35 * k
    if (fillRef.current) fillRef.current.intensity = 0.08 + 0.95 * k
    if (coreLightRef.current) coreLightRef.current.intensity = 0.4 + 6.8 * k
  })

  return (
    <>
      <ambientLight intensity={0.42} color="#f6dec0" />
      <directionalLight
        ref={keyRef}
        castShadow
        position={[4.5, 10.5, 3.5]}
        intensity={2.4}
        color="#ffdfb8"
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
        position={[-6, 5, -1]}
        intensity={0.95}
        color="#9fb4dc"
      />
      <pointLight
        ref={coreLightRef}
        position={[0, 4.4, -5.4]}
        color="#ffca80"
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
    const count = 90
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
        size={0.032}
        sizeAttenuation
        color="#f5d59c"
        transparent
        opacity={0.38}
        depthWrite={false}
      />
    </points>
  )
}

function SanctuaryArchitecture() {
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
          normalScale={new THREE.Vector2(0.85, 0.85)}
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
            normalScale={new THREE.Vector2(1.15, 1.15)}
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
            normalScale={new THREE.Vector2(1.1, 1.1)}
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
          {/* Carved stone frame ring */}
          <mesh castShadow>
            <torusGeometry args={[1.48, 0.14, 16, 48]} />
            <meshStandardMaterial {...darkStoneMaps} color="#7d7873" roughness={0.88} />
          </mesh>
          {/* Inner brass collar */}
          <mesh position={[0, 0, 0.03]}>
            <torusGeometry args={[1.34, 0.045, 12, 48]} />
            <meshStandardMaterial {...brassMaps} color="#d9ac5b" metalness={0.88} roughness={0.45} />
          </mesh>
          {/* Stained-glass mosaic disc */}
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
          {/* Wrought-iron radial tracery bars */}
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
              <cylinderGeometry args={[0.045, 0.03, 0.55, 8]} />
              <meshStandardMaterial {...ironMaps} color="#4f525a" metalness={0.85} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <coneGeometry args={[0.085, 0.24, 7]} />
              <meshStandardMaterial
                color="#ffcf82"
                emissive="#ff8c28"
                emissiveIntensity={1.85}
                roughness={0.4}
              />
            </mesh>
            <pointLight position={[0, 0.25, 0.65]} color="#ffb25c" intensity={2.6} distance={9} decay={2} />
          </group>
        ))}
      </group>

      {/* Angled Left & Right Sanctuary Wing Walls (enclosing the hall) */}
      {[
        { pos: [-7.2, 3.4, -4.6], rotY: Math.PI / 2.65 },
        { pos: [7.2, 3.4, -4.6], rotY: -Math.PI / 2.65 },
      ].map((wing, idx) => (
        <group key={idx} position={wing.pos} rotation-y={wing.rotY}>
          <mesh receiveShadow>
            <boxGeometry args={[9.2, 7.2, 0.45]} />
            <meshStandardMaterial
              {...wingStoneMaps}
              normalScale={new THREE.Vector2(1.1, 1.1)}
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
              normalScale={new THREE.Vector2(1.1, 1.1)}
              color="#857f78"
              roughness={0.86}
              metalness={0.05}
            />
          </mesh>
          {/* Stepped stone plinth base */}
          <mesh position={[0, -3.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.38, 0.92]} />
            <meshStandardMaterial {...darkStoneMaps} color="#726c66" roughness={0.88} />
          </mesh>
          <mesh position={[0, -2.86, 0]}>
            <cylinderGeometry args={[0.42, 0.48, 0.18, 16]} />
            <meshStandardMaterial {...brassMaps} color="#c89a4d" metalness={0.85} roughness={0.5} />
          </mesh>
          {/* Brass & stone capital */}
          <mesh position={[0, 3.05, 0]}>
            <cylinderGeometry args={[0.48, 0.36, 0.22, 16]} />
            <meshStandardMaterial {...brassMaps} color="#c89a4d" metalness={0.85} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Machined gear wheel with real radial teeth for the Skills engineering artifact. */
function GearWheel({ radius = 0.26, thickness = 0.05, teeth = 12, ironMaps, brassMaps, useBrass = true }) {
  const matMaps = useBrass ? brassMaps : ironMaps
  const color = useBrass ? '#ebc372' : '#9aa4b4'
  const toothAngles = useMemo(
    () => Array.from({ length: teeth }, (_, i) => (i * Math.PI * 2) / teeth),
    [teeth],
  )

  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, thickness, 24]} />
        <meshStandardMaterial {...matMaps} color={color} metalness={0.86} roughness={0.36} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[radius * 0.32, radius * 0.32, thickness * 1.35, 16]} />
        <meshStandardMaterial {...ironMaps} color="#6f7784" metalness={0.86} roughness={0.4} />
      </mesh>
      {toothAngles.map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * (radius + 0.025), 0, Math.sin(ang) * (radius + 0.025)]}
          rotation-y={-ang}
          castShadow
        >
          <boxGeometry args={[0.065, thickness * 0.92, 0.042]} />
          <meshStandardMaterial {...matMaps} color={color} metalness={0.86} roughness={0.36} />
        </mesh>
      ))}
    </group>
  )
}

/** Crafted PBR artifacts representing Projects, About, Skills, and Contact. */
function ArtifactEmblem({ id, hovered, active, brassMaps, ironMaps, oakMaps }) {
  const mainRef = useRef()
  const ringARef = useRef()
  const ringBRef = useRef()
  const gearARef = useRef()
  const gearBRef = useRef()

  useFrame((state, dt) => {
    const speed = hovered || active ? 1.15 : 0.42
    if (mainRef.current) {
      if (id === 'about') {
        mainRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.65) * 0.42
      } else {
        mainRef.current.rotation.y += dt * speed
      }
    }
    if (ringARef.current) {
      ringARef.current.rotation.x += dt * speed * 0.75
      ringARef.current.rotation.z -= dt * speed * 0.4
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= dt * speed * 0.85
      ringBRef.current.rotation.x += dt * speed * 0.3
    }
    if (gearARef.current) {
      gearARef.current.rotation.y += dt * speed * 1.4
    }
    if (gearBRef.current) {
      gearBRef.current.rotation.y -= dt * speed * 1.86
    }
  })

  const glow = active ? 0.65 : hovered ? 0.42 : 0.18

  if (id === 'projects') {
    // Armillary Orrery & Precision Gimbal
    return (
      <group ref={mainRef}>
        <mesh castShadow>
          <octahedronGeometry args={[0.16, 1]} />
          <meshStandardMaterial
            color="#8bb5e8"
            emissive="#4c84cc"
            emissiveIntensity={0.45 + glow}
            roughness={0.18}
            metalness={0.3}
          />
        </mesh>
        <mesh ref={ringARef} castShadow>
          <torusGeometry args={[0.38, 0.026, 12, 40]} />
          <meshStandardMaterial {...brassMaps} color="#e2b764" metalness={0.9} roughness={0.38} />
        </mesh>
        <mesh ref={ringBRef} rotation-x={Math.PI / 3} castShadow>
          <torusGeometry args={[0.3, 0.022, 12, 36]} />
          <meshStandardMaterial {...ironMaps} color="#828a98" metalness={0.88} roughness={0.42} />
        </mesh>
        <mesh rotation-z={Math.PI / 4}>
          <cylinderGeometry args={[0.014, 0.014, 0.82, 8]} />
          <meshStandardMaterial {...brassMaps} color="#d6aa56" metalness={0.9} roughness={0.4} />
        </mesh>
      </group>
    )
  }

  if (id === 'about') {
    // Brass-bound Oak Codex / Architectural Tablet
    return (
      <group ref={mainRef} rotation-x={0.28}>
        <mesh castShadow>
          <boxGeometry args={[0.48, 0.58, 0.085]} />
          <meshStandardMaterial {...oakMaps} color="#b08862" roughness={0.74} metalness={0.08} />
        </mesh>
        {/* Inner aged parchment & engraved brass cover plate */}
        <mesh position={[0, 0, 0.046]} castShadow>
          <boxGeometry args={[0.36, 0.45, 0.016]} />
          <meshStandardMaterial
            {...brassMaps}
            color="#eac272"
            emissive="#785218"
            emissiveIntensity={0.22 + glow * 0.45}
            metalness={0.84}
            roughness={0.34}
          />
        </mesh>
        {/* Center inlaid ivory-parchment folio emblem */}
        <mesh position={[0, 0, 0.056]}>
          <boxGeometry args={[0.24, 0.32, 0.008]} />
          <meshStandardMaterial
            color="#d9cbb2"
            emissive="#4a3a22"
            emissiveIntensity={0.25}
            roughness={0.55}
            metalness={0.12}
          />
        </mesh>
        <mesh position={[-0.23, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.048, 0.59, 12]} />
          <meshStandardMaterial {...ironMaps} color="#7e8694" metalness={0.85} roughness={0.42} />
        </mesh>
      </group>
    )
  }

  if (id === 'skills') {
    // Interlocking Machined Planetary Gear Assembly
    return (
      <group rotation-x={1.22} rotation-z={0.1}>
        <group ref={gearARef} position={[-0.14, 0, 0]}>
          <GearWheel radius={0.23} thickness={0.055} teeth={12} ironMaps={ironMaps} brassMaps={brassMaps} useBrass />
        </group>
        <group ref={gearBRef} position={[0.21, 0.02, 0.08]}>
          <GearWheel radius={0.155} thickness={0.055} teeth={9} ironMaps={ironMaps} brassMaps={brassMaps} useBrass={false} />
        </group>
      </group>
    )
  }

  // Contact: Wrought-Iron & Brass Gothic Beacon Lantern
  return (
    <group ref={mainRef}>
      {/* Top & bottom caps */}
      <mesh position={[0, -0.24, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.07, 6]} />
        <meshStandardMaterial {...ironMaps} color="#585e68" metalness={0.86} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow>
        <coneGeometry args={[0.23, 0.18, 6]} />
        <meshStandardMaterial {...brassMaps} color="#d4a656" metalness={0.88} roughness={0.42} />
      </mesh>
      {/* Lantern corner mullions */}
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const a = (idx * Math.PI * 2) / 6
        return (
          <mesh key={idx} position={[Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16]}>
            <cylinderGeometry args={[0.015, 0.015, 0.44, 6]} />
            <meshStandardMaterial {...ironMaps} color="#4e545e" metalness={0.86} roughness={0.45} />
          </mesh>
        )
      })}
      {/* Warm amber glass beacon core */}
      <mesh>
        <cylinderGeometry args={[0.11, 0.11, 0.36, 12]} />
        <meshStandardMaterial
          color="#ffd088"
          emissive="#f59e38"
          emissiveIntensity={0.65 + glow}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
    </group>
  )
}

function SanctuaryPedestal({ station, phase, active, showLabel, onActivate, sharedMaps }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const { darkStoneMaps, marbleMaps, brassMaps, ironMaps, oakMaps } = sharedMaps

  useEffect(() => {
    cursorPointer(hovered)
    return () => cursorPointer(false)
  }, [hovered])

  useEffect(() => {
    if (!groupRef.current) return
    gsap.to(groupRef.current.scale, {
      x: hovered || active ? 1.1 : 1,
      y: hovered || active ? 1.1 : 1,
      z: hovered || active ? 1.1 : 1,
      duration: 0.28,
      ease: 'power2.out',
    })
  }, [hovered, active])

  return (
    <group position={station.position}>
      {/* Interactive floating artifact */}
      <Float speed={1.8} rotationIntensity={0.12} floatIntensity={0.22}>
        <group
          ref={groupRef}
          position={[0, 0.42, 0]}
          onPointerOver={(e) => (stopEvent(e), setHovered(true))}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => (stopEvent(e), onActivate?.(station.id))}
        >
          <ArtifactEmblem
            id={station.id}
            hovered={hovered}
            active={active}
            brassMaps={brassMaps}
            ironMaps={ironMaps}
            oakMaps={oakMaps}
          />
        </group>
      </Float>

      {/* Stepped Architectural Stone & Marble Pedestal */}
      <group
        onPointerOver={(e) => (stopEvent(e), setHovered(true))}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => (stopEvent(e), onActivate?.(station.id))}
      >
        {/* Broad stepped base */}
        <mesh position={[0, -1.36, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.08, 0.22, 1.08]} />
          <meshStandardMaterial {...darkStoneMaps} color="#726c66" roughness={0.86} />
        </mesh>
        {/* Chamfered octagonal stone shaft */}
        <mesh position={[0, -0.72, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.38, 0.45, 1.12, 8]} />
          <meshStandardMaterial {...darkStoneMaps} color="#867f78" roughness={0.84} />
        </mesh>
        {/* Honed marble plinth top */}
        <mesh position={[0, -0.09, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.92, 0.14, 0.92]} />
          <meshStandardMaterial {...marbleMaps} color="#d4ccc2" roughness={0.65} metalness={0.1} />
        </mesh>
        {/* Aged brass trim collar */}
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
        {/* Front engraved museum brass plaque with iron bevel */}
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

      {/* Architectural plaque label (mounted only after leaving courtyard; hidden when modal is open) */}
      {phase !== 'outside' ? (
        <Html
          position={[0, 1.05, 0]}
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
      <SanctuaryArchitecture />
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
  const visible = phase !== 'outside'

  useFrame((state, dt) => {
    if (phase !== 'inside') return
    const safeDt = Math.min(dt, 0.05)

    const focused = SANCTUARY_STATIONS.find((s) => s.id === activePanel)
    const targetX = (focused ? focused.position[0] * 0.24 : 0) + state.pointer.x * 0.4
    const targetY = 1.98 + state.pointer.y * 0.2
    const targetZ = focused ? -1.3 : -0.4

    const smooth = 1 - Math.exp(-safeDt * 3.5)
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, smooth)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, smooth)
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, smooth)

    const lookX = focused ? focused.position[0] * 0.32 : 0
    state.camera.lookAt(lookX, 1.6, -5.8)
  })

  return (
    <group visible={visible}>
      <Suspense fallback={null}>
        <InsideContent transitionRef={transitionRef} />
      </Suspense>
    </group>
  )
}
