import * as THREE from 'three'
import { PROFILE, SKILL_GROUPS } from '../data/portfolioData.js'

const SERIF = 'Georgia, "Palatino Linotype", "Book Antiqua", serif'
const MONO = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace'

function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, ctx: canvas.getContext('2d') }
}

function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  return t
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']

/** Dark, aged-canvas ground with a soft accent glow and fine speckle grain. */
function paintGround(ctx, w, h, accent, seed) {
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78)
  bg.addColorStop(0, rgba(accent, 0.28))
  bg.addColorStop(0.45, '#14131a')
  bg.addColorStop(1, '#07080c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const rand = seeded(seed)
  for (let i = 0; i < 2600; i++) {
    const x = rand() * w
    const y = rand() * h
    ctx.fillStyle = `rgba(255, 244, 224, ${0.012 + rand() * 0.03})`
    ctx.fillRect(x, y, 1 + rand() * 1.6, 1 + rand() * 1.6)
  }
}

/** Gilded inner keyline and corner ticks, drawn last over every painting. */
function paintKeyline(ctx, w, h, accent) {
  ctx.strokeStyle = rgba('#d9b66c', 0.55)
  ctx.lineWidth = 3
  ctx.strokeRect(14, 14, w - 28, h - 28)
  ctx.strokeStyle = rgba(accent, 0.5)
  ctx.lineWidth = 1.5
  ctx.strokeRect(24, 24, w - 48, h - 48)
}

function paintTitleBand(ctx, w, h, project, index) {
  const bandH = h * 0.36
  const grad = ctx.createLinearGradient(0, h - bandH, 0, h)
  grad.addColorStop(0, 'rgba(6, 7, 10, 0)')
  grad.addColorStop(0.55, 'rgba(6, 7, 10, 0.82)')
  grad.addColorStop(1, 'rgba(6, 7, 10, 0.95)')
  ctx.fillStyle = grad
  ctx.fillRect(0, h - bandH, w, bandH)

  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = project.accent
  ctx.font = `600 ${Math.round(h * 0.03)}px ${MONO}`
  ctx.fillText(project.category.toUpperCase(), 52, h - bandH * 0.64)

  ctx.fillStyle = '#f4ead6'
  let size = Math.round(h * 0.088)
  ctx.font = `bold ${size}px ${SERIF}`
  let lines = wrapLines(ctx, project.title, w - 140)
  while (lines.length > 1 && size > 40) {
    size -= 4
    ctx.font = `bold ${size}px ${SERIF}`
    lines = wrapLines(ctx, project.title, w - 140)
  }
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 52, h - bandH * 0.64 + size * 1.08 * (i + 1))
  })

  ctx.textAlign = 'right'
  ctx.fillStyle = rgba('#d9b66c', 0.9)
  ctx.font = `italic ${Math.round(h * 0.05)}px ${SERIF}`
  ctx.fillText(`No. ${ROMAN[index] ?? index + 1}`, w - 52, 76)
  ctx.fillStyle = rgba('#f4ead6', 0.55)
  ctx.font = `${Math.round(h * 0.03)}px ${MONO}`
  ctx.fillText(project.year, w - 52, 76 + h * 0.048)
}

/* ------------------------------------------------------------------ */
/* Per-project motifs                                                  */
/* ------------------------------------------------------------------ */

