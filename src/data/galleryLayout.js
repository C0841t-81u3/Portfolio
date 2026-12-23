import { PROFILE, PROJECTS } from './portfolioData.js'

/** Seconds the visitor must keep a painting centred in view before its detail card pops up. */
export const GAZE_DWELL = 0.7
/** Seconds the view may drift away from an open painting before its card dismisses itself. */
export const GAZE_RELEASE = 1.6
/** Farthest distance (metres) at which a painting can be "looked at". */
export const GAZE_MAX_DISTANCE = 11

/** Eye height and walkable bounds for the visiting character inside the sanctuary. */
export const EYE_HEIGHT = 1.85
export const WALK_BOUNDS = { minX: -4.9, maxX: 4.9, minZ: -6.9, maxZ: -0.25 }
export const ARRIVAL_POSITION = [0, -0.4]

// Mirrors the angled side walls built in InsideScene (SanctuaryArchitecture).
export const WING_WALLS = {
  left: { center: [-7.2, -4.6], rotationY: Math.PI / 2.65 },
  right: { center: [7.2, -4.6], rotationY: -Math.PI / 2.65 },
}
export const WING_FACE_OFFSET = 0.225 // half wall thickness
export const FRAME_DEPTH = 0.09

const BACK_WALL_FACE_Z = -8.35

/** Converts a position along a wing wall (lx) and out from its face (lz) to world X/Z. */
function wingPoint(wing, lx, lz) {
  const [cx, cz] = wing.center
  const t = wing.rotationY
  return [
    cx + lx * Math.cos(t) + lz * Math.sin(t),
    cz - lx * Math.sin(t) + lz * Math.cos(t),
  ]
}

const SIDE_Y = 2.95
const PROJECT_SIZE = [1.56, 1.06]

// Slots avoid the corner pilasters at the back of each wing wall.
const LEFT_SLOTS = [-3.0, -0.8, 1.4] // front -> back
const RIGHT_SLOTS = [3.0, 0.8, -1.4] // front -> back (local +x points toward the front on the right wall)

const projectArtworks = PROJECTS.map((project, i) => {
  const onLeft = i < 3
  const wing = onLeft ? WING_WALLS.left : WING_WALLS.right
  const lx = onLeft ? LEFT_SLOTS[i] : RIGHT_SLOTS[i - 3]
  const [x, z] = wingPoint(wing, lx, WING_FACE_OFFSET + FRAME_DEPTH / 2)
  return {
    id: project.id,
    kind: 'project',
    projectIndex: i,
    label: project.title,
    subtitle: project.category,
    shortcut: String(i + 1),
    accent: project.accent,
    position: [x, SIDE_Y, z],
    rotationY: wing.rotationY,
    size: PROJECT_SIZE,
    standDistance: 3.9,
  }
})

const backZ = BACK_WALL_FACE_Z + FRAME_DEPTH / 2

export const ARTWORKS = [
  ...projectArtworks,
  {
    id: 'about',
    kind: 'about',
    label: 'About',
    subtitle: 'Engineer Dossier',
    shortcut: '7',
    accent: '#9ca88f',
    position: [-4.4, 3.45, backZ],
    rotationY: 0,
    size: [1.25, 1.65],
    standDistance: 3.6,
  },
  {
    id: 'skills',
    kind: 'skills',
    label: 'Skills',
    subtitle: 'Hardware & Stack',
    shortcut: '8',
    accent: '#d4a656',
    position: [4.4, 3.45, backZ],
    rotationY: 0,
    size: [1.25, 1.65],
    standDistance: 3.6,
  },
  {
    id: 'contact',
    kind: 'contact',
    label: 'Contact',
    subtitle: PROFILE.links.email,
    shortcut: '9',
    accent: '#c28b6b',
    position: [0, 2.45, backZ],
    rotationY: 0,
    size: [2.2, 0.72],
    standDistance: 5.2,
  },
]

export const ARTWORK_BY_ID = Object.fromEntries(ARTWORKS.map((a) => [a.id, a]))

/** World-space orientation helpers for a hung artwork (it faces its local +Z). */
export function artworkAxes(art) {
  const s = Math.sin(art.rotationY)
  const c = Math.cos(art.rotationY)
  return { normal: [s, 0, c], right: [c, 0, -s] }
}

/** Where the visitor should stand (clamped to the floor plan) to admire an artwork. */
export function standingPointFor(art) {
  const { normal } = artworkAxes(art)
  const x = art.position[0] + normal[0] * art.standDistance
  const z = art.position[2] + normal[2] * art.standDistance
  return [
    Math.min(WALK_BOUNDS.maxX, Math.max(WALK_BOUNDS.minX, x)),
    Math.min(WALK_BOUNDS.maxZ, Math.max(WALK_BOUNDS.minZ, z)),
  ]
}
