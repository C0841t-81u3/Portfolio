import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import RealisticFire from '../components/3d/RealisticFire.jsx'
import { Gallery, VisitorRig } from '../components/3d/Gallery.jsx'
import { useExperience } from '../state/experienceContext.js'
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
    // Corner pilasters only: the side walls are given over to the paintings
    () => [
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

      {/* Entrance wall: closes the hall behind the visitor, with the doorway they walked through */}
      <group position={[0, 3.4, 0.4]}>
        {[
          { x: -5.95, w: 6.9 },
          { x: 5.95, w: 6.9 },
        ].map((piece) => (
          <mesh key={piece.x} position={[piece.x, 0, 0]} receiveShadow>
            <boxGeometry args={[piece.w, 7.2, 0.5]} />
            <meshStandardMaterial
              {...wingStoneMaps}
              normalScale={NORMAL_SCALE_WALL}
              color="#8f8880"
              roughness={0.92}
            />
          </mesh>
        ))}
        <mesh position={[0, 2.6, 0]} receiveShadow>
          <boxGeometry args={[5.0, 2.0, 0.5]} />
          <meshStandardMaterial
            {...wingStoneMaps}
            normalScale={NORMAL_SCALE_WALL}
            color="#8f8880"
            roughness={0.92}
          />
        </mesh>
        <mesh position={[0, 1.58, -0.16]}>
          <boxGeometry args={[5.1, 0.09, 0.22]} />
          <meshStandardMaterial {...brassMaps} color="#cfa252" metalness={0.85} roughness={0.5} />
        </mesh>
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

function InsideContent({ transitionRef }) {
  const { phase } = useExperience()
  const darkStoneMaps = usePbrTextureSet('dark_stone', [1.2, 1.2])
  const brassMaps = usePbrTextureSet('aged_brass', [1.0, 1.0])
  const ironMaps = usePbrTextureSet('wrought_iron', [1.0, 1.0])
  const oakMaps = usePbrTextureSet('oak_wood', [1.0, 1.0])

  const frameMaps = useMemo(
    () => ({ darkStoneMaps, brassMaps, ironMaps, oakMaps }),
    [darkStoneMaps, brassMaps, ironMaps, oakMaps],
  )

  return (
    <>
      <SanctuaryLights transitionRef={transitionRef} />
      <SanctuaryArchitecture active={phase !== 'outside'} />
      <SubtleDustMotes />
      <Gallery maps={frameMaps} />
    </>
  )
}

export default function InsideScene({ transitionRef }) {
  const { phase } = useExperience()
  const insideGroupRef = useRef()

  useFrame(() => {
    if (insideGroupRef.current) {
      insideGroupRef.current.visible =
        phase === 'inside' || (phase === 'transition' && transitionRef.current >= 0.54)
    }
  })

  return (
    <>
      {/* First-person visitor: drag to look, WASD to walk, gaze to open a painting */}
      <VisitorRig />
      <group ref={insideGroupRef} visible={false}>
        <Suspense fallback={null}>
          <InsideContent transitionRef={transitionRef} />
        </Suspense>
      </group>
    </>
  )
}
