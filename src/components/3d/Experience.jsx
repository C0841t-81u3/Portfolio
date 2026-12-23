import { Canvas, useFrame } from '@react-three/fiber'
import {
  AdaptiveDpr,
  AdaptiveEvents,
  Environment,
  KeyboardControls,
  Lightformer,
  Preload,
  ScrollControls,
  useScroll,
} from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import OutsideScene from '../../scenes/OutsideScene.jsx'
import InsideScene from '../../scenes/InsideScene.jsx'
import { ARTWORKS, ARTWORK_BY_ID, GAZE_DWELL } from '../../data/galleryLayout.js'
import { PROFILE } from '../../data/portfolioData.js'
import { useExperience } from '../../state/experienceContext.js'

const OUTSIDE_BG = new THREE.Color('#0b0f19')
const INSIDE_BG = new THREE.Color('#19130d')
const OUTSIDE_FOG = new THREE.Color('#101523')
const INSIDE_FOG = new THREE.Color('#241c13')

function SceneAtmosphere({ transitionRef, glRef }) {
  const scroll = useScroll()
  const { phase } = useExperience()
  const bgRef = useRef()
  const fogRef = useRef()

  useFrame(() => {
    const k = THREE.MathUtils.clamp(transitionRef.current, 0, 1)
    const s = phase === 'outside' ? THREE.MathUtils.clamp(scroll?.offset ?? 0, 0, 1) : 1
    const reveal = THREE.MathUtils.smootherstep(s, 0.0, 1.0)

    if (glRef.current) {
      const outsideExposure = THREE.MathUtils.lerp(0.84, 1.04, reveal)
      glRef.current.toneMappingExposure = THREE.MathUtils.lerp(outsideExposure, 1.12, k)
    }

    if (bgRef.current) {
      bgRef.current.lerpColors(OUTSIDE_BG, INSIDE_BG, k)
    }

    if (fogRef.current) {
      fogRef.current.color.lerpColors(OUTSIDE_FOG, INSIDE_FOG, k)
      const nearOut = THREE.MathUtils.lerp(12, 14, reveal)
      const farOut = THREE.MathUtils.lerp(56, 66, reveal)
      fogRef.current.near = THREE.MathUtils.lerp(nearOut, 7.5, k)
      fogRef.current.far = THREE.MathUtils.lerp(farOut, 30, k)
    }
  })

  return (
    <>
      <color ref={bgRef} attach="background" args={['#0b0f19']} />
      <fog ref={fogRef} attach="fog" args={['#101523', 12, 58]} />
      {/* Offline IBL reflections for stone, aged brass, wrought iron, and marble */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.35}
          color="#c8d6ee"
          position={[0, 14, 10]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#f5d29c"
          position={[8, 6, -6]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[12, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#7892c4"
          position={[-10, 5, 4]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[10, 6, 1]}
        />
      </Environment>
    </>
  )
}

function ExperienceCanvas() {
  const transitionRef = useRef(0) // 0 = outside, 1 = inside
  const glRef = useRef(null)

  const glConfig = useMemo(
    () => ({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    }),
    [],
  )

  return (
    <KeyboardControls
      map={[
        { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
        { name: 'backward', keys: ['KeyS', 'ArrowDown'] },
        { name: 'left', keys: ['KeyA'] },
        { name: 'right', keys: ['KeyD'] },
        { name: 'turnLeft', keys: ['KeyQ', 'ArrowLeft'] },
        { name: 'turnRight', keys: ['KeyE', 'ArrowRight'] },
        { name: 'sprint', keys: ['ShiftLeft', 'ShiftRight'] },
      ]}
    >
      <div className="hide-scrollbars absolute inset-0">
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={glConfig}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 0.88
            glRef.current = gl
          }}
          camera={{ position: [0.6, 4.1, 25.5], fov: 54, near: 0.1, far: 180 }}
          className="h-full w-full"
        >
          <ScrollControls pages={2} damping={0.22} distance={1}>
            <SceneAtmosphere transitionRef={transitionRef} glRef={glRef} />
            <Suspense fallback={null}>
              <OutsideScene transitionRef={transitionRef} />
            </Suspense>
          </ScrollControls>
          <Suspense fallback={null}>
            <InsideScene transitionRef={transitionRef} />
            <Preload all />
          </Suspense>

          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.18}
              luminanceThreshold={0.88}
              luminanceSmoothing={0.85}
              mipmapBlur
            />
            <Vignette offset={0.26} darkness={0.56} eskil={false} />
          </EffectComposer>

          <AdaptiveDpr pixelated />
          <AdaptiveEvents />
        </Canvas>
      </div>
    </KeyboardControls>
  )
}

function GazeReticle() {
  const { phase, gazeId, activePanel, dismissedId } = useExperience()
  if (phase !== 'inside') return null

  const art = gazeId ? ARTWORK_BY_ID[gazeId] : null
  const open = !!art && gazeId === activePanel
  const filling = !!art && !open && gazeId !== dismissedId

  return (
    <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
      <div className="relative h-14 w-14">
        <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
          <circle
            cx="28"
            cy="28"
            r="22"
            fill="none"
            stroke="rgba(244,234,214,0.28)"
            strokeWidth="1.5"
            className={`transition-opacity duration-300 ${art ? 'opacity-100' : 'opacity-0'}`}
          />
          {art ? (
            <circle
              key={`${gazeId}-${filling}`}
              cx="28"
              cy="28"
              r="22"
              fill="none"
              stroke={art.accent}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="138.2"
              strokeDashoffset={open ? 0 : 138.2}
              style={
                filling ? { animation: `gaze-fill ${GAZE_DWELL}s linear forwards` } : undefined
              }
            />
          ) : null}
        </svg>
        <span
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 transition-all duration-200 ${
            art ? 'h-2 w-2 bg-[#f0dab0]' : 'h-1.5 w-1.5 bg-stone-200/55'
          }`}
        />
      </div>
      <div
        className={`absolute top-[calc(50%+44px)] rounded-md border border-stone-600/40 bg-[#0d1017]/75 px-3 py-1 text-center backdrop-blur-md transition-opacity duration-200 ${
          art && !open ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="font-serif text-sm text-stone-100">{art?.label}</div>
        <div className="font-mono text-[10px] tracking-wider text-stone-400 uppercase">
          {art?.subtitle}
        </div>
      </div>
    </div>
  )
}

function HUD() {
  const {
    phase,
    muted,
    setMuted,
    activePanel,
    dismissPanel,
    visitArtwork,
    requestEnter,
    requestExit,
  } = useExperience()

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (e.key === 'Escape' && activePanel) {
        dismissPanel()
        return
      }
      if (phase === 'inside') {
        const match = ARTWORKS.find((a) => a.shortcut === e.key)
        if (match) visitArtwork(match.id, { toggle: true })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, activePanel, dismissPanel, visitArtwork])

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-2.5 rounded-lg border border-stone-700/50 bg-[#0d1017]/80 px-3.5 py-1.5 text-xs font-medium text-stone-200 backdrop-blur-md">
            <span
              className={`h-1.5 w-1.5 rotate-45 ${
                phase === 'inside'
                  ? 'bg-[#d4a656]'
                  : phase === 'transition'
                    ? 'bg-stone-300'
                    : 'bg-[#8ea5cc]'
              }`}
            />
            <span className="font-serif tracking-wide text-stone-100">
              {PROFILE.name}
            </span>
            <span className="hidden text-stone-600 sm:inline">|</span>
            <span className="hidden font-mono text-[11px] text-stone-400 sm:inline">
              {phase === 'outside'
                ? 'Courtyard'
                : phase === 'transition'
                  ? 'Gatehouse'
                  : 'Sanctuary'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMuted(!muted)}
            className="cursor-pointer rounded-lg border border-stone-700/50 bg-[#0d1017]/80 px-3 py-1.5 font-mono text-[11px] font-medium text-stone-300 backdrop-blur-md transition hover:border-stone-500 hover:text-stone-100"
          >
            {muted ? 'Audio: Muted' : 'Audio: On'}
          </button>
        </div>

        {/* Inside Quick Navigation */}
        {phase === 'inside' ? (
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-lg border border-stone-700/50 bg-[#0d1017]/80 p-1 backdrop-blur-md">
              <span className="hidden px-2 font-mono text-[10px] tracking-wider text-stone-500 uppercase sm:inline">
                Projects
              </span>
              {ARTWORKS.filter((a) => a.kind === 'project').map((art) => {
                const selected = activePanel === art.id
                return (
                  <button
                    key={art.id}
                    type="button"
                    title={art.label}
                    aria-label={`Go to ${art.label}`}
                    onClick={() => visitArtwork(art.id, { toggle: true })}
                    className={`h-6 w-6 cursor-pointer rounded-md border font-mono text-[11px] font-medium transition sm:h-7 sm:w-7 ${
                      selected
                        ? 'border-[#c8a464]/65 bg-[#1b1610] text-[#ebd4a4]'
                        : 'border-transparent text-stone-300 hover:border-stone-600 hover:text-stone-100'
                    }`}
                  >
                    {art.shortcut}
                  </button>
                )
              })}
            </div>
            {ARTWORKS.filter((a) => a.kind !== 'project').map((art) => {
              const selected = activePanel === art.id
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => visitArtwork(art.id, { toggle: true })}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium backdrop-blur-md transition sm:px-3 sm:py-1.5 ${
                    selected
                      ? 'border-[#c8a464]/65 bg-[#1b1610]/90 text-[#ebd4a4]'
                      : 'border-stone-700/50 bg-[#0d1017]/80 text-stone-300 hover:border-stone-500 hover:text-stone-100'
                  }`}
                >
                  {art.label}
                  <span className="ml-1.5 hidden font-mono text-[10px] text-stone-500 sm:inline">
                    [{art.shortcut}]
                  </span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={requestExit}
              className="cursor-pointer rounded-lg border border-stone-700/50 bg-stone-900/75 px-2.5 py-1 font-mono text-[11px] font-medium text-stone-300 backdrop-blur-md transition hover:border-stone-500 hover:text-stone-100 sm:px-3 sm:py-1.5"
            >
              Exit
            </button>
          </div>
        ) : null}
      </div>

      {/* Outside Title Overlay */}
      {phase === 'outside' ? (
        <div className="mx-auto mt-auto mb-5 max-w-xl text-center">
          <div className="mx-auto mb-3 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#c8a464]/45" />
            <span className="font-mono text-[11px] font-medium tracking-[0.22em] text-[#c8a464] uppercase">
              @{PROFILE.handle}
            </span>
            <span className="h-px w-8 bg-[#c8a464]/45" />
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-wide text-stone-100 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl">
            {PROFILE.name}
          </h1>
          <p className="mt-2 text-sm text-stone-300/90 drop-shadow sm:text-base">
            {PROFILE.role}
          </p>
          <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={requestEnter}
              className="cursor-pointer rounded-lg border border-[#c8a464]/65 bg-[#19140e]/92 px-6 py-2.5 text-sm font-medium tracking-wide text-[#f0dab0] shadow-[0_8px_28px_rgba(0,0,0,0.6)] backdrop-blur-md transition hover:border-[#c8a464] hover:bg-[#241c13]"
            >
              Enter the Cathedral
            </button>
            <a
              href={PROFILE.links.githubPrimary}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-stone-700/60 bg-[#0d1017]/85 px-5 py-2.5 text-sm font-medium text-stone-200 backdrop-blur-md transition hover:border-stone-500 hover:bg-stone-900"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      ) : null}

      {/* Bottom Controls Strip */}
      <div className={`mx-auto w-[min(680px,94vw)] ${phase === 'inside' && activePanel ? 'max-sm:hidden' : ''}`}>
        <div className="rounded-xl border border-stone-800/80 bg-[#0d1017]/78 px-4 py-2.5 backdrop-blur-md">
          {phase === 'outside' ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
              <div className="font-medium text-stone-200">
                Scroll or WASD to approach • Shift to sprint
              </div>
              <div>
                Click the oak gate or “Enter the Cathedral”
              </div>
            </div>
          ) : phase === 'transition' ? (
            <div className="text-center font-mono text-xs text-[#d8b470]">
              Unlatching the sanctuary gates...
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
              <div className="font-medium text-[#e6cca0]">
                <span className="sm:hidden">Drag to look • tap or gaze at a painting</span>
                <span className="hidden sm:inline">
                  Drag to look • WASD to walk • hold your gaze on a painting to open it
                </span>
              </div>
              <div className="hidden font-mono text-[11px] text-stone-500 sm:block">
                Q/E turn • 1–9 jump to a piece • Esc closes
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Experience() {
  return (
    <>
      <ExperienceCanvas />
      <GazeReticle />
      <HUD />
    </>
  )
}
