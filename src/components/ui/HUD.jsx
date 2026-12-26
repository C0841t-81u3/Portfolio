import { useEffect, useRef } from 'react'
import { CHAPTERS, EXHIBIT_BY_ID } from '../../game/layout.js'
import { isTouchDevice } from '../../game/runtime.js'
import { PROFILE } from '../../data/portfolioData.js'
import { useExperience } from '../../state/experienceContext.js'
import Joystick from './TouchControls.jsx'

const chip =
  'pointer-events-auto rounded-lg border border-[#d8a74e]/30 bg-[#140d08]/78 backdrop-blur-md'
const gold =
  'cursor-pointer rounded-lg border border-[#d8a74e] bg-gradient-to-b from-[#e8bf6c] to-[#b98a35] px-5 py-2.5 text-sm font-semibold text-[#22140a] shadow-[0_8px_28px_rgba(0,0,0,0.5)] transition hover:brightness-110'
const plain =
  'cursor-pointer rounded-lg border border-stone-500/50 bg-[#140d08]/80 px-4 py-2.5 text-sm font-medium text-stone-100 backdrop-blur-md transition hover:border-[#d8a74e]'

function Title() {
  const { go, goChapter, openExhibit } = useExperience()
  const touch = isTouchDevice()
  return (
    <div className="mx-auto mt-auto w-full max-w-2xl pb-2 text-center">
      <div className="ethiopic text-lg text-[#f0cd86] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
        እንኳን ደህና መጡ
      </div>
      <h1 className="mt-1 font-serif text-4xl font-bold tracking-wide text-stone-50 drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-6xl">
        {PROFILE.name}
      </h1>
      <p className="mt-2 text-sm font-medium text-stone-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-base">
        {PROFILE.role}
      </p>
      <p className="mt-0.5 font-mono text-xs text-[#f0cd86] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
        The N0t W0rk!ng Kingdom · @{PROFILE.handle}
      </p>
      <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-3">
        <button type="button" className={gold} onClick={() => go('enter')}>
          Walk into the castle
        </button>
        <button type="button" className={plain} onClick={() => openExhibit('about')}>
          Guided tour
        </button>
        <button type="button" className={plain} onClick={() => goChapter(3)}>
          Projects
        </button>
        <a className={plain} href={PROFILE.links.githubPrimary} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </div>
      <p className="mx-auto mt-3 w-fit rounded-md bg-[#140d08]/65 px-3 py-1 text-xs text-stone-200">
        {touch
          ? 'Thumb stick to walk · swipe to look · tap the floor or a picture to go there'
          : 'WASD or arrows to walk · Shift to run · drag to look · scroll to travel · E to read'}
      </p>
    </div>
  )
}

function ChapterRail() {
  const { chapter, goChapter } = useExperience()
  const scroller = useRef(null)
  useEffect(() => {
    const box = scroller.current
    const el = box?.children[chapter]
    if (el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [chapter])

  return (
    <nav aria-label="Chapters of the castle" data-no-look className={`${chip} max-w-full p-1`}>
      <div ref={scroller} className="hide-scrollbar relative flex gap-1 overflow-x-auto">
        {CHAPTERS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={(e) => {
              e.currentTarget.blur()
              goChapter(i)
            }}
            aria-current={chapter === i ? 'step' : undefined}
            className={`shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
              chapter === i ? 'bg-[#d8a74e] text-[#22140a]' : 'text-stone-200 hover:bg-white/10'
            }`}
          >
            {c.num ? <span className="ethiopic mr-1.5">{c.num}</span> : null}
            {c.title}
          </button>
        ))}
      </div>
    </nav>
  )
}

function Prompt() {
  const { nearId, activeId, openExhibit } = useExperience()
  const exhibit = EXHIBIT_BY_ID[nearId]
  if (!exhibit || activeId) return null
  const verb = exhibit.kind === 'contact' ? 'Bow and petition' : 'Read'
  return (
    <button type="button" className={`${gold} pointer-events-auto max-w-[62vw] text-left sm:max-w-md`} onClick={() => openExhibit(exhibit.id)}>
      <span className="block text-[10px] tracking-[0.14em] uppercase opacity-70">
        {verb}
        {isTouchDevice() ? '' : ' · press E'}
      </span>
      <span className="block truncate">{exhibit.title}</span>
    </button>
  )
}

export default function HUD() {
  const { started, ready, muted, setMuted, chapter, activeId, fading } = useExperience()
  const touch = isTouchDevice()
  const here = CHAPTERS[chapter]

  if (!ready) return null

  return (
    <>
      <div
        className={`pointer-events-none absolute inset-0 z-20 bg-[#0d0805] transition-opacity duration-300 ${fading ? 'opacity-100' : 'opacity-0'}`}
      />
      {started ? null : (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-3/5 bg-gradient-to-t from-[#0d0805]/90 via-[#0d0805]/60 to-transparent" />
      )}
      <div className="safe-area pointer-events-none absolute inset-0 z-30 flex flex-col">
        <header className="flex items-start justify-between gap-3">
          <div className={`${chip} px-3.5 py-2`}>
            <div className="font-serif text-sm font-semibold tracking-wide text-stone-50">{PROFILE.name}</div>
            <div className="mt-0.5 text-[11px] text-[#e8c277]" aria-live="polite">
              {here.num ? <span className="ethiopic">{here.num} </span> : null}
              {here.title} · <span className="ethiopic">{here.am}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur()
              setMuted(!muted)
            }}
            aria-pressed={!muted}
            className={`${chip} cursor-pointer px-3 py-2 font-mono text-[11px] text-stone-200`}
          >
            {muted ? 'Sound off' : 'Sound on'}
          </button>
        </header>

        {!started ? (
          <Title />
        ) : (
          <div className="mt-auto flex flex-col items-center gap-3">
            {touch ? (
              <div className={`flex w-full items-end justify-between gap-3 ${activeId ? 'hidden' : ''}`}>
                <Joystick />
                <Prompt />
              </div>
            ) : (
              <Prompt />
            )}
            {activeId ? null : <ChapterRail />}
          </div>
        )}
      </div>
    </>
  )
}
