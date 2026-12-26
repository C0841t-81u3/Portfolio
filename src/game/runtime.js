import { START } from './layout.js'

/** Per-frame values shared between the scene and the on-screen controls (not React state). */
export const player = {
  x: START.x,
  z: START.z,
  heading: Math.PI,
  speed: 0,
  bowUntil: 0,
  gateOpen: false,
}

export const input = {
  keys: new Set(),
  joy: { x: 0, y: 0 },
  look: { dx: 0, dy: 0 },
  wheel: 0,
  tap: null,
}

export function resetInput() {
  input.keys.clear()
  input.joy.x = 0
  input.joy.y = 0
}

export const isTouchDevice = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** Phones and small tablets get lighter textures, no real-time shadows and no bloom. */
export const LOW_QUALITY =
  typeof window !== 'undefined' &&
  (isTouchDevice() || Math.min(window.innerWidth, window.innerHeight) < 600)

