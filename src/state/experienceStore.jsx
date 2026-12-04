import { useCallback, useMemo, useState } from 'react'
import { ExperienceContext } from './experienceContext.js'

/** Provides shared scene phase, panel selection, mute state, and transition triggers. */
export function ExperienceProvider({ children }) {
  const [phase, setPhase] = useState('outside') // outside | transition | inside
  const [muted, setMuted] = useState(false)
  const [activePanel, setActivePanel] = useState(null) // projects | about | skills | contact | null
  const [enterRequestId, setEnterRequestId] = useState(0)
  const [exitRequestId, setExitRequestId] = useState(0)

  const requestEnter = useCallback(() => {
    setPhase((prev) => (prev === 'outside' ? 'transition' : prev))
    setEnterRequestId((n) => n + 1)
  }, [])

  const requestExit = useCallback(() => {
    setActivePanel(null)
    setPhase('outside')
    setExitRequestId((n) => n + 1)
  }, [])

  const value = useMemo(
    () => ({
      phase,
      setPhase,
      muted,
      setMuted,
      activePanel,
      setActivePanel,
      enterRequestId,
      exitRequestId,
      requestEnter,
      requestExit,
    }),
    [phase, muted, activePanel, enterRequestId, exitRequestId, requestEnter, requestExit],
  )

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  )
}
