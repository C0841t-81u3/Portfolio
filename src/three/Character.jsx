import { useImperativeHandle, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { LOW_QUALITY } from '../game/runtime.js'
import { shadowTexture } from './art.js'

/* The visitor: a Mixamo character with idle, walk, run and bow clips, compressed for the web. */
const MODEL = LOW_QUALITY ? '/models/visitor-sm.glb' : '/models/visitor.glb'

// Ground speed (metres per second) each looping gait was animated for.
const WALK_STRIDE = 1.6
const RUN_STRIDE = 2.83
// Where the run clip is in its step when the walk clip is at zero, so blends do not scissor.
const RUN_OFFSET = -0.05

const { clamp, damp, smoothstep, euclideanModulo } = THREE.MathUtils

function rig({ scene, animations }) {
  scene.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = true
    o.frustumCulled = false // the bind-pose bounds do not follow the skeleton
    if (/hair/i.test(o.material.name)) {
      // soft strands: blend the edges rather than cutting them out hard
      Object.assign(o.material, { transparent: true, alphaTest: 0.04, depthWrite: true })
    }
  })

  const mixer = new THREE.AnimationMixer(scene)
  const action = (name) => {
    const a = mixer.clipAction(animations.find((c) => c.name === name))
    a.play()
    a.setEffectiveWeight(name === 'idle' ? 1 : 0)
    return a
  }
  const idle = action('idle')
  const walk = action('walk')
  const run = action('run')
  const bow = action('bow')
  // The two gaits are positioned by hand so their footfalls stay together.
  walk.timeScale = 0
  run.timeScale = 0
  bow.setLoop(THREE.LoopOnce, 1)
  bow.clampWhenFinished = true

  let moving = 0
  let running = 0
  let bowing = 0
  let wasBowing = false
  let phase = 0

  function update(dt, speed, _t, bowNow) {
    if (bowNow && !wasBowing) bow.reset().play()
    wasBowing = bowNow

    moving = damp(moving, smoothstep(speed, 0.08, 0.8), 10, dt)
    running = damp(running, smoothstep(speed, 2.5, 3.9), 8, dt)
    bowing = damp(bowing, bowNow ? 1 : 0, 7, dt)

    idle.setEffectiveWeight((1 - moving) * (1 - bowing))
    walk.setEffectiveWeight(moving * (1 - running) * (1 - bowing))
    run.setEffectiveWeight(moving * running * (1 - bowing))
    bow.setEffectiveWeight(bowing)

    // Steps per second follow the ground speed, so the feet do not skate.
    const walkRate = clamp(speed / WALK_STRIDE, 0.6, 1.6) / walk.getClip().duration
    const runRate = clamp(speed / RUN_STRIDE, 0.8, 1.65) / run.getClip().duration
    phase = euclideanModulo(phase + dt * THREE.MathUtils.lerp(walkRate, runRate, running), 1)
    walk.time = phase * walk.getClip().duration
    run.time = euclideanModulo(phase + RUN_OFFSET, 1) * run.getClip().duration

    mixer.update(dt)
  }

  return { root: scene, update }
}

export default function Character({ ref }) {
  const gltf = useGLTF(MODEL, false)
  const character = useMemo(() => rig(gltf), [gltf])
  const shadow = useMemo(() => shadowTexture(), [])
  const groupRef = useRef(null)
  useImperativeHandle(
    ref,
    () => ({
      get group() {
        return groupRef.current
      },
      update: character.update,
    }),
    [character],
  )

  return (
    <group ref={groupRef}>
      <primitive object={character.root} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.045} renderOrder={1}>
        <planeGeometry args={[0.8, 0.8]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </group>
  )
}

useGLTF.preload(MODEL, false)
