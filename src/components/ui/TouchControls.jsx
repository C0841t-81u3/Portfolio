import { useEffect, useRef, useState } from 'react'
import { input } from '../../game/runtime.js'

const RADIUS = 46

/** Thumb stick: push to walk, push all the way to run. */
export default function Joystick() {
  const base = useRef(null)
  const pointer = useRef(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  const release = () => {
    pointer.current = null
    input.joy.x = input.joy.y = 0
    setKnob({ x: 0, y: 0 })
  }

  useEffect(
    () => () => {
      input.joy.x = input.joy.y = 0
    },
    [],
  )

  const track = (e) => {
    const r = base.current.getBoundingClientRect()
    let dx = e.clientX - (r.left + r.width / 2)
    let dy = e.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy)
    if (d > RADIUS) {
      dx *= RADIUS / d
      dy *= RADIUS / d
    }
    input.joy.x = dx / RADIUS
    input.joy.y = -dy / RADIUS
    setKnob({ x: dx, y: dy })
  }

  return (
    <div
      ref={base}
      data-no-look
      role="application"
      aria-label="Walk joystick"
      className="pointer-events-auto relative h-32 w-32 touch-none rounded-full border border-[#d8a74e]/45 bg-[#140d08]/55 backdrop-blur-sm"
      onPointerDown={(e) => {
        pointer.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        track(e)
      }}
      onPointerMove={(e) => pointer.current === e.pointerId && track(e)}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="absolute top-1/2 left-1/2 h-14 w-14 rounded-full border border-[#f0d69a]/70 bg-gradient-to-b from-[#e6bd6a]/85 to-[#8c6427]/85 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  )
}
