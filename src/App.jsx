import Experience from './three/Experience.jsx'
import HUD from './components/ui/HUD.jsx'
import LoadingScreen from './components/ui/LoadingScreen.jsx'
import PortfolioOverlay from './components/ui/PortfolioOverlay.jsx'
import SceneError from './components/ui/SceneError.jsx'
import { ExperienceProvider } from './state/experienceStore.jsx'

function App() {
  return (
    <ExperienceProvider>
      <div className="relative h-dvh w-full overflow-hidden bg-[#120b07] text-white">
        <SceneError>
          <Experience />
          <LoadingScreen />
          <HUD />
          <PortfolioOverlay />
        </SceneError>
      </div>
    </ExperienceProvider>
  )
}

export default App
