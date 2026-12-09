# Abel Alemayehu — Interactive 3D Cathedral Portfolio

An interactive 3D developer portfolio built with **React 19**, **Vite 8**, **Three.js**, **React Three Fiber**, **Drei**, **Postprocessing**, **GSAP**, **Framer Motion**, **Howler.js**, and **Tailwind CSS v4**.

Visitors approach a moonlit Gothic cathedral (`public/model.glb`) across a textured cobblestone courtyard via scroll or WASD movement, open the double oak-and-iron cathedral gates, and step into a dark marble and limestone **Grand Sanctuary** housing four bespoke interactive 3D engineering artifacts (**Projects**, **About**, **Skills**, and **Contact**).

## Features

- **Textured Gothic Cathedral & Courtyard (`OutsideScene.jsx`)**: Custom seamless PBR textures (`stone_wall`, `dark_stone`, `slate_roof`, `cobblestone`, `oak_wood`, `wrought_iron`, `aged_brass`, `stained_glass`, and `moon_albedo`) with world-scale tangent-aligned UV projection on `model.glb`, flanked by procedural GLSL volumetric fire braziers and wall torches (`RealisticFire.jsx`) with glowing charcoal ember beds, rising sparks, smoke wisps, and flickering firelight.
- **Seamless Threshold Transition (`Experience.jsx`)**: Unified `ACESFilmicToneMapping` exposure, fog, and background interpolation across exterior and interior realms, with offline procedural IBL (`<Lightformer>`).
- **Grand Sanctuary (`InsideScene.jsx`)**: Honed Nero Marquina marble floor with inlaid brass compass rings, leaded stained-glass rose window with wrought-iron tracery, flickering wall torch sconces, and four purpose-built 3D artifacts on stepped stone-and-marble pedestals: a live-updating rectangular `0`/`1` binary matrix plate (**Projects**), an illuminated oak-and-parchment engineer codex (**About**), a gold-traced silicon processor module (**Skills**), and a pulsing brass telegraph dispatch terminal (**Contact**).
- **Pinned Solo Portfolio Showcase (`PortfolioOverlay.jsx` & `portfolioData.js`)**:
  - **Projects (Pinned on `@C0841t-81u3`)**: Neutrino ADAS, Asterisk, Irige Game Engine, jovani-Card (AegisCard v2.0), Wraith Run, and SpringForge.
  - **About**, **Skills**, and **Contact** panels with keyboard shortcuts (`1`–`4`, `Esc`), direct GitHub/LinkedIn/X/Email links, and a quick-note clipboard/email composer.
- **Pipe Organ Spatial Soundscape (`public/audio/` & `useAudio.js`)**: Courtyard night wind and stone-muffled cathedral pipe organ crossfading into a full stereo Gothic pipe organ chorale inside the Sanctuary (with bronze bell resolution chime and heavy oak gate foley), strictly gated to pause/suspend whenever you leave the browser tab (`visibilitychange` / `pagehide` / `freeze`).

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

### Production Build, Lint & Vercel Deployment

```bash
npm run lint
npm run build
npm run preview
```

Configured for zero-config **Vercel** static Vite deployment via `vercel.json` (SPA rewrite + immutable caching for `/assets/`, `/textures/`, `/audio/`, and `/model.glb`).
