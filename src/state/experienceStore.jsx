import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ExperienceContext } from './experienceContext.js'

/** Shared UI state: what is open, where the visitor is, and where they asked to go. */
export function ExperienceProvider({ children }) {
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [nearId, setNearId] = useState(null)
  const [chapter, setChapter] = useState(0)
  const [fading, setFading] = useState(false)
  // Walk-to requests from buttons, hotkeys, prompts and taps
  const [travel, setTravel] = useState({ type: null, id: null, n: 0 })
  const [ready, setReady] = useState(false)
  const activeRef = useRef(null)

  useEffect(() => {
    activeRef.current = activeId
  }, [activeId])

  const go = useCallback((type, id) => {
    setStarted(true)
    setTravel((t) => ({ type, id, n: t.n + 1 }))
  }, [])

  const openExhibit = useCallback(
    (id) => {
      setActiveId(id)
      go('exhibit', id)
    },
    [go],
  )

  const goChapter = useCallback(
    (index) => {
      setActiveId(null)
      go('chapter', index)
    },
    [go],
  )

  const close = useCallback(() => setActiveId(null), [])

  const value = useMemo(
    () => ({
      started,
      setStarted,
      muted,
      setMuted,
      activeId,
      activeRef,
      openExhibit,
      close,
      nearId,
      setNearId,
      chapter,
      setChapter,
      fading,
      setFading,
      travel,
      goChapter,
      go,
      ready,
      setReady,
    }),
    [started, muted, activeId, openExhibit, close, nearId, chapter, fading, travel, goChapter, go, ready],
  )

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
}
