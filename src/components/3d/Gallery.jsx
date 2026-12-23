import { useKeyboardControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  ARRIVAL_POSITION,
  ARTWORKS,
  ARTWORK_BY_ID,
  EYE_HEIGHT,
  FRAME_DEPTH,
  GAZE_DWELL,
  GAZE_MAX_DISTANCE,
  GAZE_RELEASE,
  WALK_BOUNDS,
  artworkAxes,
  standingPointFor,
} from '../../data/galleryLayout.js'
import { PROJECTS } from '../../data/portfolioData.js'
import { useExperience } from '../../state/experienceContext.js'
import {
  createAboutPainting,
  createCaptionPlate,
  createContactPlaque,
  createGlowTexture,
  createProjectPainting,
  createSkillsPainting,
} from '../../utils/artworkCanvases.js'
import { cursorPointer, stopEvent } from '../../utils/interaction.js'

const BORDER = 0.1
// Stops just past a right angle so the open doorway behind the visitor is never in view
const MAX_YAW = 1.6
const MIN_PITCH = -0.55
const MAX_PITCH = 0.8
const ARRIVAL_PITCH = Math.atan2(1.6 - 1.98, 5.4)
// After stepping through the gate the visitor lifts their gaze toward the rose window
const SETTLED_PITCH = 0.2
// No card opens by gaze for a moment after arriving, so the first view is never an interruption
const ARRIVAL_GRACE = 2.2

/* ------------------------------------------------------------------ */
/* Framed artwork                                                      */
/* ------------------------------------------------------------------ */

function useArtworkTextures(art) {
  const painting = useMemo(() => {
    switch (art.kind) {
      case 'project':
        return createProjectPainting(PROJECTS[art.projectIndex], art.projectIndex)
      case 'about':
        return createAboutPainting(art.accent)
      case 'skills':
        return createSkillsPainting(art.accent)
      default:
        return createContactPlaque(art.accent)
    }
  }, [art])

  const caption = useMemo(() => {
    if (art.kind === 'contact') return null
    return createCaptionPlate(
      art.kind === 'project' ? art.projectIndex : null,
      art.label,
      art.subtitle,
    )
  }, [art])

  useEffect(
    () => () => {
      painting.dispose()
      caption?.dispose()
    },
    [painting, caption],
  )

  return { painting, caption }
}

