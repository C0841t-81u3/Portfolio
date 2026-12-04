# Abel Alemayehu — Interactive 3D Cathedral Portfolio

An interactive 3D developer portfolio built with **React 19**, **Vite 8**, **Three.js**, **React Three Fiber**, **Drei**, **Postprocessing**, **GSAP**, **Framer Motion**, **Howler.js**, and **Tailwind CSS v4**.

Visitors approach a moonlit Gothic cathedral (`public/model.glb`) across a textured cobblestone courtyard via scroll or WASD movement, open the double oak-and-iron cathedral gates, and step into a dark marble and limestone **Grand Sanctuary** housing four bespoke interactive 3D engineering artifacts (**Projects**, **About**, **Skills**, and **Contact**).

## Features

- **Textured Gothic Cathedral & Courtyard (`OutsideScene.jsx`)**: Custom seamless PBR textures (`stone_wall`, `dark_stone`, `slate_roof`, `cobblestone`, `oak_wood`, `wrought_iron`, `aged_brass`, `stained_glass`, and `moon_albedo`) with world-scale tangent-aligned UV projection on `model.glb` so stone masonry and roof shingles never stretch across non-uniform meshes.
- **Seamless Threshold Transition (`Experience.jsx`)**: Unified `ACESFilmicToneMapping` exposure, fog, and background interpolation across exterior and interior realms, with offline procedural IBL (`<Lightformer>`).
- **Grand Sanctuary (`InsideScene.jsx`)**: Honed Nero Marquina marble floor with inlaid brass compass rings, leaded stained-glass rose window with wrought-iron tracery, and four custom 3D artifacts (Armillary Orrery, Brass-Bound Codex, Interlocking Planetary Gears, and Beacon Lantern) on stepped stone-and-marble pedestals.
- **Full Portfolio Showcase (`PortfolioOverlay.jsx` & `portfolioData.js`)**:
  - **Projects**: Neutrino ADAS & Asterisk, Irige Game Engine, SkyTrace, Knights-Agent, jovani-Card & Security/RE Suite, and ITAS / SmartHCM / PlayLy.
  - **About**, **Skills**, and **Contact** panels with keyboard shortcuts (`1`–`4`, `Esc`), direct GitHub/LinkedIn/X/Email links, and a quick-note clipboard/email composer.
- **Tab-Aware Spatial Soundscape (`public/audio/` & `useAudio.js`)**: Autoplay-safe ambient wind, cathedral night drone, gate creak, entry chime, and sanctuary pad that automatically mute, pause, and suspend the Web Audio context whenever you switch away from the browser tab (`visibilitychange` / `pagehide` / `freeze`) and resume cleanly when returning.

## Controls

| Input | Action |
| --- | --- |
| **Scroll** or **W A S D / Arrow Keys** | Walk the courtyard (`Shift` to sprint) |
| **Click Gate** or **Enter the Cathedral** | Unlatch the oak-and-iron gates and glide inside |
| **Click Pedestal** or **Keys `1`–`4`** | Open Projects, About, Skills, or Contact |
| **`Esc`** | Close active portfolio panel |
| **Exit** (top-right inside) | Return to the exterior courtyard |

## Getting Started

```bash
npm install
npm run dev
```

### Production Build & Lint

```bash
npm run lint
npm run build
npm run preview
```