function motifNeutrino(ctx, w, h, accent) {
  // Road in perspective with an ego vehicle fanning LiDAR rays into the dark.
  const vx = w * 0.5
  const vy = h * 0.2
  ctx.fillStyle = '#0c0d13'
  ctx.beginPath()
  ctx.moveTo(vx - 26, vy)
  ctx.lineTo(vx + 26, vy)
  ctx.lineTo(w * 0.92, h)
  ctx.lineTo(w * 0.08, h)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = rgba('#d8c8a0', 0.35)
  ctx.lineWidth = 3
  ctx.setLineDash([22, 26])
  for (const f of [0.33, 0.67]) {
    ctx.beginPath()
    ctx.moveTo(vx + (f - 0.5) * 52, vy)
    ctx.lineTo(w * (0.08 + f * 0.84), h)
    ctx.stroke()
  }
  ctx.setLineDash([])

  const ex = vx
  const ey = h * 0.66
  const rand = seeded(11)
  const targets = [
    [w * 0.38, h * 0.34, 38, 22],
    [w * 0.6, h * 0.28, 30, 18],
    [w * 0.52, h * 0.42, 50, 28],
  ]
  for (let i = 0; i < 46; i++) {
    const ang = -Math.PI * 0.95 + (i / 45) * Math.PI * 0.9
    let len = h * (0.46 + rand() * 0.08)
    const dx = Math.cos(ang)
    const dy = Math.sin(ang)
    let hit = false
    for (const [tx, ty, tw, th] of targets) {
      for (let r = 40; r < len; r += 4) {
        const px = ex + dx * r
        const py = ey + dy * r
        if (px > tx - tw / 2 && px < tx + tw / 2 && py > ty - th / 2 && py < ty + th / 2) {
          len = r
          hit = true
          break
        }
      }
    }
    const grad = ctx.createLinearGradient(ex, ey, ex + dx * len, ey + dy * len)
    grad.addColorStop(0, rgba(accent, 0.55))
    grad.addColorStop(1, rgba(accent, hit ? 0.5 : 0.08))
    ctx.strokeStyle = grad
    ctx.lineWidth = hit ? 1.6 : 1.1
    ctx.beginPath()
    ctx.moveTo(ex, ey)
    ctx.lineTo(ex + dx * len, ey + dy * len)
    ctx.stroke()
    if (hit) {
      ctx.fillStyle = '#fff1c8'
      ctx.beginPath()
      ctx.arc(ex + dx * len, ey + dy * len, 3.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.strokeStyle = rgba('#fff1c8', 0.8)
  ctx.lineWidth = 2
  for (const [tx, ty, tw, th] of targets) {
    ctx.strokeRect(tx - tw / 2, ty - th / 2, tw, th)
  }

  ctx.fillStyle = '#e9d9b0'
  ctx.fillRect(ex - 22, ey - 12, 44, 62)
  ctx.fillStyle = accent
  ctx.fillRect(ex - 15, ey - 4, 30, 14)
}

function motifAsterisk(ctx, w, h, accent) {
  // Wire-frame road plane receding to a star, with a glowing A* route across it.
  const vx = w * 0.5
  const vy = h * 0.3
  ctx.strokeStyle = rgba(accent, 0.28)
  ctx.lineWidth = 1.4
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath()
    ctx.moveTo(vx, vy)
    ctx.lineTo(vx + i * w * 0.11, h)
    ctx.stroke()
  }
  for (let k = 1; k < 12; k++) {
    const t = (k / 12) ** 1.8
    const y = vy + (h - vy) * t
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  const pts = [
    [w * 0.22, h * 0.9],
    [w * 0.36, h * 0.72],
    [w * 0.62, h * 0.66],
    [w * 0.7, h * 0.5],
    [w * 0.54, h * 0.4],
    [vx, vy + 14],
  ]
  ctx.lineJoin = 'round'
  for (const [width, alpha] of [
    [16, 0.1],
    [8, 0.25],
    [3, 0.95],
  ]) {
    ctx.strokeStyle = rgba('#bfe0f5', alpha)
    ctx.lineWidth = width
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.stroke()
  }
  pts.forEach(([x, y], i) => {
    ctx.fillStyle = i === 0 || i === pts.length - 1 ? '#ffffff' : accent
    ctx.beginPath()
    ctx.arc(x, y, i === 0 || i === pts.length - 1 ? 7 : 4, 0, Math.PI * 2)
    ctx.fill()
  })

  // Asterisk
  ctx.save()
  ctx.translate(vx, vy - 36)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 90)
  glow.addColorStop(0, rgba('#cfe8ff', 0.5))
  glow.addColorStop(1, rgba(accent, 0))
  ctx.fillStyle = glow
  ctx.fillRect(-90, -90, 180, 180)
  ctx.strokeStyle = '#e8f4ff'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4)
    ctx.beginPath()
    ctx.moveTo(-34, 0)
    ctx.lineTo(34, 0)
    ctx.stroke()
  }
  ctx.restore()
}

