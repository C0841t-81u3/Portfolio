import { createContext, useContext } from 'react'

export const ExperienceContext = createContext(null)

/** Access the shared experience state. */
export function useExperience() {
  const ctx = useContext(ExperienceContext)
  if (!ctx) throw new Error('useExperience must be used within ExperienceProvider')
  return ctx
}
