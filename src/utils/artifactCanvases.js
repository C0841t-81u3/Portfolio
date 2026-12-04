import * as THREE from 'three'

/**
 * Creates a live-updating 512x352 CanvasTexture rendering an 18x9 binary matrix (0 & 1)
 * whose bits randomly flip and flash amber-gold before decaying back to phosphor tones.
 */
export function createBinaryMatrixPlate() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 352
  const ctx = canvas.getContext('2d')

  const cols = 18
  const rows = 9
  const total = cols * rows
  const bits = new Uint8Array(total)
  const heat = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    bits[i] = Math.random() > 0.5 ? 1 : 0
    heat[i] = Math.random() * 0.5
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const draw = (boost = false) => {
    const w = canvas.width
    const h = canvas.height
    ctx.fillStyle = '#090d12'
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = 'rgba(200, 164, 100, 0.4)'
    ctx.lineWidth = 2
    ctx.strokeRect(10, 10, w - 20, h - 20)

    ctx.fillStyle = 'rgba(200, 164, 100, 0.14)'
    ctx.fillRect(12, 12, w - 24, 34)

    ctx.font = 'bold 15px monospace'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#e6c88a'
    ctx.fillText('0x01 // PROJECTS.BIN', 24, 30)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#89c496'
    ctx.fillText('LIVE_MEM', w - 24, 30)

    const startX = 28
    const startY = 74
    const cellW = (w - 56) / cols
    const cellH = (h - 92) / rows

    ctx.font = 'bold 21px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c
        const val = bits[idx]
        const hVal = Math.min(1, heat[idx] + (boost ? 0.18 : 0))
        if (hVal > 0.65) {
          ctx.fillStyle = '#fef0b8'
        } else if (val === 1) {
          ctx.fillStyle = `rgba(148, 214, 164, ${0.55 + hVal * 0.42})`
        } else {
          ctx.fillStyle = `rgba(204, 168, 104, ${0.38 + hVal * 0.45})`
        }
        ctx.fillText(val ? '1' : '0', startX + (c + 0.5) * cellW, startY + (r + 0.5) * cellH)
      }
    }
    texture.needsUpdate = true
  }

  const step = (boost = false) => {
    for (let i = 0; i < heat.length; i++) {
      heat[i] = Math.max(0, heat[i] - 0.14)
    }
    const flips = boost ? 9 : 5
    for (let f = 0; f < flips; f++) {
      const idx = Math.floor(Math.random() * bits.length)
      bits[idx] = bits[idx] ^ 1
      heat[idx] = 1.0
    }
    draw(boost)
  }

  draw(false)
  return { texture, step, dispose: () => texture.dispose() }
}

/**
 * Creates a live-updating 512x352 CanvasTexture rendering an animated brass telegraph
 * dispatch screen with expanding transmission arcs.
 */
export function createDispatchPlate() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 352
  const ctx = canvas.getContext('2d')

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const draw = (wavePhase = 0) => {
    const w = canvas.width
    const h = canvas.height
    ctx.fillStyle = '#110d0a'
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = 'rgba(216, 170, 96, 0.45)'
    ctx.lineWidth = 2
    ctx.strokeRect(12, 12, w - 24, h - 24)

    ctx.font = 'bold 15px monospace'
    ctx.fillStyle = '#e8c688'
    ctx.textAlign = 'left'
    ctx.fillText('SIGNAL // DISPATCH', 26, 38)

    const cx = w / 2
    const cy = 152
    for (let i = 0; i < 4; i++) {
      const r = 24 + ((i * 26 + wavePhase * 40) % 104)
      const alpha = Math.max(0, 1 - r / 112)
      ctx.beginPath()
      ctx.arc(cx, cy, r, -Math.PI * 0.85, -Math.PI * 0.15)
      ctx.strokeStyle = `rgba(235, 180, 92, ${alpha * 0.85})`
      ctx.lineWidth = 3
      ctx.stroke()
    }

    ctx.beginPath()
    ctx.arc(cx, cy, 8, 0, Math.PI * 2)
    ctx.fillStyle = '#ffd588'
    ctx.fill()

    ctx.textAlign = 'center'
    ctx.font = 'bold 20px Georgia, serif'
    ctx.fillStyle = '#f2e6d0'
    ctx.fillText('OPEN CHANNEL', cx, 212)

    ctx.font = '15px monospace'
    ctx.fillStyle = '#d4a656'
    ctx.fillText('abelalex2098@gmail.com', cx, 250)
    ctx.fillStyle = '#9ca8b8'
    ctx.fillText('GITHUB  ·  LINKEDIN  ·  X', cx, 286)

    texture.needsUpdate = true
  }

  draw(0)
  return { texture, draw, dispose: () => texture.dispose() }
}

