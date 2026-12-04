import { createContext, useContext } from 'react'

export const ExperienceContext = createContext(null)

/** Access shared experience phase, audio mute, panel focus, and entry/exit triggers. */
export function useExperience() {
  const ctx = useContext(ExperienceContext)
  if (!ctx) throw new Error('useExperience must be used within ExperienceProvider')
  return ctx
}
