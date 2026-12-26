import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Preload } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Suspense, useEffect, useState } from 'react'
import * as THREE from 'three'
import { LOW_QUALITY, player } from '../game/runtime.js'
import useInput from '../game/useInput.js'
import PlayerRig from './PlayerRig.jsx'
import World from './World.jsx'

const FOG_OUT = new THREE.Color('#5a3550')
const FOG_IN = new THREE.Color('#130b07')

function Atmosphere() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const { scene } = get()
    scene.fog = new THREE.Fog(FOG_OUT.clone(), 45, 200)
    scene.background = FOG_IN.clone()
    return () => {
      scene.fog = null
    }
  }, [get])

  useFrame(({ camera, scene }) => {
    const fog = scene.fog
    if (!fog) return
    const indoor = THREE.MathUtils.smoothstep(-camera.position.z, -6, 3)
    fog.color.lerpColors(FOG_OUT, FOG_IN, indoor)
    fog.near = THREE.MathUtils.lerp(48, 17, indoor)
    fog.far = THREE.MathUtils.lerp(210, 84, indoor)
    scene.environmentIntensity = THREE.MathUtils.lerp(0.55, 0.7, indoor)
    if (player.z < -1) scene.background.copy(fog.color)
  })

  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="ring" intensity={1.3} color="#ffd9a8" position={[0, 12, 8]} rotation-x={Math.PI / 2} scale={16} />
      <Lightformer form="rect" intensity={1.6} color="#ffbd77" position={[9, 4, -4]} rotation-y={-Math.PI / 2} scale={[14, 6, 1]} />
      <Lightformer form="rect" intensity={1.0} color="#8c8fd0" position={[-10, 5, 4]} rotation-y={Math.PI / 2} scale={[12, 6, 1]} />
      <Lightformer form="rect" intensity={0.8} color="#ffe6c2" position={[0, 3, 12]} rotation-y={Math.PI} scale={[10, 5, 1]} />
    </Environment>
  )
}

/** Canvas lettering needs the fonts to be in memory before it is drawn. */
function useFonts() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    const done = () => alive && setReady(true)
    const timeout = setTimeout(done, 4000)
    Promise.all([
      document.fonts.load('700 40px "Noto Serif Ethiopic"', 'ሰላም፩'),
      document.fonts.load('600 40px "Noto Serif Ethiopic"', 'ሰላም፩'),
      document.fonts.load('700 40px "Cinzel"', 'Abel'),
      document.fonts.load('600 40px "Cinzel"', 'Abel'),
    ]).then(done, done)
    return () => {
      alive = false
      clearTimeout(timeout)
    }
  }, [])
  return ready
}

export default function Experience() {
  useInput()
  const fontsReady = useFonts()

  return (
    <div className="absolute inset-0 touch-none select-none">
      <Canvas
        shadows={LOW_QUALITY ? false : 'soft'}
        dpr={LOW_QUALITY ? [1, 1.5] : [1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.08
        }}
        camera={{ position: [0, 5, 38], fov: 54, near: 0.1, far: 700 }}
      >
        <Suspense fallback={null}>
          <Atmosphere />
          {fontsReady ? (
            <>
              <World />
              <PlayerRig />
              <Preload all />
            </>
          ) : null}
        </Suspense>
        {LOW_QUALITY ? null : (
          <EffectComposer multisampling={4}>
            <Bloom intensity={0.45} luminanceThreshold={0.85} luminanceSmoothing={0.3} mipmapBlur />
            <Vignette offset={0.25} darkness={0.6} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  )
}