function ArtFrame({ art, focused, maps, glowTexture, onVisit }) {
  const { painting, caption } = useArtworkTextures(art)
  const [hovered, setHovered] = useState(false)
  const liftRef = useRef(null)
  const paintMatRef = useRef(null)
  const filletMats = useRef([])
  const lampMatRef = useRef(null)
  const glowMatRef = useRef(null)
  const focusRef = useRef(0)

  const [w, h] = art.size
  const outerW = w + BORDER * 2
  const outerH = h + BORDER * 2
  const lit = focused || hovered

  useEffect(() => {
    if (!hovered) return undefined
    cursorPointer(true)
    return () => cursorPointer(false)
  }, [hovered])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    focusRef.current = THREE.MathUtils.damp(focusRef.current, lit ? 1 : 0, 7, dt)
    const f = focusRef.current
    if (liftRef.current) liftRef.current.position.z = 0.045 * f
    if (paintMatRef.current) paintMatRef.current.emissiveIntensity = 0.48 + 0.6 * f
    for (const m of filletMats.current) if (m) m.emissiveIntensity = 0.1 + 0.9 * f
    if (lampMatRef.current) lampMatRef.current.emissiveIntensity = 0.3 + 0.7 * f
    if (glowMatRef.current) glowMatRef.current.opacity = 0.2 + 0.5 * f
  })

  const captionW = Math.min(w * 0.78, 1.18)
  const captionH = captionW * (160 / 768)

  return (
    <group position={art.position} rotation-y={art.rotationY}>
      {/* Lamp spill on the wall behind the frame */}
      <mesh position={[0, 0.06, -FRAME_DEPTH / 2 + 0.006]} renderOrder={1}>
        <planeGeometry args={[outerW + 1.5, outerH + 1.5]} />
        <meshBasicMaterial
          ref={glowMatRef}
          map={glowTexture}
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <group ref={liftRef}>
        {/* Back plate hides any seam between frame and wall */}
        <mesh position={[0, 0, -FRAME_DEPTH / 2 + 0.012]}>
          <boxGeometry args={[outerW, outerH, 0.024]} />
          <meshStandardMaterial {...maps.ironMaps} color="#2f323a" metalness={0.7} roughness={0.6} />
        </mesh>

        {/* Carved oak moulding */}
        {[
          [0, h / 2 + BORDER / 2, outerW, BORDER],
          [0, -h / 2 - BORDER / 2, outerW, BORDER],
          [-w / 2 - BORDER / 2, 0, BORDER, h],
          [w / 2 + BORDER / 2, 0, BORDER, h],
        ].map(([x, y, sx, sy], i) => (
          <mesh key={i} position={[x, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[sx, sy, FRAME_DEPTH]} />
            <meshStandardMaterial
              {...maps.oakMaps}
              color="#7a5a3c"
              roughness={0.74}
              metalness={0.06}
            />
          </mesh>
        ))}

        {/* Gilded inner fillet */}
        {[
          [0, h / 2 - 0.009, w, 0.018],
          [0, -h / 2 + 0.009, w, 0.018],
          [-w / 2 + 0.009, 0, 0.018, h - 0.036],
          [w / 2 - 0.009, 0, 0.018, h - 0.036],
        ].map(([x, y, sx, sy], i) => (
          <mesh key={i} position={[x, y, FRAME_DEPTH / 2 + 0.004]}>
            <boxGeometry args={[sx, sy, 0.012]} />
            <meshStandardMaterial
              ref={(m) => {
                filletMats.current[i] = m
              }}
              {...maps.brassMaps}
              color="#e0b668"
              emissive="#9a6a1c"
              emissiveIntensity={0.1}
              metalness={0.88}
              roughness={0.38}
            />
          </mesh>
        ))}

        {/* The painting itself */}
        <mesh position={[0, 0, FRAME_DEPTH / 2 - 0.022]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial
            ref={paintMatRef}
            map={painting}
            emissiveMap={painting}
            emissive="#ffffff"
            emissiveIntensity={0.48}
            roughness={0.7}
            metalness={0.02}
          />
        </mesh>

        {/* Brass picture lamp */}
        <group position={[0, outerH / 2 + 0.1, 0.02]}>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.025, 0.025, 0.2]} />
            <meshStandardMaterial {...maps.brassMaps} color="#c99b4c" metalness={0.86} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.0, 0.14]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.032, 0.032, Math.min(0.55, w * 0.38), 14]} />
            <meshStandardMaterial
              ref={lampMatRef}
              {...maps.brassMaps}
              color="#d9ae5e"
              emissive="#d98a2e"
              emissiveIntensity={0.3}
              metalness={0.8}
              roughness={0.4}
            />
          </mesh>
        </group>

        {/* Caption plate */}
        {caption ? (
          <mesh position={[0, -outerH / 2 - captionH / 2 - 0.1, -FRAME_DEPTH / 2 + 0.03]}>
            <planeGeometry args={[captionW, captionH]} />
            <meshStandardMaterial
              map={caption}
              emissiveMap={caption}
              emissive="#ffffff"
              emissiveIntensity={0.3}
              roughness={0.4}
              metalness={0.5}
            />
          </mesh>
        ) : null}
      </group>

      {/* Generous invisible hit area for clicks and taps */}
      <mesh
        position={[0, 0, FRAME_DEPTH / 2 + 0.05]}
        onPointerOver={(e) => (stopEvent(e), setHovered(true))}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          stopEvent(e)
          if ((e.delta ?? 0) < 8) onVisit(art.id)
        }}
      >
        <planeGeometry args={[outerW + 0.1, outerH + 0.1]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export function Gallery({ maps }) {
  const { activePanel, gazeId, visitArtwork } = useExperience()
  const glowTexture = useMemo(() => createGlowTexture(), [])
  useEffect(() => () => glowTexture.dispose(), [glowTexture])

  return (
    <>
      {ARTWORKS.map((art) => (
        <ArtFrame
          key={art.id}
          art={art}
          focused={activePanel === art.id || gazeId === art.id}
          maps={maps}
          glowTexture={glowTexture}
          onVisit={visitArtwork}
        />
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* First-person visitor: look, walk, gaze                              */
/* ------------------------------------------------------------------ */

// Pre-computed plane data so gaze tests allocate nothing per frame.
const GAZE_TARGETS = ARTWORKS.map((art) => {
  const { normal, right } = artworkAxes(art)
  return {
    id: art.id,
    c: art.position,
    n: normal,
    r: right,
    hw: (art.size[0] / 2 + BORDER) * 1.08 + 0.1,
    hh: (art.size[1] / 2 + BORDER) * 1.08 + 0.1,
  }
})

const _dir = new THREE.Vector3()
const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

function findGazedArtwork(origin, dir) {
  let best = null
  let bestScore = Infinity
  for (const t of GAZE_TARGETS) {
    const dn = dir.x * t.n[0] + dir.y * t.n[1] + dir.z * t.n[2]
    if (dn > -0.1) continue
    const dist =
      ((t.c[0] - origin.x) * t.n[0] + (t.c[1] - origin.y) * t.n[1] + (t.c[2] - origin.z) * t.n[2]) / dn
    if (dist < 0.3 || dist > GAZE_MAX_DISTANCE) continue
    const rx = origin.x + dir.x * dist - t.c[0]
    const ry = origin.y + dir.y * dist - t.c[1]
    const rz = origin.z + dir.z * dist - t.c[2]
    const a = rx * t.r[0] + rz * t.r[2]
    if (Math.abs(a) > t.hw || Math.abs(ry) > t.hh) continue
    const score = (a / t.hw) ** 2 + (ry / t.hh) ** 2
    if (score < bestScore) {
      bestScore = score
      best = t.id
    }
  }
  return best
}

export function VisitorRig() {
  const { camera, size } = useThree()
  const [, getKeys] = useKeyboardControls()
  const viewportRef = useRef(size)
  useEffect(() => {
    viewportRef.current = size
  }, [size])
  const {
    phase,
    activePanel,
    setActivePanel,
    setGazeId,
    navRequest,
    dismissedRef,
    panelHoverRef,
  } = useExperience()

  const ready = useRef(false)
  const pose = useRef({ x: 0, z: 0, yaw: 0, pitch: 0, y: 1.98 })
  const target = useRef({ x: 0, z: 0, yaw: 0, pitch: 0 })
  const navActive = useRef(false)
  const drag = useRef(null)
  const gaze = useRef({ id: null, lost: 0, dwell: 0, away: 0, grace: 0 })

  // Drag (mouse or touch) to look around the hall.
  useEffect(() => {
    if (phase !== 'inside') return undefined

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      if (e.target?.closest?.('button, a, input, textarea, select, [data-no-look]')) return
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const onMove = (e) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      d.x = e.clientX
      d.y = e.clientY
      if (dx === 0 && dy === 0) return
      navActive.current = false
      document.body.style.cursor = 'grabbing'
      const t = target.current
      t.yaw = clamp(t.yaw + dx * 0.0042, -MAX_YAW, MAX_YAW)
      t.pitch = clamp(t.pitch + dy * 0.0034, MIN_PITCH, MAX_PITCH)
    }
    const onUp = (e) => {
      if (drag.current && drag.current.id === e.pointerId) {
        drag.current = null
        document.body.style.cursor = 'default'
      }
    }

    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      drag.current = null
    }
  }, [phase])

  // Walk to and face an artwork when requested by the HUD, a hotkey, or a click.
  useEffect(() => {
    const art = ARTWORK_BY_ID[navRequest.id]
    if (!art || phase !== 'inside' || !ready.current) return
    const [sx, sz] = standingPointFor(art)
    // Aim a little off-centre (still on the painting) so it sits clear of the detail card:
    // shifted left beside the card on wide screens, shifted up above the sheet on phones.
    const { right } = artworkAxes(art)
    const portrait = viewportRef.current.width < viewportRef.current.height
    const sideShift = portrait ? 0 : Math.min(0.45, art.size[0] * 0.3)
    const dropShift = portrait ? Math.min(0.55, art.size[1] * 0.4) : 0
    const aimX = art.position[0] + right[0] * sideShift
    const aimY = art.position[1] - dropShift
    const aimZ = art.position[2] + right[2] * sideShift
    const dx = aimX - sx
    const dz = aimZ - sz
    const flat = Math.hypot(dx, dz) || 1
    const t = target.current
    t.x = sx
    t.z = sz
    t.yaw = clamp(Math.atan2(-dx, -dz), -MAX_YAW, MAX_YAW)
    t.pitch = clamp(Math.atan2(aimY - EYE_HEIGHT, flat), MIN_PITCH, MAX_PITCH)
    navActive.current = true
  }, [navRequest, phase])

  useFrame((_, delta) => {
    if (phase !== 'inside') {
      ready.current = false
      gaze.current.id = null
      return
    }
    const dt = Math.min(delta, 0.05)
    const p = pose.current
    const t = target.current

    if (!ready.current) {
      p.x = t.x = ARRIVAL_POSITION[0]
      p.z = t.z = ARRIVAL_POSITION[1]
      p.yaw = t.yaw = 0
      p.pitch = ARRIVAL_PITCH
      t.pitch = SETTLED_PITCH
      p.y = camera.position.y
      gaze.current.grace = ARRIVAL_GRACE
      ready.current = true
    }

    // Keyboard: W/S walk, A/D strafe, Q/E (or arrows) turn, Shift to hurry.
    const keys = getKeys()
    const turn = (keys.turnLeft ? 1 : 0) - (keys.turnRight ? 1 : 0)
    if (turn) {
      t.yaw = clamp(t.yaw + turn * 1.7 * dt, -MAX_YAW, MAX_YAW)
      navActive.current = false
    }
    const fwd = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0)
    const str = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
    if (fwd || str) {
      navActive.current = false
      const sy = Math.sin(p.yaw)
      const cy = Math.cos(p.yaw)
      let mx = -sy * fwd + cy * str
      let mz = -cy * fwd - sy * str
      const len = Math.hypot(mx, mz) || 1
      const speed = keys.sprint ? 4.4 : 2.5
      mx = (mx / len) * speed * dt
      mz = (mz / len) * speed * dt
      t.x = clamp(t.x + mx, WALK_BOUNDS.minX, WALK_BOUNDS.maxX)
      t.z = clamp(t.z + mz, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ)
    }

    p.x = damp(p.x, t.x, 4.5, dt)
    p.z = damp(p.z, t.z, 4.5, dt)
    p.yaw = damp(p.yaw, t.yaw, 8, dt)
    p.pitch = damp(p.pitch, t.pitch, 8, dt)
    p.y = damp(p.y, EYE_HEIGHT, 3.5, dt)

    if (
      navActive.current &&
      Math.abs(p.x - t.x) < 0.04 &&
      Math.abs(p.z - t.z) < 0.04 &&
      Math.abs(p.yaw - t.yaw) < 0.015 &&
      Math.abs(p.pitch - t.pitch) < 0.015
    ) {
      navActive.current = false
    }

    camera.position.set(p.x, p.y, p.z)
    camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')

    // Gaze: what is dead-centre in the visitor's view?
    camera.getWorldDirection(_dir)
    const looking = findGazedArtwork(camera.position, _dir)
    const g = gaze.current

    if (looking) {
      g.lost = 0
      if (looking !== g.id) {
        g.id = looking
        g.dwell = 0
        setGazeId(looking)
      }
    } else if (g.id) {
      g.lost += dt
      if (g.lost > 0.18) {
        g.id = null
        g.dwell = 0
        setGazeId(null)
      }
    }

    if (dismissedRef.current && g.id !== dismissedRef.current) dismissedRef.current = null

    const reading = panelHoverRef.current
    g.grace = Math.max(0, g.grace - dt)
    if (g.grace === 0 && g.id && g.id !== activePanel && g.id !== dismissedRef.current && !reading) {
      g.dwell += dt
      if (g.dwell >= GAZE_DWELL) {
        g.dwell = 0
        setActivePanel(g.id)
      }
    } else {
      g.dwell = 0
    }

    if (activePanel && g.id !== activePanel && !navActive.current && !reading) {
      g.away += dt
      if (g.away > GAZE_RELEASE) {
        g.away = 0
        setActivePanel(null)
      }
    } else {
      g.away = 0
    }
  })

  return null
}
