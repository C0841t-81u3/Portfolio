import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ExperienceContext } from './experienceContext.js'

/** Provides shared scene phase, gallery focus, mute state, and transition triggers. */
export function ExperienceProvider({ children }) {
  const [phase, setPhase] = useState('outside') // outside | transition | inside
  const [muted, setMuted] = useState(false)
  // Id of the artwork whose detail card is open (a project id, or about | skills | contact)
  const [activePanel, setActivePanelState] = useState(null)
  // Id of the artwork currently centred in the visitor's view
  const [gazeId, setGazeIdState] = useState(null)
  // Mirrors dismissedRef for the UI so the reticle can stop its fill ring after a manual close
  const [dismissedId, setDismissedId] = useState(null)
  // Walk-to requests from the HUD, hotkeys, or clicking a painting
  const [navRequest, setNavRequest] = useState({ id: null, n: 0 })
  const [enterRequestId, setEnterRequestId] = useState(0)
  const [exitRequestId, setExitRequestId] = useState(0)

  const activeRef = useRef(null)
  /** Artwork the visitor closed by hand; it won't re-open until the view leaves it. */
  const dismissedRef = useRef(null)
  /** True while the pointer rests on the detail card so it never closes under the reader. */
  const panelHoverRef = useRef(false)

  useEffect(() => {
    activeRef.current = activePanel
  }, [activePanel])

  useEffect(() => {
    document.body.dataset.phase = phase
    return () => {
      delete document.body.dataset.phase
    }
  }, [phase])

  const setActivePanel = useCallback((next) => {
    setActivePanelState(next)
    if (next) {
      dismissedRef.current = null
      setDismissedId(null)
    } else {
      panelHoverRef.current = false
    }
  }, [])

  /** Gaze changes also clear any manual-dismiss memory, so a fresh look can open a card again. */
  const setGazeId = useCallback((id) => {
    setGazeIdState(id)
    setDismissedId(null)
  }, [])

  const dismissPanel = useCallback(() => {
    dismissedRef.current = activeRef.current
    setDismissedId(activeRef.current)
    panelHoverRef.current = false
    setActivePanelState(null)
  }, [])

  /**
   * Turn and walk the visitor to an artwork and open its card.
   * With `toggle`, asking for the artwork that is already open closes it instead.
   */
  const visitArtwork = useCallback(
    (id, { toggle = false } = {}) => {
      if (activeRef.current === id) {
        if (toggle) dismissPanel()
        return
      }
      setNavRequest((r) => ({ id, n: r.n + 1 }))
      setActivePanel(id)
    },
    [dismissPanel, setActivePanel],
  )

  const requestEnter = useCallback(() => {
    setPhase((prev) => (prev === 'outside' ? 'transition' : prev))
    setEnterRequestId((n) => n + 1)
  }, [])

  const requestExit = useCallback(() => {
    setActivePanel(null)
    setGazeId(null)
    dismissedRef.current = null
    setPhase('outside')
    setExitRequestId((n) => n + 1)
  }, [setActivePanel, setGazeId])

  const value = useMemo(
    () => ({
      phase,
      setPhase,
      muted,
      setMuted,
      activePanel,
      setActivePanel,
      dismissPanel,
      visitArtwork,
      gazeId,
      setGazeId,
      dismissedId,
      navRequest,
      dismissedRef,
      panelHoverRef,
      enterRequestId,
      exitRequestId,
      requestEnter,
      requestExit,
    }),
    [
      phase,
      muted,
      activePanel,
      setActivePanel,
      dismissPanel,
      visitArtwork,
      gazeId,
      setGazeId,
      dismissedId,
      navRequest,
      enterRequestId,
      exitRequestId,
      requestEnter,
      requestExit,
    ],
  )

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
}