/** Creates the illuminated double-page parchment engineer codex texture for the About pedestal. */
export function createCodexPageTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 352
  const ctx = c.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, c.width, 0)
  grad.addColorStop(0, '#cfc1a6')
  grad.addColorStop(0.47, '#dfd3ba')
  grad.addColorStop(0.5, '#9f8f73')
  grad.addColorStop(0.53, '#dfd3ba')
  grad.addColorStop(1, '#cbbca0')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, c.width, c.height)

  ctx.strokeStyle = '#5c4628'
  ctx.lineWidth = 2
  ctx.strokeRect(18, 18, 222, 316)
  ctx.strokeRect(272, 18, 222, 316)

  ctx.beginPath()
  ctx.arc(129, 118, 44, 0, Math.PI * 2)
  ctx.strokeStyle = '#785626'
  ctx.lineWidth = 2.5
  ctx.stroke()

  ctx.font = 'bold 34px Georgia, serif'
  ctx.fillStyle = '#2b2012'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('AA', 129, 120)

  ctx.font = 'bold 16px Georgia, serif'
  ctx.fillText('ABEL ALEMAYEHU', 129, 192)
  ctx.font = '13px monospace'
  ctx.fillStyle = '#594225'
  ctx.fillText('@C0841t-81u3', 129, 220)
  ctx.fillText('ADDIS ABABA · ET', 129, 246)
  ctx.fillText('B.SC. COMP. SCI.', 129, 272)

  ctx.textAlign = 'left'
  ctx.font = 'bold 14px Georgia, serif'
  ctx.fillStyle = '#2b2012'
  ctx.fillText('ENGINEER DOSSIER', 292, 54)

  ctx.strokeStyle = '#8b6a3b'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(292, 68)
  ctx.lineTo(474, 68)
  ctx.stroke()

  const lines = [
    '01 · QNX 8.0 RTOS & IPC',
    '02 · C++20 / RUST / ABI',
    '03 · OPENGL 4.5 & PBR',
    '04 · ECC RFID & RE TOOLS',
    '05 · FULL-STACK SYSTEMS',
  ]
  ctx.font = '13px monospace'
  ctx.fillStyle = '#382a18'
  lines.forEach((line, i) => {
    ctx.fillText(line, 292, 102 + i * 28)
  })

  ctx.beginPath()
  ctx.arc(432, 276, 26, 0, Math.PI * 2)
  ctx.fillStyle = '#8b2e2e'
  ctx.fill()
  ctx.strokeStyle = '#b8893c'
  ctx.lineWidth = 3
  ctx.stroke()

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Creates the gold-traced silicon processor PCB texture for the Skills pedestal. */
export function createProcessorPcbTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')

  ctx.fillStyle = '#0d1413'
  ctx.fillRect(0, 0, 512, 512)

  ctx.strokeStyle = 'rgba(216, 172, 86, 0.65)'
  ctx.lineWidth = 2.5
  ctx.strokeRect(18, 18, 476, 476)

  ctx.strokeStyle = '#d4a656'
  ctx.lineWidth = 2
  for (let i = 0; i < 14; i++) {
    const off = 90 + i * 24
    ctx.beginPath()
    ctx.moveTo(off, 32)
    ctx.lineTo(off, 148)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(off, 364)
    ctx.lineTo(off, 480)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(32, off)
    ctx.lineTo(148, off)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(364, off)
    ctx.lineTo(480, off)
    ctx.stroke()

    ctx.fillStyle = '#ecc878'
    ctx.fillRect(off - 4, 24, 8, 14)
    ctx.fillRect(off - 4, 474, 8, 14)
    ctx.fillRect(24, off - 4, 14, 8)
    ctx.fillRect(474, off - 4, 14, 8)
  }

  ctx.font = 'bold 18px monospace'
  ctx.fillStyle = '#e5c687'
  ctx.textAlign = 'center'
  ctx.fillText('C++20  ·  RUST  ·  C11 ABI', 256, 78)
  ctx.fillText('QNX 8.0  ·  GL 4.5  ·  ECC', 256, 444)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
