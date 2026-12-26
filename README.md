# Abel Alemayehu — The N0t W0rk!ng Kingdom

A walkable 3D portfolio. A visitor crosses the courtyard of a Gondar-style castle, goes through the gate, and follows one long hall through every chapter of the portfolio to the throne.

Built with React 19, Vite 8, Three.js, React Three Fiber, Postprocessing, Framer Motion, Howler and Tailwind CSS 4.

## The route

| | Chapter | What is there |
| --- | --- | --- |
| | Courtyard (አደባባይ) | Castle, stelae, braziers, the gate |
| ፩ | About Me (ስለ እኔ) | Profile painting and the engineer's codex |
| ፪ | Skills (ክህሎቶች) | A carved stele for each technical group, then business skills |
| ፫ | Projects (ሥራዎች) | Six framed works along the walls |
| ፬ | Certificates (የምስክር ወረቀቶች) | Framed certificates |
| ፭ | Awards (ሽልማቶች) | Pedestals |
| ፮ | The Throne (ዙፋን) | Contact |

## Controls

| Device | Walk | Look | Read |
| --- | --- | --- | --- |
| Keyboard and mouse | `W A S D` or arrows, `Shift` to run, scroll, or click the floor | Drag | `E` / `Enter`, or click the piece |
| Phone and tablet | Thumb stick (push fully to run) or tap the floor | Swipe | Tap the piece or the "Read" button |
| Gamepad | Left stick | Right stick | `A` to read, `B` to close |

Keys `1`–`7` and the bar at the bottom jump to a chapter. `Esc` closes a panel. The panel's previous and next buttons give a guided tour.

## Adding your content

Everything is in `src/data/portfolioData.js`. Certificates, awards and business skills are empty, so the castle shows reserved places for them.

```js
export const BUSINESS_SKILLS = [
  { title: 'Group name', skills: ['Skill one', 'Skill two'] },
]
export const CERTIFICATES = [
  { title: 'Certificate name', issuer: 'Who issued it', year: '2026', summary: 'One or two sentences.', url: 'https://...' },
]
export const AWARDS = [
  { title: 'Award name', issuer: 'Who gave it', year: '2026', summary: 'One or two sentences.', url: 'https://...' },
]
```

The hall grows longer as you add entries. Certificate frames are drawn from this text; scanned images are not supported yet.

## Layout of the code

| Path | Purpose |
| --- | --- |
| `src/game/` | Hall layout and walkable area, shared player state, input, panel sizing |
| `src/three/` | Character, camera, courtyard, hall, throne room, materials, lights, sky |
| `src/components/ui/` | Title screen, chapter bar, joystick, reading panels, loading screen |

Positions are set in `src/game/layout.js`.

## The character

`public/models/visitor.glb` (`visitor-sm.glb` for phones) is a character from [Mixamo](https://www.mixamo.com) with idle, walk, run and bow animations, compressed with meshopt. `src/three/Character.jsx` expects clips named `idle`, `walk`, `run` and `bow`.

Mixamo content may be used in a project but not handed out as separate asset files. Think about this before you publish the repository.

## Textures and assets

The files in `public/textures/ph/` are real material scans, converted to WebP. `sm/` holds 512 px copies for phones. Each set has a colour (`_diff`), normal (`_nor`) and occlusion/roughness/metal (`_arm`) map.

| File name here | Source asset | Used on |
| --- | --- | --- |
| `gondar_wall`, `trim_stone`, `tuff_wall`, `carved_rock`, `monastery_floor`, `courtyard`, `throne_floor` | Poly Haven stone scans | Walls, floors, pillars, stelae, hills |
| `gate_wood`, `throne_wood`, `thatch`, `aged_metal` | Poly Haven | Doors, furniture, hut roofs, iron |
| `velvet` | Poly Haven `velour_velvet` | Throne cushions, canopy, umbrellas |
| `linen` | Poly Haven `rough_linen` | Painting and banner canvas |
| `leather` | Poly Haven `brown_leather` | Codex |
| `curls` | Poly Haven `curly_teddy_natural` | Window panes |
| `bark` | Poly Haven `bark_brown_02` | Acacia trunks |
| `weave` | Poly Haven `dirty_carpet` | Carpet weave |
| `gold` | ambientCG `Metal048A` | Throne, crosses, lettering, fire bowls |
| `leaves.webp` | Ash leaves from [`@dgreenheck/ez-tree`](https://github.com/dgreenheck/ez-tree) | Acacia crowns |

[Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com) assets are CC0. The leaf image is MIT licensed (`LEAVES-LICENSE.txt`, keep it with the file).

Flames, the sky, stars and the woven tibeb patterns are still drawn by code.

`public/model.glb` and `castle_clude-ai.blend` belong to the earlier cathedral version and are no longer loaded. You can delete them if you do not want to keep them.

## Running it

```bash
npm install
npm run dev
```

```bash
npm run lint
npm run build
npm run preview
```

Deploys to Vercel as a static Vite site (`vercel.json`).
