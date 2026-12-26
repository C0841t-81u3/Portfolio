import {
  AWARDS,
  BUSINESS_SKILLS,
  CERTIFICATES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData.js'

/*
 * One continuous world, measured in metres.
 *   z > 0   courtyard
 *   z = 0   castle gate
 *   z < 0   the long hall, walked chapter by chapter down to the throne
 */

export const HALL_HALF = 6 // inner wall face
export const HALL_HEIGHT = 9.2
export const WALK_HALF = 4.7
export const ARCH_HALF = 3 // half width of a chapter archway
export const THRONE_HALF = 9
export const THRONE_HEIGHT = 13
export const START = { x: 0, z: 27 }

const LEFT = -1
const RIGHT = 1

const exhibits = []
const arches = []
const chapters = [{ id: 'gate', num: '', title: 'Courtyard', am: 'አደባባይ', z: START.z }]
const colliders = []
const bays = [] // z centres that receive pilasters, torches and windows

/** A frame hung on a side wall, facing into the nave. */
function onWall(side, z, extra) {
  const x = side * (HALL_HALF - 0.14)
  const facing = side === LEFT ? Math.PI / 2 : -Math.PI / 2
  return {
    side,
    pos: [x, 3, z],
    facing,
    // beside the frame, on the side that stays clear of the reading panel
    stand: [side * 3.8, z - side * 1.75],
    near: [side * 3.1, z],
    reach: 3.4,
    ...extra,
  }
}

/** A free-standing stone or pedestal, turned to greet whoever walks in. */
function onFloor(side, z, extra) {
  const x = side * 3.7
  const facing = -side * 0.5
  colliders.push({ x, z, r: 0.95 })
  const n = [Math.sin(facing), Math.cos(facing)]
  const right = [Math.cos(facing), -Math.sin(facing)]
  return {
    side,
    pos: [x, 2.2, z],
    facing,
    stand: [x - right[0] * 1.25 + n[0] * 1.15, z - right[1] * 1.25 + n[1] * 1.15],
    near: [x - side * 0.9, z + 1.1],
    reach: 3,
    ...extra,
  }
}

function openChapter(id, num, title, am, z) {
  arches.push({ id, num, title, am, z })
  chapters.push({ id, num, title, am, z: z - 2.4 })
}

/* ---------------- ፩ About ---------------- */
let z = -15
openChapter('about', '፩', 'About Me', 'ስለ እኔ', z)
exhibits.push(
  onWall(LEFT, z - 7, {
    id: 'about',
    kind: 'about',
    title: 'About Me',
    subtitle: PROFILE.name,
    size: [2.7, 3.55],
  }),
  onWall(RIGHT, z - 7, {
    id: 'codex',
    kind: 'about',
    model: 'codex',
    title: 'The Engineer’s Codex',
    subtitle: PROFILE.institution,
    size: [2.6, 1.9],
  }),
)
bays.push(z - 3, z - 11)
z -= 15

/* ---------------- ፪ Skills ---------------- */
openChapter('skills', '፪', 'Skills', 'ክህሎቶች', z)
SKILL_GROUPS.forEach((group, i) => {
  exhibits.push(
    onFloor(i % 2 ? RIGHT : LEFT, z - 6 - i * 4.6, {
      id: `skill-${i}`,
      kind: 'skills',
      index: i,
      title: group.title,
      subtitle: 'Technical skills',
      size: [2.1, 4.2],
    }),
  )
})
let afterTech = z - 6 - SKILL_GROUPS.length * 4.6
const business = BUSINESS_SKILLS.length ? BUSINESS_SKILLS : [null]
business.forEach((group, i) => {
  exhibits.push(
    onFloor(i % 2 ? RIGHT : LEFT, afterTech - i * 4.6, {
      id: `business-${i}`,
      kind: 'business',
      index: i,
      title: group ? group.title : 'Business Skills',
      subtitle: group ? 'Business skills' : 'To be proclaimed',
      size: [2.1, 4.2],
    }),
  )
})
const skillsEnd = afterTech - business.length * 4.6 - 0.5
for (let b = z - 3; b > skillsEnd + 2; b -= 7) bays.push(b)
z = skillsEnd

/* ---------------- ፫ Projects ---------------- */
openChapter('works', '፫', 'Projects', 'ሥራዎች', z)
PROJECTS.forEach((project, i) => {
  exhibits.push(
    onWall(i % 2 ? RIGHT : LEFT, z - 6.5 - i * 6, {
      id: project.id,
      kind: 'project',
      index: i,
      title: project.title,
      subtitle: project.category,
      size: [3.7, 2.53],
    }),
  )
})
for (let i = 0; i <= PROJECTS.length; i++) bays.push(z - 3.5 - i * 6)
z -= PROJECTS.length * 6 + 6

/* ---------------- ፬ Certificates / ፭ Awards ---------------- */
function pairedHall(kind, items, placeholders, build) {
  const count = Math.max(items.length, placeholders)
  for (let i = 0; i < count; i++) {
    const item = items[i] ?? null
    exhibits.push(
      build(i % 2 ? RIGHT : LEFT, z - 5.5 - Math.floor(i / 2) * 5.5, {
        id: `${kind}-${i}`,
        kind,
        index: i,
        title: item ? item.title : kind === 'cert' ? 'Certificate' : 'Award',
        subtitle: item ? item.issuer : 'To be proclaimed',
      }),
    )
  }
  const rows = Math.ceil(count / 2)
  for (let i = 0; i <= rows; i++) bays.push(z - 2.8 - i * 5.5)
  z -= rows * 5.5 + 5
}

openChapter('certs', '፬', 'Certificates', 'የምስክር ወረቀቶች', z)
pairedHall('cert', CERTIFICATES, 4, (side, at, data) => onWall(side, at, { ...data, size: [2.5, 1.85] }))

openChapter('awards', '፭', 'Awards', 'ሽልማቶች', z)
pairedHall('award', AWARDS, 4, (side, at, data) => onFloor(side, at, { ...data, size: [1.6, 2.4] }))

/* ---------------- ፮ Throne ---------------- */
export const THRONE_GATE_Z = z
openChapter('throne', '፮', 'The Throne', 'ዙፋን', z)
export const THRONE_Z = z - 22 // the seat itself
export const DAIS_FRONT_Z = z - 15.2
export const END_Z = z - 27
exhibits.push({
  id: 'contact',
  kind: 'contact',
  title: 'Petition the Throne',
  subtitle: 'Contact me',
  pos: [0, 5.6, THRONE_Z],
  facing: 0,
  size: [8, 10.4],
  stand: [-2, DAIS_FRONT_Z + 1.1],
  near: [0, DAIS_FRONT_Z + 1],
  reach: 4.5,
})
for (const side of [-1, 1]) {
  for (const dz of [-5, -11]) colliders.push({ x: side * 6.4, z: THRONE_GATE_Z + dz, r: 0.95 })
  colliders.push({ x: side * 4.6, z: DAIS_FRONT_Z + 0.9, r: 0.85 })
}

/* Courtyard obstacles */
export const BRAZIERS = [6, 14, 22].flatMap((bz) => [
  [-3.4, bz],
  [3.4, bz],
])
BRAZIERS.forEach(([x, bz]) => colliders.push({ x, z: bz, r: 0.75 }))
export const STELAE = [
  [-8.5, 11, 11],
  [8.5, 11, 9],
]
STELAE.forEach(([x, sz]) => colliders.push({ x, z: sz, r: 1.5 }))
export const HUTS = [
  [-12, 26],
  [12, 24],
]
HUTS.forEach(([x, hz]) => colliders.push({ x, z: hz, r: 2.7 }))

export const EXHIBITS = exhibits
export const EXHIBIT_BY_ID = Object.fromEntries(exhibits.map((e) => [e.id, e]))
export const ARCHES = arches
export const CHAPTERS = chapters
export const BAYS = bays.filter(
  (b) => b < -3 && !arches.some((a) => Math.abs(a.z - b) < 1.6) && b > THRONE_GATE_Z + 1.5,
)

/** Exhibits in reading order, for the previous / next buttons. */
export const TOUR = exhibits.filter((e) => e.model !== 'codex')

export function chapterAt(pz) {
  if (pz > 0) return 0
  let index = 0
  for (let i = 1; i < chapters.length; i++) if (pz <= arches[i - 1].z + 0.5) index = i
  return index
}

const GATE_BAND = 1.8
const ARCH_BAND = 0.9

/** Keeps a step from (px,pz) to (x,z) inside the walkable floor. */
export function constrain(px, pz, x, z, gateOpen) {
  // Narrow passages: the castle gate and every chapter arch.
  const passages = [{ z: 0, band: GATE_BAND, half: 1.7 }]
  for (const a of arches) {
    passages.push({ z: a.z, band: ARCH_BAND, half: ARCH_HALF - 0.45 })
  }
  for (const p of passages) {
    if (Math.abs(z - p.z) < p.band && Math.abs(x) > p.half) {
      if (pz >= p.z + p.band) z = p.z + p.band
      else if (pz <= p.z - p.band) z = p.z - p.band
      else x = Math.sign(x) * p.half
    }
  }
  if (!gateOpen && pz >= GATE_BAND && z < GATE_BAND) z = GATE_BAND

  if (z >= GATE_BAND) {
    x = Math.min(13, Math.max(-13, x))
    z = Math.min(32, z)
  } else if (z < -GATE_BAND) {
    const half = z < THRONE_GATE_Z - 1.2 ? THRONE_HALF - 0.8 : WALK_HALF
    x = Math.min(half, Math.max(-half, x))
    z = Math.max(DAIS_FRONT_Z + 0.45, z)
  }

  for (const c of colliders) {
    const dx = x - c.x
    const dz = z - c.z
    const d = Math.hypot(dx, dz)
    if (d < c.r && d > 1e-4) {
      x = c.x + (dx / d) * c.r
      z = c.z + (dz / d) * c.r
    }
  }
  return [x, z]
}

/** Waypoints that stay in the middle of the hall so a guided walk never snags. */
export function routeTo(from, to) {
  const points = []
  const dir = to[1] < from.z ? -1 : 1
  if (Math.abs(to[1] - from.z) > 3.5) {
    points.push([0, from.z + dir * 1.6])
    const crossings = [0, ...arches.map((a) => a.z)]
      .filter((cz) => (cz - from.z) * dir > 0 && (to[1] - cz) * dir > 0)
      .sort((a, b) => (a - b) * dir)
    for (const cz of crossings) {
      // already in the doorway: carry on through instead of stepping back
      if ((cz - from.z) * dir > 2) points.push([0, cz - dir * 2])
      points.push([0, cz + dir * 2])
    }
    points.push([0, to[1] - dir * 1.6])
  }
  // Only ever move toward the target: drop waypoints that would mean turning back.
  let last = from.z
  const path = points.filter(([, z]) => {
    const onward = (z - last) * dir > 0.05 && (to[1] - z) * dir > 0
    if (onward) last = z
    return onward
  })
  path.push([to[0], to[1]])
  return path
}
