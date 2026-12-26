import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { EXHIBITS } from '../game/layout.js'
import { player } from '../game/runtime.js'
import {
  AWARDS,
  BUSINESS_SKILLS,
  CERTIFICATES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData.js'
import { useExperience } from '../state/experienceContext.js'
import { createAboutPainting, createCaptionPlate, createProjectPainting } from '../utils/artworkCanvases.js'
import { certificateArt, codexArt, inscription } from './art.js'
import { Builder } from './builder.js'
import Parts from './Parts.jsx'
import { buildStele } from './stele.js'

const GEEZ = ['፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱', '፲']

/** A lit picture; it glows a little so it stays readable in torchlight. */
function Picture({ map, size, position, rotation, relief = null, glow = 0.5 }) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={glow} normalMap={relief} roughness={0.8} />
    </mesh>
  )
}

function frameStone(b, w, h) {
  b.box('trim', [w + 0.62, h + 0.62, 0.1], [0, 0, -0.14])
  b.box('dark', [w + 0.06, h + 0.06, 0.06], [0, 0, -0.05])
  for (const s of [-1, 1]) {
    b.box('gold', [w + 0.3, 0.12, 0.12], [0, s * (h / 2 + 0.07), 0])
    b.box('gold', [0.12, h + 0.06, 0.12], [s * (w / 2 + 0.07), 0, 0])
    for (const t of [-1, 1]) b.box('gold', [0.26, 0.26, 0.14], [s * (w / 2 + 0.09), t * (h / 2 + 0.09), 0.01], [0, 0, Math.PI / 4])
  }
  // gilded lintel with a small cross
  b.box('wood', [w + 0.9, 0.16, 0.22], [0, h / 2 + 0.4, -0.05])
  b.box('gold', [0.09, 0.52, 0.08], [0, h / 2 + 0.72, -0.04])
  b.box('gold', [0.4, 0.09, 0.08], [0, h / 2 + 0.76, -0.04])
  b.torus('gold', [0.14, 0.022], [0, h / 2 + 0.76, -0.04])
}

function Framed({ exhibit, map, materials, caption }) {
  const [w, h] = exhibit.size
  const meshes = useMemo(() => {
    const b = new Builder()
    frameStone(b, w, h)
    return b.build()
  }, [w, h])
  return (
    <>
      <Parts meshes={meshes} materials={materials} />
      <Picture map={map} size={[w, h]} position={[0, 0, 0.005]} relief={materials.relief.canvas} />
      {caption ? <Picture map={caption} size={[2.2, 0.458]} position={[0, -h / 2 - 0.5, 0.02]} relief={materials.relief.metal} glow={0.4} /> : null}
    </>
  )
}

function ProjectExhibit({ exhibit, materials }) {
  const project = PROJECTS[exhibit.index]
  const map = useMemo(() => createProjectPainting(project, exhibit.index), [project, exhibit.index])
  const caption = useMemo(
    () => createCaptionPlate(exhibit.index, project.title, project.category),
    [project, exhibit.index],
  )
  return <Framed exhibit={exhibit} map={map} caption={caption} materials={materials} />
}

function AboutExhibit({ exhibit, materials }) {
  const map = useMemo(() => createAboutPainting('#d4a656'), [])
  return <Framed exhibit={exhibit} map={map} materials={materials} />
}

function CodexExhibit({ materials }) {
  const map = useMemo(() => codexArt(PROFILE.name), [])
  const meshes = useMemo(() => {
    const b = new Builder()
    // lectern: foot, column and tilted board
    b.box('wood', [1.5, 0.14, 0.9], [0, -2.93, 0.3])
    b.box('wood', [0.34, 1.9, 0.3], [0, -1.95, 0.2])
    b.box('gold', [0.4, 0.07, 0.36], [0, -1.1, 0.2])
    b.box('wood', [2.9, 2.1, 0.12], [0, -0.1, 0.16], [-0.3, 0, 0])
    b.box('wood', [2.9, 0.14, 0.2], [0, -1.12, 0.6], [-0.3, 0, 0])
    b.box('gold', [3.0, 0.06, 0.16], [0, 0.93, -0.1], [-0.3, 0, 0])
    return b.build()
  }, [])
  return (
    <>
      <Parts meshes={meshes} materials={materials} />
      <Picture map={map} size={[2.6, 1.8]} position={[0, -0.08, 0.24]} rotation={[-0.3, 0, 0]} relief={materials.relief.leather} glow={0.35} />
    </>
  )
}

