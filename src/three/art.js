import * as THREE from 'three'

/* Hand-drawn canvas textures: tibeb weaving, carved lettering, parchment and banners. */

export const SERIF = '"Cinzel", "Palatino Linotype", Georgia, serif'
export const ETHIOPIC = '"Noto Serif Ethiopic", "Abyssinica SIL", serif'

const cache = new Map()

function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function canvasTexture(key, w, h, draw, { repeat } = {}) {
  if (cache.has(key)) return cache.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(...repeat)
  }
  cache.set(key, tex)
  return tex
}

function grain(ctx, w, h, amount, seed = 7) {
  const rand = seeded(seed)
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * amount
    d[i] += n
    d[i + 1] += n
    d[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
}

function weave(ctx, w, h, alpha = 0.07) {
  ctx.fillStyle = `rgba(90,70,40,${alpha})`
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1)
  ctx.fillStyle = `rgba(255,255,255,${alpha})`
  for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 1, h)
}

/** Geometric tibeb border: diamonds and crosses in red, gold, green and black. */
export function tibeb(ctx, x, y, w, h) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.fillStyle = '#7d1d1b'
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = '#d6a43c'
  ctx.fillRect(x, y, w, h * 0.09)
  ctx.fillRect(x, y + h * 0.91, w, h * 0.09)
  ctx.fillStyle = '#1f5b3a'
  ctx.fillRect(x, y + h * 0.13, w, h * 0.07)
  ctx.fillRect(x, y + h * 0.8, w, h * 0.07)
  const step = h * 0.72
  const cy = y + h / 2
  const diamond = (cx, r, color) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(cx, cy - r)
    ctx.lineTo(cx + r, cy)
    ctx.lineTo(cx, cy + r)
    ctx.lineTo(cx - r, cy)
    ctx.closePath()
    ctx.fill()
  }
  for (let cx = x + step / 2; cx < x + w + step; cx += step) {
    diamond(cx, h * 0.29, '#e2b34a')
    diamond(cx, h * 0.19, '#1a120d')
    ctx.fillStyle = '#f1dfb4'
    ctx.fillRect(cx - h * 0.028, cy - h * 0.12, h * 0.056, h * 0.24)
    ctx.fillRect(cx - h * 0.12, cy - h * 0.028, h * 0.24, h * 0.056)
    diamond(cx + step / 2, h * 0.11, '#2f7a4d')
  }
  ctx.restore()
}

/** Repeats a photo across a canvas. */
function lay(ctx, image, w, h, size, mode = 'source-over', alpha = 1) {
  ctx.save()
  ctx.globalCompositeOperation = mode
  ctx.globalAlpha = alpha
  for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size) ctx.drawImage(image, x, y, size, size)
  ctx.restore()
}

export function carpetTexture(length, weavePhoto) {
  return canvasTexture(
    'carpet',
    256,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#5c1114'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(214,164,60,0.32)'
      ctx.lineWidth = 3
      for (let y = 64; y < h; y += 128) {
        ctx.save()
        ctx.translate(w / 2, y)
        ctx.rotate(Math.PI / 4)
        ctx.strokeRect(-34, -34, 68, 68)
        ctx.strokeRect(-20, -20, 40, 40)
        ctx.restore()
      }
      // side borders: the same tibeb band, turned on its side
      for (const x of [0, w - 40]) {
        ctx.save()
        ctx.translate(x + 40, 0)
        ctx.rotate(Math.PI / 2)
        tibeb(ctx, 0, 0, h, 40)
        ctx.restore()
      }
      lay(ctx, weavePhoto, w, h, 64, 'overlay', 0.85)
    },
    { repeat: [1, length / 5] },
  )
}

function fitFont(ctx, text, max, size, family, weight = 700) {
  let px = size
  do {
    ctx.font = `${weight} ${px}px ${family}`
    px -= 2
  } while (ctx.measureText(text).width > max && px > 12)
}

