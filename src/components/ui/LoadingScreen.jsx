import { useProgress } from '@react-three/drei'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { PROFILE } from '../../data/portfolioData.js'
import { useExperience } from '../../state/experienceContext.js'

export default function LoadingScreen() {
  const { ready } = useExperience()
  const { loaded, total } = useProgress()
  const pct = ready ? 100 : total > 0 ? Math.min(96, (loaded / total) * 96) : 4

  return (
    <AnimatePresence>
      {ready ? null : (
        <Motion.div
          data-no-look
          className="absolute inset-0 z-50 grid place-items-center bg-[#120b07]"
          exit={{ opacity: 0, transition: { duration: 0.7 } }}
        >
          <div className="w-[min(420px,86vw)] text-center">
            <div className="ethiopic text-3xl text-[#e2b35a]">እንኳን ደህና መጡ</div>
            <div className="mt-3 font-serif text-xl font-semibold tracking-wide text-stone-100">
              {PROFILE.name}
            </div>
            <div className="tibeb mx-auto mt-5 h-2.5 w-full" />
            <div
              className="mt-6 h-1 overflow-hidden rounded-full bg-stone-800"
              role="progressbar"
              aria-valuenow={Math.round(pct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-[#d8a74e] transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-3 font-mono text-[11px] tracking-wider text-stone-400 uppercase">
              Raising the castle stones · {Math.round(pct)}%
            </div>
          </div>
        </Motion.div>
      )}
    </AnimatePresence>
  )
}
