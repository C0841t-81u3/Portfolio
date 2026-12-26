import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LOW_QUALITY, player } from '../game/runtime.js'

const POOL = LOW_QUALITY ? 5 : 8
const SKY_OUT = new THREE.Color('#9ea4d8')
const SKY_IN = new THREE.Color('#ffdcb8')
const GROUND_OUT = new THREE.Color('#6b4a34')
const GROUND_IN = new THREE.Color('#4a2c1e')

/**
 * A few real lights follow the visitor and take turns standing in for the
 * nearest torches, so the hall can be any length without slowing down.
 */
export default function Lights({ spots }) {
  const lights = useRef([])
  const slots = useRef(Array.from({ length: POOL }, () => ({ spot: null, weight: 0 })))
  const hemi = useRef()
  const sun = useRef()
  const sunTarget = useMemo(() => new THREE.Object3D(), [])
  const wanted = useRef(new Set())
  const timer = useRef(0)
  const { camera } = useThree()

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const indoor = THREE.MathUtils.smoothstep(-camera.position.z, -4, 3)
    if (hemi.current) {
      hemi.current.color.lerpColors(SKY_OUT, SKY_IN, indoor)
      hemi.current.groundColor.lerpColors(GROUND_OUT, GROUND_IN, indoor)
      hemi.current.intensity = THREE.MathUtils.lerp(1.15, 1.25, indoor)
    }
    if (sun.current) {
      // Low evening sun outside; a soft warm key from above and behind indoors.
      sun.current.intensity = THREE.MathUtils.lerp(3.1, 1.15, indoor)
      sun.current.position.set(player.x + THREE.MathUtils.lerp(-14, -3, indoor), 13, player.z + THREE.MathUtils.lerp(15, 7, indoor))
      sunTarget.position.set(player.x, 0, player.z - 3)
      sunTarget.updateMatrixWorld()
    }

    timer.current -= dt
    if (timer.current <= 0) {
      timer.current = 0.2
      const fz = player.z - 5
      wanted.current = new Set(
        spots
          .map((s) => [s, Math.hypot(s.pos[0] - player.x, s.pos[2] - fz) - s.distance * 0.25])
          .sort((a, b) => a[1] - b[1])
          .slice(0, POOL)
          .map((e) => e[0]),
      )
    }
    const taken = new Set(slots.current.map((s) => s.spot))
    slots.current.forEach((slot, i) => {
      const light = lights.current[i]
      if (!light) return
      const keep = slot.spot && wanted.current.has(slot.spot)
      slot.weight = THREE.MathUtils.clamp(slot.weight + (keep ? dt : -dt) * 3.5, 0, 1)
      if (!keep && slot.weight === 0) {
        const next = [...wanted.current].find((s) => !taken.has(s))
        if (next) {
          taken.add(next)
          slot.spot = next
          light.position.set(...next.pos)
          light.color.set(next.color)
          light.distance = next.distance
        }
      }
      const flicker = 1 + 0.07 * Math.sin(state.clock.elapsedTime * 11 + i * 2.1) * Math.sin(state.clock.elapsedTime * 5.3 + i)
      light.intensity = slot.spot ? slot.spot.intensity * slot.weight * flicker : 0
    })
  })

  return (
    <>
      <hemisphereLight ref={hemi} intensity={1} />
      <directionalLight
        ref={sun}
        target={sunTarget}
        color="#ffc592"
        castShadow={!LOW_QUALITY}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {Array.from({ length: POOL }, (_, i) => (
        <pointLight
          key={i}
          ref={(el) => {
            lights.current[i] = el
          }}
          intensity={0}
          decay={1.5}
        />
      ))}
    </>
  )
}