function motifIrige(ctx, w, h, accent) {
  // Isometric voxel cluster over a floor grid: ECS entities in a spatial hash.
  const ox = w * 0.5
  const oy = h * 0.58
  const tw = 54
  const th = 27
  const iso = (gx, gy, gz = 0) => [ox + (gx - gy) * tw, oy + (gx + gy) * th - gz * 56]

  ctx.strokeStyle = rgba(accent, 0.22)
  ctx.lineWidth = 1.2
  for (let i = -5; i <= 5; i++) {
    let [x1, y1] = iso(i, -5)
    let [x2, y2] = iso(i, 5)
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ;[x1, y1] = iso(-5, i)
    ;[x2, y2] = iso(5, i)
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  const cubes = [
    [-1, -1, 1],
    [0, -1, 2],
    [-1, 0, 1],
    [0, 0, 3],
    [1, 0, 1],
    [1, 1, 2],
    [2, 1, 1],
    [-2, 1, 1],
    [0, 1, 1],
  ].sort((a, b) => a[0] + a[1] - (b[0] + b[1]))

  for (const [gx, gy, gh] of cubes) {
    for (let z = 0; z < gh; z++) {
      const top = [iso(gx, gy, z + 1), iso(gx + 1, gy, z + 1), iso(gx + 1, gy + 1, z + 1), iso(gx, gy + 1, z + 1)]
      const base = [iso(gx, gy, z), iso(gx + 1, gy, z), iso(gx + 1, gy + 1, z), iso(gx, gy + 1, z)]
      const poly = (pts, fill) => {
        ctx.beginPath()
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.closePath()
        ctx.fillStyle = fill
        ctx.fill()
        ctx.strokeStyle = rgba('#f6e2ae', 0.75)
        ctx.lineWidth = 1.6
        ctx.stroke()
      }
      poly([top[3], top[2], base[2], base[3]], '#3b2c14')
      poly([top[1], top[2], base[2], base[1]], '#53401d')
      poly(top, rgba(accent, z === gh - 1 ? 0.55 : 0.3))
    }
  }
}

function motifJovani(ctx, w, h, accent) {
  // Contactless smartcard with chip, NFC arcs and a P-384-style elliptic curve behind it.
  ctx.strokeStyle = rgba(accent, 0.42)
  ctx.lineWidth = 2.2
  for (const sign of [1, -1]) {
    ctx.beginPath()
    let penDown = false
    for (let i = 0; i <= 160; i++) {
      const x = -2.2 + (i / 160) * 4.6
      const v = x * x * x - 2.2 * x + 2.4
      if (v < 0) {
        penDown = false
        continue
      }
      const px = w * 0.5 + x * w * 0.17
      const py = h * 0.36 + sign * Math.sqrt(v) * h * 0.1
      if (penDown) ctx.lineTo(px, py)
      else ctx.moveTo(px, py)
      penDown = true
    }
    ctx.stroke()
  }

  const cw = w * 0.52
  const ch = cw * 0.63
  const cx = w * 0.5 - cw / 2
  const cy = h * 0.2
  ctx.save()
  ctx.translate(w * 0.5, cy + ch / 2)
  ctx.rotate(-0.07)
  ctx.translate(-w * 0.5, -(cy + ch / 2))
  const g = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch)
  g.addColorStop(0, '#2a3326')
  g.addColorStop(1, '#10150f')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.roundRect(cx, cy, cw, ch, 22)
  ctx.fill()
  ctx.strokeStyle = rgba(accent, 0.9)
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = '#d4b468'
  ctx.beginPath()
  ctx.roundRect(cx + 34, cy + 52, 70, 54, 9)
  ctx.fill()
  ctx.strokeStyle = '#6d5522'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(cx + 34, cy + 79)
  ctx.lineTo(cx + 104, cy + 79)
  ctx.moveTo(cx + 69, cy + 52)
  ctx.lineTo(cx + 69, cy + 106)
  ctx.stroke()

  ctx.strokeStyle = rgba('#dff0d4', 0.85)
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath()
    ctx.arc(cx + cw - 56, cy + 60, 12 + i * 12, -Math.PI * 0.3, Math.PI * 0.3)
    ctx.stroke()
  }
  ctx.fillStyle = rgba('#dff0d4', 0.7)
  ctx.font = `600 22px ${MONO}`
  ctx.textAlign = 'left'
  ctx.fillText('NIST P-384  ·  ISO 14443', cx + 34, cy + ch - 28)
  ctx.restore()
}