function carved(ctx, text, x, y, color = '#f0d9a4') {
  ctx.fillStyle = 'rgba(0,0,0,0.85)'
  ctx.fillText(text, x + 3, y + 3)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

/** Lintel plaque above each chapter arch. */
export function chapterPlaque({ id, num, title, am }) {
  return canvasTexture(`plaque-${id}`, 1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#24140c'
    ctx.fillRect(0, 0, w, h)
    grain(ctx, w, h, 22)
    tibeb(ctx, 0, 0, w, 34)
    tibeb(ctx, 0, h - 34, w, 34)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    fitFont(ctx, title.toUpperCase(), 720, 82, SERIF)
    carved(ctx, title.toUpperCase(), w / 2, 100)
    fitFont(ctx, am, 720, 52, ETHIOPIC, 600)
    carved(ctx, am, w / 2, 178, '#d9ae5e')
    ctx.font = `700 96px ${ETHIOPIC}`
    carved(ctx, num, 82, h / 2, '#d9ae5e')
    carved(ctx, num, w - 82, h / 2, '#d9ae5e')
  })
}

/** Transparent inscription laid over a stele face. */
export function inscription(key, heading, lines, numeral) {
  return canvasTexture(`inscription-${key}`, 512, 940, (ctx, w) => {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 80px ${ETHIOPIC}`
    carved(ctx, numeral, w / 2, 70, '#e8bd66')
    let y = 180
    const words = heading.split(' ')
    const rows = ['']
    ctx.font = `700 46px ${SERIF}`
    for (const word of words) {
      const next = `${rows[rows.length - 1]} ${word}`.trim()
      if (ctx.measureText(next).width > w - 50 && rows[rows.length - 1]) rows.push(word)
      else rows[rows.length - 1] = next
    }
    for (const row of rows) {
      carved(ctx, row, w / 2, y)
      y += 56
    }
    ctx.strokeStyle = '#d9ae5e'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(90, y)
    ctx.lineTo(w - 90, y)
    ctx.stroke()
    y += 58
    const gap = Math.min(78, (900 - y) / Math.max(1, lines.length - 1))
    for (const line of lines) {
      fitFont(ctx, line, w - 44, 36, SERIF, 600)
      carved(ctx, line, w / 2, y, '#fbf0d4')
      y += gap
    }
  })
}

function parchmentGround(ctx, w, h, seed) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.75)
  g.addColorStop(0, '#e9d5a8')
  g.addColorStop(1, '#a8824c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  grain(ctx, w, h, 26, seed)
}

export function certificateArt(i, item) {
  return canvasTexture(`cert-${i}`, 768, 568, (ctx, w, h) => {
    parchmentGround(ctx, w, h, 40 + i)
    tibeb(ctx, 26, 26, w - 52, 46)
    tibeb(ctx, 26, h - 72, w - 52, 46)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#3a220d'
    ctx.font = `600 58px ${ETHIOPIC}`
    ctx.fillText('የምስክር ወረቀት', w / 2, 150)
    const title = item ? item.title : 'Awaiting the Royal Seal'
    fitFont(ctx, title, w - 110, 48, SERIF)
    ctx.fillText(title, w / 2, 262)
    const sub = item ? [item.issuer, item.year].filter(Boolean).join(' · ') : 'To be proclaimed'
    fitFont(ctx, sub, w - 140, 32, SERIF, 500)
    ctx.fillText(sub, w / 2, 326)
    ctx.fillStyle = item ? '#8c1f1f' : 'rgba(140,31,31,0.28)'
    ctx.beginPath()
    ctx.arc(w / 2, 420, 48, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#e9d5a8'
    ctx.fillRect(w / 2 - 5, 392, 10, 56)
    ctx.fillRect(w / 2 - 28, 415, 56, 10)
  })
}

/** Open parchment manuscript with red rubrics, in the manner of a Ge’ez codex. */
export function codexArt(name) {
  return canvasTexture('codex', 1024, 700, (ctx, w, h) => {
    parchmentGround(ctx, w, h, 91)
    ctx.fillStyle = 'rgba(70,40,15,0.35)'
    ctx.fillRect(w / 2 - 4, 0, 8, h)
    tibeb(ctx, 40, 34, w / 2 - 80, 56)
    tibeb(ctx, w / 2 + 40, 34, w / 2 - 80, 56)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#8c1f1f'
    ctx.font = `700 64px ${ETHIOPIC}`
    ctx.fillText('ስለ እኔ', w * 0.25, 160)
    ctx.fillText('ሰላም', w * 0.75, 160)
    ctx.fillStyle = '#2b1a0a'
    fitFont(ctx, name, w / 2 - 70, 44, SERIF)
    ctx.fillText(name, w * 0.25, 260)
    ctx.font = `600 30px ${SERIF}`
    ;['Computer Science', 'Low-level systems', '3D engines', 'Hardware security'].forEach((t, i) =>
      ctx.fillText(t, w * 0.25, 336 + i * 54),
    )
    ctx.font = `600 36px ${ETHIOPIC}`
    ;['እንኳን ደህና መጡ', 'ዕውቀት', 'ትጋት', 'ጥበብ', 'ሰላም ለሁላችሁ'].forEach((t, i) => {
      ctx.fillStyle = i % 2 ? '#8c1f1f' : '#2b1a0a'
      ctx.fillText(t, w * 0.75, 270 + i * 72)
    })
  })
}

/** Long hanging banner with an Ethiopian cross. */
export function bannerArt(key, label, field = '#6d1117') {
  return canvasTexture(`banner-${key}`, 256, 768, (ctx, w, h) => {
    ctx.fillStyle = field
    ctx.fillRect(0, 0, w, h)
    weave(ctx, w, h, 0.09)
    grain(ctx, w, h, 20)
    tibeb(ctx, 0, 0, w, 56)
    tibeb(ctx, 0, h - 96, w, 56)
    drawCross(ctx, w / 2, 260, 190, '#e2b34a', field)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#f1dfb4'
    fitFont(ctx, label, w - 30, 56, ETHIOPIC, 700)
    ctx.fillText(label, w / 2, 500)
    ctx.fillStyle = '#e2b34a'
    for (let x = 8; x < w; x += 20) ctx.fillRect(x, h - 40, 8, 40)
  })
}

/** Latticed Ethiopian processional cross. */
export function drawCross(ctx, cx, cy, size, color, hole) {
  const u = size / 10
  const diamond = (x, y, r, fill) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.moveTo(x, y - r)
    ctx.lineTo(x + r, y)
    ctx.lineTo(x, y + r)
    ctx.lineTo(x - r, y)
    ctx.closePath()
    ctx.fill()
  }
  diamond(cx, cy, u * 3.8, color)
  diamond(cx, cy, u * 2.8, hole)
  ctx.fillStyle = color
  ctx.fillRect(cx - u * 0.55, cy - u * 5, u * 1.1, u * 10)
  ctx.fillRect(cx - u * 4.6, cy - u * 0.55, u * 9.2, u * 1.1)
  diamond(cx, cy, u * 1.5, color)
  diamond(cx, cy, u * 0.6, hole)
  for (const [x, y] of [[0, -5], [-4.6, 0], [4.6, 0]]) {
    diamond(cx + x * u, cy + y * u, u * 1.15, color)
    diamond(cx + x * u, cy + y * u, u * 0.4, hole)
  }
  for (const [x, y] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) {
    diamond(cx + x * u, cy + y * u, u * 0.85, color)
  }
}

export function crossCutout() {
  return canvasTexture('cross-cutout', 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    drawCross(ctx, w / 2, h / 2, 490, '#ffffff', 'rgba(0,0,0,0)')
    // punch the openwork back out
    ctx.globalCompositeOperation = 'destination-out'
    const u = 49
    ctx.lineWidth = u * 0.22
    ctx.beginPath()
    ctx.arc(w / 2, h / 2, u * 1.95, 0, Math.PI * 2)
    ctx.stroke()
  })
}

export function glowTexture() {
  return canvasTexture('glow', 128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    g.addColorStop(0, 'rgba(255,222,160,0.9)')
    g.addColorStop(0.35, 'rgba(255,170,90,0.35)')
    g.addColorStop(1, 'rgba(255,140,60,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
  })
}

export function shadowTexture() {
  return canvasTexture('blob-shadow', 128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    g.addColorStop(0, 'rgba(0,0,0,0.7)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
  })
}

/** Woven grass basketry for the mesob. */
export function basketTexture() {
  return canvasTexture(
    'basket',
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#c59a55'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 8) {
        const band = Math.floor(y / 32) % 4
        const colors = ['#b98a45', '#8c2b22', '#d0ab66', '#25603f']
        for (let x = (y / 8) % 2 ? 8 : 0; x < w; x += 16) {
          ctx.fillStyle = (x / 8 + y / 16) % 3 === 0 ? colors[band] : '#c59a55'
          ctx.fillRect(x, y, 14, 7)
        }
      }
      grain(ctx, w, h, 30, 3)
    },
    { repeat: [2, 1] },
  )
}
