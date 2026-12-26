import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import fontData from 'three/examples/fonts/gentilis_bold.typeface.json'
import { ARCHES, END_Z, HALL_HALF, THRONE_GATE_Z } from '../game/layout.js'
import { player } from '../game/runtime.js'
import { useExperience } from '../state/experienceContext.js'
import { bannerArt, canvasTexture, chapterPlaque, crossCutout, ETHIOPIC, glowTexture, tibeb } from './art.js'
import { useMaterials } from './materials.js'
import { buildCourtyard, gateLeafGeometry, GATE_HALF } from './courtyard.js'
import { buildHall } from './hall.js'
import { buildThroneRoom, DAIS_TOP, throneCrossPosition } from './throne.js'
import { Builder } from './builder.js'
import Exhibits from './Exhibits.jsx'
import Flames from './Flames.jsx'
import Lights from './Lights.jsx'
import Parts from './Parts.jsx'
import Sky from './Sky.jsx'

const CARPET_FRONT = -2

function Banner({ label, position, rotation, field, size = [1.3, 3.9], materials }) {
  const map = useMemo(() => bannerArt(`${label}-${field}`, label, field), [label, field])
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={0.14} normalMap={materials.relief.banner} roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
  )
}

/** The two carved doors, which swing inward as the visitor comes near. */
function Gate({ materials }) {
  const left = useRef()
  const right = useRef()
  const open = useRef(0)
  const leaf = useMemo(() => gateLeafGeometry(), [])
  const fittings = useMemo(() => {
    const b = new Builder()
    for (const y of [0.7, 2.1, 3.5]) {
      b.box('iron', [GATE_HALF - 0.14, 0.13, 0.04], [GATE_HALF / 2, y, 0.11])
      for (let x = 0.2; x < GATE_HALF - 0.1; x += 0.3) b.sphere('gold', 0.055, [x, y, 0.13], [1, 1, 0.6], 8)
    }
    b.torus('gold', [0.17, 0.03], [GATE_HALF - 0.4, 1.75, 0.15])
    b.sphere('gold', 0.09, [GATE_HALF - 0.4, 1.93, 0.13], [1, 1, 0.7])
    return b.build()
  }, [])

  useFrame((_, delta) => {
    open.current = THREE.MathUtils.damp(open.current, player.gateOpen ? 1 : 0, 1.6, Math.min(delta, 0.05))
    const a = open.current * 1.75
    if (left.current) left.current.rotation.y = a
    if (right.current) right.current.rotation.y = -a
  })

  return (
    <group position={[0, 0, -0.75]}>
      <group ref={left} position={[-GATE_HALF, 0, 0]}>
        <mesh geometry={leaf} material={materials.gateWood} castShadow receiveShadow />
        <Parts meshes={fittings} materials={materials} />
      </group>
      <group ref={right} position={[GATE_HALF, 0, 0]}>
        {/* mirrored leaf */}
        <group scale-x={-1}>
          <mesh geometry={leaf} material={materials.gateWood} castShadow receiveShadow />
          <Parts meshes={fittings} materials={materials} />
        </group>
      </group>
    </group>
  )
}

function ArchPlaques({ materials }) {
  return ARCHES.map((arch) => {
    const throne = arch.id === 'throne'
    return (
      <mesh key={arch.id} position={[0, throne ? 9.3 : 7.75, arch.z + (throne ? 0.64 : 0.52)]}>
        <planeGeometry args={throne ? [6.4, 1.6] : [4.6, 1.15]} />
        <meshStandardMaterial
          map={chapterPlaque(arch)}
          emissiveMap={chapterPlaque(arch)}
          emissive="#ffffff"
          emissiveIntensity={0.5}
          normalMap={materials.relief.wood}
          roughness={0.7}
        />
      </mesh>
    )
  })
}