function SteleExhibit({ exhibit, materials }) {
  const map = useMemo(() => {
    const groups = exhibit.kind === 'skills' ? SKILL_GROUPS : BUSINESS_SKILLS
    const group = groups[exhibit.index]
    const number = exhibit.kind === 'skills' ? exhibit.index : SKILL_GROUPS.length + exhibit.index
    return inscription(
      exhibit.id,
      group ? group.title : 'Business Skills',
      group ? group.skills : ['To be proclaimed', 'በቅርቡ'],
      GEEZ[number] ?? '✚',
    )
  }, [exhibit])
  const meshes = useMemo(() => {
    const b = new Builder()
    buildStele(b, [0, -2.2, 0], 0, 2.15, 4.5, true)
    return b.build()
  }, [])
  return (
    <>
      <Parts meshes={meshes} materials={materials} cast />
      <Picture map={map} size={[1.86, 3.42]} position={[0, -0.12, 0.34]} glow={0.65} />
      <mesh position={[0, -0.12, 0.33]}>
        <planeGeometry args={[1.9, 3.46]} />
        <meshBasicMaterial color="#160d08" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </>
  )
}

function CertificateExhibit({ exhibit, materials }) {
  const map = useMemo(() => certificateArt(exhibit.index, CERTIFICATES[exhibit.index] ?? null), [exhibit.index])
  return <Framed exhibit={exhibit} map={map} materials={materials} />
}

function AwardExhibit({ exhibit, materials }) {
  const award = AWARDS[exhibit.index] ?? null
  const caption = useMemo(
    () => createCaptionPlate(null, award ? award.title : 'To be proclaimed', award ? award.issuer ?? 'Award' : 'Award'),
    [award],
  )
  const meshes = useMemo(() => {
    const b = new Builder()
    const y = -2.2
    b.box('granite', [1.3, 0.24, 1.3], [0, y + 0.12, 0])
    b.box('tuffDark', [0.86, 1.1, 0.86], [0, y + 0.79, 0])
    b.box('gold', [1.02, 0.09, 1.02], [0, y + 1.38, 0])
    b.box('trim', [1.14, 0.16, 1.14], [0, y + 1.5, 0])
    b.box('velvet', [0.8, 0.16, 0.8], [0, y + 1.66, 0])
    if (award) {
      b.lathe('gold', [[0, 0], [0.28, 0], [0.27, 0.05], [0.08, 0.14], [0.07, 0.34], [0.26, 0.5], [0.34, 0.82], [0.3, 0.82], [0, 0.56]], [0, y + 1.74, 0])
      for (const s of [-1, 1]) b.torus('gold', [0.16, 0.025, Math.PI], [s * 0.31, y + 2.4, 0], [0, 0, -s * Math.PI / 2])
    } else {
      // something waiting under a red veil
      b.lathe('velvet', [[0.36, 0], [0.27, 0.14], [0.22, 0.42], [0.2, 0.62], [0.13, 0.78], [0, 0.84]], [0, y + 1.74, 0], 10)
      b.torus('gold', [0.37, 0.02], [0, y + 1.76, 0], [Math.PI / 2, 0, 0])
      b.sphere('gold', 0.06, [0, y + 2.63, 0])
    }
    return b.build()
  }, [award])
  return (
    <>
      <Parts meshes={meshes} materials={materials} cast />
      <Picture map={caption} size={[1.24, 0.26]} position={[0, -1.4, 0.445]} glow={0.45} />
    </>
  )
}

const KINDS = {
  project: ProjectExhibit,
  about: AboutExhibit,
  skills: SteleExhibit,
  business: SteleExhibit,
  cert: CertificateExhibit,
  award: AwardExhibit,
}

/** Gold ring on the floor marking where an exhibit can be read. */
function Marker() {
  const ref = useRef()
  const { nearId, activeId } = useExperience()
  const target = EXHIBITS.find((e) => e.id === nearId)

  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    m.visible = !!target && !activeId
    if (!target) return
    m.position.set(target.near[0], 0.075, target.near[1])
    m.rotation.z = clock.elapsedTime * 0.6
    m.material.opacity = 0.5 + 0.25 * Math.sin(clock.elapsedTime * 3.4)
  })

  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} visible={false}>
      <ringGeometry args={[0.62, 0.74, 8, 1]} />
      <meshBasicMaterial color="#ffd27a" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  )
}

export default function Exhibits({ materials }) {
  const groups = useRef([])
  const list = useMemo(() => EXHIBITS.filter((e) => e.kind !== 'contact'), [])

  useFrame(() => {
    list.forEach((e, i) => {
      const g = groups.current[i]
      if (g) g.visible = player.z - e.pos[2] < 55 && e.pos[2] - player.z < 22
    })
  })

  useEffect(() => {
    groups.current.length = list.length
  }, [list])

  return (
    <>
      {list.map((exhibit, i) => {
        const Kind = exhibit.model === 'codex' ? CodexExhibit : KINDS[exhibit.kind]
        return (
          <group
            key={exhibit.id}
            ref={(el) => {
              groups.current[i] = el
            }}
            position={exhibit.pos}
            rotation-y={exhibit.facing}
          >
            <Kind exhibit={exhibit} materials={materials} />
          </group>
        )
      })}
      <Marker />
    </>
  )
}
