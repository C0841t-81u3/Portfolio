import { useEffect } from 'react'
import { input, resetInput } from './runtime.js'

const IGNORE = 'button, a, input, textarea, select, [data-no-look]'
const GAME_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'ShiftLeft', 'ShiftRight', 'Space',
])

/** Keyboard, mouse drag, tap-to-walk and scroll wheel, written into the shared input object. */
export default function useInput() {
  useEffect(() => {
    const typing = (e) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)

    const keyDown = (e) => {
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return
      if (!GAME_KEYS.has(e.code)) return
      if (e.code.startsWith('Arrow') && e.target?.closest?.('[data-no-look]')) return
      input.keys.add(e.code)
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
    }
    const keyUp = (e) => input.keys.delete(e.code)

    let drag = null
    const down = (e) => {
      if (e.target?.closest?.(IGNORE) || drag) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false }
    }
    const move = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true
      if (drag.moved) {
        input.look.dx += dx
        input.look.dy += dy
        document.body.style.cursor = 'grabbing'
      }
    }
    const up = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      if (e.type === 'pointerup' && !drag.moved && performance.now() - drag.t < 500) {
        input.tap = {
          x: (e.clientX / window.innerWidth) * 2 - 1,
          y: -(e.clientY / window.innerHeight) * 2 + 1,
        }
      }
      drag = null
      document.body.style.cursor = 'default'
    }
    const wheel = (e) => {
      if (e.target?.closest?.('[data-no-look]')) return
      e.preventDefault()
      if (e.ctrlKey) return
      const unit = e.deltaMode === 1 ? 32 : 1
      input.wheel += e.deltaY * unit
    }
    const blur = () => resetInput()

    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('blur', blur)
      resetInput()
    }
  }, [])
}