/** Gilded lettering of the kingdom, high on the throne wall. */
function KingdomTitle({ materials }) {
  const parts = useMemo(() => {
    const font = new FontLoader().parse(fontData)
    const make = (text, size, spacing = 0) => {
      const options = { font, size, depth: size * 0.16, curveSegments: 6, bevelEnabled: true, bevelThickness: size * 0.035, bevelSize: size * 0.018, bevelSegments: 2 }
      if (!spacing) {
        const g = new TextGeometry(text, options)
        g.computeBoundingBox()
        g.translate(-(g.boundingBox.max.x + g.boundingBox.min.x) / 2, 0, 0)
        return [g]
      }
      // letter-spaced capitals
      const letters = [...text].map((ch) => new TextGeometry(ch, options))
      const widths = letters.map((g) => {
        g.computeBoundingBox()
        return g.boundingBox.max.x - g.boundingBox.min.x
      })
      let x = -(widths.reduce((a, w) => a + w, 0) + spacing * (letters.length - 1)) / 2
      return letters.map((g, i) => {
        g.translate(x - g.boundingBox.min.x, 0, 0)
        x += widths[i] + spacing
        return g
      })
    }
    return {
      name: make('N0t W0rk!ng', 1.42),
      kingdom: make('KINGDOM', 0.66, 0.3),
    }
  }, [])

  const amharic = useMemo(
    () =>
      canvasTexture('mengist', 512, 128, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h)
        ctx.font = `700 74px ${ETHIOPIC}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#f3c877'
        ctx.fillText('✦ መንግሥት ✦', w / 2, h / 2)
      }),
    [],
  )

  return (
    <group position={[0, 0, END_Z + 0.42]}>
      {parts.name.map((g, i) => (
        <mesh key={i} geometry={g} material={materials.gold} position={[0, 11.1, 0]} />
      ))}
      {parts.kingdom.map((g, i) => (
        <mesh key={i} geometry={g} material={materials.gold} position={[0, 10.05, 0]} />
      ))}
      <mesh position={[0, 9.42, 0.05]}>
        <planeGeometry args={[3.4, 0.85]} />
        <meshBasicMaterial map={amharic} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

function ThroneDressing({ materials }) {
  const cross = useMemo(() => crossCutout(), [])
  const emblem = useMemo(
    () =>
      canvasTexture('dais-cloth', 512, 128, (ctx, w, h) => {
        tibeb(ctx, 0, 0, w, h)
      }),
    [],
  )
  const crossMaterial = useMemo(() => {
    const m = materials.gold.clone()
    m.setValues({ alphaMap: cross, alphaTest: 0.5, side: THREE.DoubleSide, emissiveIntensity: 1.4 })
    return m
  }, [materials, cross])
  useEffect(() => () => crossMaterial.dispose(), [crossMaterial])

  return (
    <group>
      {/* medallion on the throne back */}
      <mesh position={throneCrossPosition} material={crossMaterial}>
        <planeGeometry args={[0.92, 0.92]} />
      </mesh>
      {/* processional crosses on their staves */}
      {[-2.5, 2.5].map((x) => (
        <group key={x} position={[x, DAIS_TOP, throneCrossPosition.z + 2.9]}>
          <mesh position={[0, 1.6, 0]} material={materials.gold}>
            <cylinderGeometry args={[0.035, 0.045, 3.2, 8]} />
          </mesh>
          <mesh position={[0, 3.65, 0]} material={crossMaterial}>
            <planeGeometry args={[1.15, 1.15]} />
          </mesh>
          <mesh position={[0, 0.1, 0]} material={materials.granite}>
            <cylinderGeometry args={[0.24, 0.3, 0.2, 8]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, DAIS_TOP + 0.42, throneCrossPosition.z + 1.7]}>
        <planeGeometry args={[2.1, 0.3]} />
        <meshStandardMaterial map={emblem} normalMap={materials.relief.canvas} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Banner materials={materials} label="ዙፋን" position={[s * 5.3, 7.2, END_Z + 0.4]} size={[1.7, 5.1]} />
          <Banner materials={materials} label="ጥበብ" field="#1f4a33" position={[s * 7.9, 7.2, END_Z + 0.4]} size={[1.5, 4.5]} />
          {[-8, -14.5].map((dz) => (
            <Banner materials={materials}
              key={dz}
              label="መንግሥት"
              position={[s * 8.9, 6, THRONE_GATE_Z + dz]}
              rotation={[0, (-s * Math.PI) / 2, 0]}
              size={[1.4, 4.2]}
            />
          ))}
        </group>
      ))}
    </group>
  )
}

export default function World() {
  const { setReady } = useExperience()
  useEffect(() => setReady(true), [setReady])
  const carpetLength = CARPET_FRONT - (THRONE_GATE_Z - 15.2)
  const materials = useMaterials(carpetLength)
  const courtyard = useMemo(() => buildCourtyard(), [])
  const hall = useMemo(() => buildHall(), [])
  const throne = useMemo(() => buildThroneRoom(), [])
  const spots = useMemo(() => [...courtyard.lights, ...hall.lights, ...throne.lights], [courtyard, hall, throne])
  const flames = useMemo(() => [...courtyard.flames, ...hall.flames, ...throne.flames], [courtyard, hall, throne])

  const outside = useRef()
  const chunks = useRef([])
  const throneRef = useRef()
  const plaques = useRef()
  const curtain = useRef()

  useFrame(({ camera }) => {
    const z = player.z
    if (outside.current) outside.current.visible = camera.position.z > -30
    hall.chunks.forEach((c, i) => {
      const g = chunks.current[i]
      if (g) g.visible = c.zMin < z + 24 && c.zMax > z - 62
    })
    if (throneRef.current) throneRef.current.visible = z < THRONE_GATE_Z + 75
    if (curtain.current) {
      const drawn = hall.chunks.filter((c) => c.zMin < z + 24 && c.zMax > z - 62)
      const edge = drawn.length ? Math.min(...drawn.map((c) => c.zMin)) : THRONE_GATE_Z
      curtain.current.visible = edge > THRONE_GATE_Z + 0.5 || z >= THRONE_GATE_Z + 75
      curtain.current.position.z = edge + 0.05
    }
    plaques.current?.children.forEach((m) => {
      m.visible = z - m.position.z < 60 && m.position.z - z < 20
    })
  })

  return (
    <>
      <Lights spots={spots} />
      <Sky />

      <group ref={outside}>
        <Parts meshes={courtyard.meshes} materials={materials} cast />
        {[-4.2, 4.2].map((x) => (
          <Banner materials={materials} key={x} label="ሰላም" position={[x, 4.6, 1.2]} />
        ))}
        {[-13, 13].map((x) => (
          <Banner materials={materials} key={x} label="እንኳን" field="#1f4a33" position={[x, 6.6, 2.9]} />
        ))}
      </group>
      <Gate materials={materials} />

      {hall.chunks.map((chunk, i) => (
        <group
          key={chunk.zMax}
          ref={(el) => {
            chunks.current[i] = el
          }}
        >
          <Parts meshes={chunk.meshes} materials={materials} />
        </group>
      ))}
      {/* the royal carpet, one unbroken runner from the gate to the dais */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.014, CARPET_FRONT - carpetLength / 2]} material={materials.carpet} receiveShadow>
        <planeGeometry args={[2.5, carpetLength]} />
      </mesh>
      {[-1, 1].map((s) =>
        [-5, -11].map((z) => (
          <Banner materials={materials}
            key={`${s}${z}`}
            label={s < 0 ? 'እንኳን' : 'ደህና መጡ'}
            field={z === -5 ? '#6d1117' : '#1f4a33'}
            position={[s * (HALL_HALF - 0.12), 3.5, z]}
            rotation={[0, (-s * Math.PI) / 2, 0]}
          />
        )),
      )}
      <group ref={curtain} position={[0, 0, -40]}>
        <mesh position={[0, 5, 0]}>
          <planeGeometry args={[14, 11]} />
          <meshBasicMaterial color="#1c100a" />
        </mesh>
        {/* a promise of the throne room, far ahead */}
        <mesh position={[0, 3, 0.02]}>
          <planeGeometry args={[8, 8]} />
          <meshBasicMaterial map={glowTexture()} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group ref={plaques}>
        <ArchPlaques materials={materials} />
      </group>

      <group ref={throneRef}>
        <Parts meshes={throne.meshes} materials={materials} />
        <KingdomTitle materials={materials} />
        <ThroneDressing materials={materials} />
      </group>

      <Exhibits materials={materials} />
      <Flames flames={flames} />
    </>
  )
}