function motifWraith(ctx, w, h, accent) {
  // Moonlit track, fog banks and a lone armed buggy.
  const mx = w * 0.72
  const my = h * 0.24
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 150)
  halo.addColorStop(0, 'rgba(220, 240, 230, 0.55)')
  halo.addColorStop(1, 'rgba(140, 190, 170, 0)')
  ctx.fillStyle = halo
  ctx.fillRect(mx - 160, my - 160, 320, 320)
  ctx.fillStyle = '#e4f1e8'
  ctx.beginPath()
  ctx.arc(mx, my, 44, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(120, 150, 140, 0.35)'
  for (const [dx, dy, r] of [[-12, -8, 9], [14, 10, 12], [-4, 18, 6]]) {
    ctx.beginPath()
    ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = '#080b0c'
  ctx.beginPath()
  ctx.moveTo(0, h * 0.5)
  for (let x = 0; x <= w; x += 20) {
    ctx.lineTo(x, h * 0.46 + Math.sin(x * 0.011) * 26 + Math.sin(x * 0.031) * 8)
  }
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.closePath()
  ctx.fill()

  const rand = seeded(7)
  for (let b = 0; b < 5; b++) {
    const fy = h * (0.46 + b * 0.07)
    const fog = ctx.createLinearGradient(0, fy - 30, 0, fy + 30)
    fog.addColorStop(0, rgba(accent, 0))
    fog.addColorStop(0.5, rgba(accent, 0.1 + b * 0.02))
    fog.addColorStop(1, rgba(accent, 0))
    ctx.fillStyle = fog
    ctx.fillRect(0, fy - 30, w, 60)
  }

  // Buggy silhouette
  const bx = w * 0.4
  const by = h * 0.58
  ctx.fillStyle = '#020303'
  ctx.strokeStyle = rgba('#bfe6d2', 0.85)
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(bx - 120, by)
  ctx.lineTo(bx - 96, by - 26)
  ctx.lineTo(bx - 40, by - 34)
  ctx.lineTo(bx - 14, by - 62)
  ctx.lineTo(bx + 52, by - 62)
  ctx.lineTo(bx + 80, by - 30)
  ctx.lineTo(bx + 124, by - 22)
  ctx.lineTo(bx + 130, by)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  for (const wx of [bx - 76, bx + 84]) {
    ctx.beginPath()
    ctx.arc(wx, by + 4, 28, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(wx, by + 4, 9, 0, Math.PI * 2)
    ctx.stroke()
  }
  const beam = ctx.createLinearGradient(bx + 128, by - 14, bx + 330, by - 14)
  beam.addColorStop(0, 'rgba(255, 240, 190, 0.6)')
  beam.addColorStop(1, 'rgba(255, 240, 190, 0)')
  ctx.fillStyle = beam
  ctx.beginPath()
  ctx.moveTo(bx + 128, by - 18)
  ctx.lineTo(bx + 340, by - 70)
  ctx.lineTo(bx + 340, by + 40)
  ctx.lineTo(bx + 128, by - 8)
  ctx.closePath()
  ctx.fill()

  // Whispers
  ctx.strokeStyle = rgba('#d8efe3', 0.28)
  ctx.lineWidth = 2
  for (let i = 0; i < 7; i++) {
    const sx = w * (0.08 + rand() * 0.84)
    const sy = h * (0.5 + rand() * 0.2)
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.bezierCurveTo(sx + 20, sy - 40, sx - 20, sy - 70, sx + 6, sy - 110)
    ctx.stroke()
  }
}

function motifSpringforge(ctx, w, h, accent) {
  // Three generated layers (DB, API, UI) hammered together by a coil spring.
  const layers = [
    { label: 'Next.js / TS', y: h * 0.16, color: '#d7b38a' },
    { label: 'Spring Boot 3', y: h * 0.3, color: accent },
    { label: 'PostgreSQL · Flyway', y: h * 0.44, color: '#8a6040' },
  ]
  const lw = w * 0.5
  const lh = h * 0.1
  const lx = w * 0.5 - lw / 2
  layers.forEach((layer, i) => {
    ctx.save()
    ctx.translate(w * 0.5, layer.y + lh / 2)
    ctx.transform(1, 0, -0.45, 1, 0, 0)
    ctx.translate(-w * 0.5, -(layer.y + lh / 2))
    ctx.fillStyle = rgba(layer.color, 0.28 + i * 0.05)
    ctx.fillRect(lx, layer.y, lw, lh)
    ctx.strokeStyle = rgba(layer.color, 0.95)
    ctx.lineWidth = 2.5
    ctx.strokeRect(lx, layer.y, lw, lh)
    ctx.restore()
    ctx.fillStyle = '#f4ead6'
    ctx.font = `600 ${Math.round(h * 0.034)}px ${MONO}`
    ctx.textAlign = 'center'
    ctx.fillText(layer.label, w * 0.5 - 8, layer.y + lh * 0.62)
  })

  // Coil spring
  const sx = w * 0.5 + lw / 2 + 56
  ctx.strokeStyle = '#f0d3a8'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  const top = h * 0.12
  const bottom = h * 0.58
  for (let i = 0; i <= 200; i++) {
    const t = i / 200
    const y = top + (bottom - top) * t
    const x = sx + Math.sin(t * Math.PI * 14) * 34
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Sparks
  const rand = seeded(23)
  for (let i = 0; i < 40; i++) {
    const px = sx - 160 + rand() * 360
    const py = h * 0.58 + rand() * h * 0.06
    ctx.fillStyle = rgba('#ffd9a0', 0.2 + rand() * 0.7)
    ctx.beginPath()
    ctx.arc(px, py, 1 + rand() * 2.6, 0, Math.PI * 2)
    ctx.fill()
  }

  // Anvil base
  ctx.fillStyle = '#17120e'
  ctx.strokeStyle = rgba(accent, 0.85)
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(w * 0.2, h * 0.6)
  ctx.lineTo(w * 0.8, h * 0.6)
  ctx.lineTo(w * 0.72, h * 0.66)
  ctx.lineTo(w * 0.6, h * 0.66)
  ctx.lineTo(w * 0.58, h * 0.72)
  ctx.lineTo(w * 0.7, h * 0.72)
  ctx.lineTo(w * 0.7, h * 0.76)
  ctx.lineTo(w * 0.3, h * 0.76)
  ctx.lineTo(w * 0.3, h * 0.72)
  ctx.lineTo(w * 0.42, h * 0.72)
  ctx.lineTo(w * 0.4, h * 0.66)
  ctx.lineTo(w * 0.28, h * 0.66)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

const MOTIFS = {
  'neutrino-adas': motifNeutrino,
  asterisk: motifAsterisk,
  'irige-engine': motifIrige,
  'jovani-card': motifJovani,
  'wraith-run': motifWraith,
  springforge: motifSpringforge,
}

/** 1024x700 oil-style painting of a pinned project. */
export function createProjectPainting(project, index) {
  const w = 1024
  const h = 700
  const { canvas, ctx } = makeCanvas(w, h)
  paintGround(ctx, w, h, project.accent, 100 + index * 17)
  ;(MOTIFS[project.id] ?? motifIrige)(ctx, w, h, project.accent)
  paintTitleBand(ctx, w, h, project, index)
  paintKeyline(ctx, w, h, project.accent)
  return toTexture(canvas)
}

/** Portrait "engineer dossier" painting for the About panel. */
export function createAboutPainting(accent = '#9ca88f') {
  const w = 768
  const h = 1014
  const { canvas, ctx } = makeCanvas(w, h)
  paintGround(ctx, w, h, accent, 311)

  ctx.strokeStyle = rgba('#d9b66c', 0.75)
  ctx.lineWidth = 3
  for (const [r, a] of [[170, 1], [190, 0.5], [212, 0.25]]) {
    ctx.globalAlpha = a
    ctx.beginPath()
    ctx.arc(w / 2, 330, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(w / 2 + Math.cos(a) * 212, 330 + Math.sin(a) * 212)
    ctx.lineTo(w / 2 + Math.cos(a) * 232, 330 + Math.sin(a) * 232)
    ctx.stroke()
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#f4ead6'
  ctx.font = `bold 150px ${SERIF}`
  ctx.fillText('AA', w / 2, 380)

  ctx.font = `bold 52px ${SERIF}`
  ctx.fillText(PROFILE.name.toUpperCase(), w / 2, 640)
  ctx.fillStyle = accent
  ctx.font = `600 28px ${MONO}`
  ctx.fillText(`@${PROFILE.handle}`, w / 2, 692)

  ctx.strokeStyle = rgba('#d9b66c', 0.6)
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(w * 0.2, 730)
  ctx.lineTo(w * 0.8, 730)
  ctx.stroke()

  ctx.fillStyle = rgba('#f4ead6', 0.82)
  ctx.font = `26px ${MONO}`
  ;['QNX 8.0 RTOS  ·  RUST  ·  C++20', 'OPENGL 4.5  ·  BEVY  ·  GODOT', 'P-384 ECC  ·  JAVA CARD  ·  JAVA 25'].forEach(
    (line, i) => ctx.fillText(line, w / 2, 790 + i * 44),
  )

  ctx.fillStyle = rgba('#d9b66c', 0.9)
  ctx.font = `italic 30px ${SERIF}`
  ctx.fillText('Engineer Dossier', w / 2, 960)
  paintKeyline(ctx, w, h, accent)
  return toTexture(canvas)
}

/** Portrait silicon-die painting for the Skills panel. */
export function createSkillsPainting(accent = '#d4a656') {
  const w = 768
  const h = 1014
  const { canvas, ctx } = makeCanvas(w, h)
  paintGround(ctx, w, h, accent, 523)

  const cx = w / 2
  const cy = 400
  const die = 250
  ctx.strokeStyle = rgba('#d8ac56', 0.8)
  ctx.lineWidth = 3
  for (let i = 0; i < 15; i++) {
    const o = -die / 2 + 18 + i * ((die - 36) / 14)
    ctx.beginPath()
    ctx.moveTo(cx + o, cy - die / 2)
    ctx.lineTo(cx + o, cy - die / 2 - 110)
    ctx.moveTo(cx + o, cy + die / 2)
    ctx.lineTo(cx + o, cy + die / 2 + 110)
    ctx.moveTo(cx - die / 2, cy + o)
    ctx.lineTo(cx - die / 2 - 110, cy + o)
    ctx.moveTo(cx + die / 2, cy + o)
    ctx.lineTo(cx + die / 2 + 110, cy + o)
    ctx.stroke()
  }
  ctx.fillStyle = '#1a1710'
  ctx.fillRect(cx - die / 2, cy - die / 2, die, die)
  ctx.strokeStyle = '#e3c07a'
  ctx.lineWidth = 4
  ctx.strokeRect(cx - die / 2, cy - die / 2, die, die)
  ctx.fillStyle = '#7fb4de'
  ctx.fillRect(cx - 62, cy - 62, 124, 124)
  ctx.strokeStyle = '#d6ecff'
  ctx.lineWidth = 2
  ctx.strokeRect(cx - 62, cy - 62, 124, 124)
  ctx.fillStyle = '#10243a'
  ctx.font = `bold 34px ${MONO}`
  ctx.textAlign = 'center'
  ctx.fillText('CPU', cx, cy + 12)

  ctx.font = `600 24px ${MONO}`
  SKILL_GROUPS.forEach((group, i) => {
    const y = 760 + i * 52
    ctx.fillStyle = group.accent
    ctx.save()
    ctx.translate(96, y - 8)
    ctx.rotate(Math.PI / 4)
    ctx.fillRect(-7, -7, 14, 14)
    ctx.restore()
    ctx.fillStyle = rgba('#f4ead6', 0.88)
    ctx.textAlign = 'left'
    ctx.fillText(group.title.length > 30 ? `${group.title.slice(0, 29)}…` : group.title, 124, y)
  })
  ctx.textAlign = 'center'
  ctx.fillStyle = rgba('#d9b66c', 0.9)
  ctx.font = `italic 30px ${SERIF}`
  ctx.fillText('Hardware & Stack', cx, 975)
  paintKeyline(ctx, w, h, accent)
  return toTexture(canvas)
}

/** Wide inscription plaque for the Contact panel. */
export function createContactPlaque(accent = '#c28b6b') {
  const w = 1408
  const h = 460
  const { canvas, ctx } = makeCanvas(w, h)
  paintGround(ctx, w, h, accent, 719)

  ctx.textAlign = 'center'
  ctx.fillStyle = rgba('#d9b66c', 0.95)
  ctx.font = `600 34px ${MONO}`
  ctx.fillText('SIGNAL  //  DISPATCH', w / 2, 92)

  ctx.strokeStyle = rgba('#e8c688', 0.7)
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath()
      const r = 20 + i * 18
      const baseX = w / 2 + side * 330
      ctx.arc(baseX, 94, r, side === 1 ? -Math.PI * 0.35 : Math.PI * 0.65, side === 1 ? Math.PI * 0.35 : Math.PI * 1.35)
      ctx.globalAlpha = 1 - i * 0.22
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1

  ctx.fillStyle = '#f4ead6'
  ctx.font = `bold 84px ${SERIF}`
  ctx.fillText('Open Channel', w / 2, 220)

  ctx.fillStyle = '#e8c688'
  ctx.font = `600 40px ${MONO}`
  ctx.fillText(PROFILE.links.email, w / 2, 304)

  ctx.fillStyle = rgba('#aab4c4', 0.95)
  ctx.font = `30px ${MONO}`
  ctx.fillText('GITHUB   ·   LINKEDIN   ·   X', w / 2, 372)
  paintKeyline(ctx, w, h, accent)
  return toTexture(canvas)
}

/** Small brass-plate caption that sits under a painting. */
export function createCaptionPlate(index, title, subtitle) {
  const w = 768
  const h = 160
  const { canvas, ctx } = makeCanvas(w, h)
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#d8b76f')
  g.addColorStop(0.5, '#b8924a')
  g.addColorStop(1, '#8c6a2c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(40, 26, 8, 0.65)'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, w - 16, h - 16)

  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#2a1c08'
  ctx.textAlign = 'left'
  ctx.font = `bold 40px ${SERIF}`
  ctx.fillText(title, 36, 62)
  ctx.font = `600 24px ${MONO}`
  ctx.fillStyle = 'rgba(42, 28, 8, 0.8)'
  ctx.fillText(subtitle.toUpperCase().slice(0, 44), 36, 112)
  if (index != null) {
    ctx.textAlign = 'right'
    ctx.font = `italic bold 52px ${SERIF}`
    ctx.fillStyle = 'rgba(42, 28, 8, 0.85)'
    ctx.fillText(ROMAN[index] ?? String(index + 1), w - 36, 80)
  }
  return toTexture(canvas)
}

/** Soft radial spill used behind a painting to suggest picture-lamp light on the wall. */
export function createGlowTexture() {
  const size = 256
  const { canvas, ctx } = makeCanvas(size, size)
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255, 214, 140, 0.85)')
  g.addColorStop(0.45, 'rgba(255, 190, 110, 0.32)')
  g.addColorStop(1, 'rgba(255, 170, 80, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
