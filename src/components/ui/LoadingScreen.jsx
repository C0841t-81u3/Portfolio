import { useProgress } from '@react-three/drei'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { PROFILE } from '../../data/portfolioData.js'

export default function LoadingScreen() {
  const { active, progress, item, loaded, total } = useProgress()
  const [forceReady, setForceReady] = useState(false)

  // Safety timeout so the loader never stalls if cached assets resolve immediately
  useEffect(() => {
    const timer = setTimeout(() => setForceReady(true), 4500)
    return () => clearTimeout(timer)
  }, [])

  const ratioPct = total > 0 ? (loaded / total) * 100 : 0
  const rawPct = total > 0 ? Math.max(progress || 0, ratioPct) : forceReady ? 100 : 18
  const pct = Math.min(100, Math.max(0, rawPct))
  const visible = !forceReady && (active || (total > 0 && pct < 100))

  return (
    <AnimatePresence>
      {visible ? (
        <Motion.div
          className="pointer-events-auto absolute inset-0 z-50 grid place-items-center bg-[#090c14]/95 backdrop-blur-md"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
        >
          <div className="w-[min(480px,92vw)] rounded-2xl border border-stone-700/50 bg-[#0e121b] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#c8a464] uppercase">
                  {PROFILE.name}
                </div>
                <div className="mt-1 font-serif text-lg font-semibold text-stone-100">
                  Loading Cathedral Grounds
                </div>
                <div className="mt-1 text-xs text-stone-400">
                  {item ? item.split('/').at(-1) : 'Preparing stone masonry & shaders'}
                  {total > 0 ? ` • ${loaded}/${total}` : ''}
                </div>
              </div>
              <div className="font-mono text-xs font-medium tabular-nums text-stone-300">
                {pct.toFixed(0)}%
              </div>
            </div>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-stone-800">
              <Motion.div
                className="h-full rounded-full bg-[#c8a464]"
                initial={{ width: '0%' }}
                animate={{ width: `${pct}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              />
            </div>

            <div className="mt-4 text-[11px] text-stone-500">
              Scroll or use WASD to walk the courtyard, then click the oak gate to enter.
            </div>
          </div>
        </Motion.div>
      ) : null}
    </AnimatePresence>
  )
}
