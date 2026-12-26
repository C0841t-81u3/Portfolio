import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import useAudio from '../hooks/useAudio.js'
import {
  ARCHES,
  CHAPTERS,
  EXHIBITS,
  EXHIBIT_BY_ID,
  HALL_HALF,
  START,
  THRONE_GATE_Z,
  THRONE_HALF,
  chapterAt,
  constrain,
  routeTo,
} from '../game/layout.js'
import { input, player } from '../game/runtime.js'
import { useExperience } from '../state/experienceContext.js'
import { panelMetrics } from '../game/panel.js'
import Character from './Character.jsx'

const { damp, clamp, lerp } = THREE.MathUtils
const WALK = 2.3
const RUN = 4.5
const FAR_TRAVEL = 30

const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const dampAngle = (a, b, rate, dt) => a + angleDelta(a, b) * (1 - Math.exp(-rate * dt))

const _v = new THREE.Vector3()
const _look = new THREE.Vector3()
const _pos = new THREE.Vector3()
const _ray = new THREE.Raycaster()

/** Where the camera stands to read an exhibit so it fills the space the panel leaves free. */
function exhibitView(e, width, height, fov, outPos, outLook) {
  const panel = panelMetrics(width, height)
  const availW = (width - panel.side) / height
  const availH = (height - panel.bottom) / height
  const t = Math.tan(THREE.MathUtils.degToRad(fov / 2))
  const [w, h] = e.size
  const max = e.kind === 'contact' ? 17 : 11
  const d = clamp(Math.max((h * 0.6) / (t * availH), (w * 0.6) / (t * availW)), 3.6, max)
  outLook.set(e.pos[0], e.pos[1], e.pos[2])
  const eye = e.kind === 'contact' ? 3.6 : clamp(e.pos[1] - 0.1, 2.1, 3.1)
  outPos.set(e.pos[0] + Math.sin(e.facing) * d, eye, e.pos[2] + Math.cos(e.facing) * d)
}

function keepCameraInside(p) {
  if (p.z < -0.8) {
    const throne = p.z < THRONE_GATE_Z - 0.8
    const half = (throne ? THRONE_HALF : HALL_HALF) - 0.7
    p.x = clamp(p.x, -half, half)
    p.y = Math.min(p.y, throne ? 11 : 7.6)
  }
  if (Math.abs(p.z) < 1.5) {
    p.x = clamp(p.x, -1.7, 1.7)
    p.y = Math.min(p.y, 4.4)
  }
  for (const a of ARCHES) {
    if (Math.abs(p.z - a.z) < 0.9) {
      p.x = clamp(p.x, -2.5, 2.5)
      p.y = Math.min(p.y, 5.2)
    }
  }
  p.y = Math.max(p.y, 0.5)
}

export default function PlayerRig() {
  const character = useRef(null)
  const get = useThree((s) => s.get)
  const experience = useExperience()
  const { muted, travel } = experience
  const audio = useAudio({ muted })
  const xp = useRef(experience)
  const state = useRef({
    yaw: 0,
    pitch: 0.17,
    path: [],
    faceId: null,
    scroll: 0,
    vx: 0,
    vz: 0,
    sinceDrag: 9,
    stuck: 0,
    follow: 0,
    ox: 0,
    oy: 0,
    look: new THREE.Vector3(0, 7, 0),
    placed: false,
    zone: 'outside',
    fadeTimer: null,
  })

  useEffect(() => {
    xp.current = experience
  })

  useEffect(() => {
    audio.setMuted(muted)
  }, [audio, muted])

  // Guided walking: chapter rail, hotkeys, prompts, tour buttons.
  useEffect(() => {
    if (!travel.type) return undefined
    const s = state.current
    let target = null
    let faceId = null
    if (travel.type === 'exhibit') {
      const e = EXHIBIT_BY_ID[travel.id]
      target = e.stand
      faceId = e.id
    } else if (travel.type === 'chapter') {
      const c = CHAPTERS[travel.id]
      target = [0, c.z]
    } else if (travel.type === 'point') {
      target = travel.id
    } else if (travel.type === 'enter') {
      target = [0, -9]
    }
    if (!target) return undefined
    player.gateOpen = player.gateOpen || target[1] < 0 || player.z < 0
    s.scroll = 0
    s.faceId = faceId

    const walk = () => {
      s.path = routeTo(player, target)
      s.stuck = 0
    }
    // A chapter behind the visitor is also reached by a jump, so they always walk
    // into it facing forward instead of marching back toward the camera.
    const behind = travel.type === 'chapter' && target[1] > player.z + 6
    if (travel.type !== 'enter' && (behind || Math.abs(target[1] - player.z) > FAR_TRAVEL)) {
      // Too far to stroll: dip to black and arrive a few steps short.
      const dir = behind || target[1] < player.z ? -1 : 1
      xp.current.setFading(true)
      const timer = setTimeout(() => {
        player.x = 0
        player.z = target[1] - dir * 4.5
        ;[player.x, player.z] = constrain(player.x, player.z, player.x, player.z, true)
        player.heading = dir < 0 ? Math.PI : 0
        s.yaw = 0
        s.placed = false
        walk()
        xp.current.setFading(false)
      }, 380)
      return () => {
        clearTimeout(timer)
        xp.current.setFading(false)
      }
    }
    walk()
    return undefined
  }, [travel])

  // Contacting the throne comes with a bow.
  const activeId = experience.activeId
  useEffect(() => {
    if (activeId === 'contact') player.bowUntil = performance.now() + 3600
  }, [activeId])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      const x = xp.current
      if (e.key === 'Escape') x.close()
      else if ((e.code === 'KeyE' || e.key === 'Enter') && !e.target?.closest?.('button, a')) {
        if (x.activeId) x.close()
        else if (x.nearId) x.openExhibit(x.nearId)
        else if (!x.started) x.go('enter')
      } else if (/^[1-7]$/.test(e.key)) {
        const index = Number(e.key) - 1
        if (CHAPTERS[index]) x.goChapter(index)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Gamepad buttons are edge-triggered.
  const pad = useRef({ a: false, b: false })

  function handleTap(tap, camera) {
    const x = xp.current
    _ray.setFromCamera(tap, camera)
    const { origin, direction } = _ray.ray
    let best = null
    let bestDist = 26
    for (const e of EXHIBITS) {
      _v.set(...e.pos)
      const along = _v.clone().sub(origin).dot(direction)
      if (along < 0 || along > bestDist) continue
      const radius = e.kind === 'contact' ? 2.2 : Math.min(e.size[0], e.size[1]) * 0.55
      if (_ray.ray.distanceToPoint(_v) < radius) {
        best = e
        bestDist = along
      }
    }
    if (best) {
      x.openExhibit(best.id)
      return
    }
    if (direction.y > -0.03) return
    const t = -origin.y / direction.y
    if (t > 40) return
    const px = origin.x + direction.x * t
    const pz = origin.z + direction.z * t
    const open = player.gateOpen || pz < 0
    const [cx, cz] = constrain(px, pz, px, pz, open)
    x.close()
    x.go('point', [cx, cz])
  }

  useFrame((_, delta) => {
    const { camera, size, clock } = get()
    const dt = Math.min(delta, 0.05)
    const s = state.current
    const x = xp.current
    const t = clock.elapsedTime
    const portrait = size.width < size.height

    /* ---------- read the controls ---------- */
    const k = input.keys
    let ix = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0)
    let iy = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0)
    let running = k.has('ShiftLeft') || k.has('ShiftRight')
    const jm = Math.hypot(input.joy.x, input.joy.y)
    if (jm > 0.12) {
      ix = input.joy.x
      iy = input.joy.y
      running = jm > 0.94
    }
    const gp = navigator.getGamepads?.()?.[0]
    if (gp) {
      const dead = (v) => (Math.abs(v) > 0.18 ? v : 0)
      const gx = dead(gp.axes[0] ?? 0)
      const gy = -dead(gp.axes[1] ?? 0)
      if (gx || gy) {
        ix = gx
        iy = gy
        running = Math.hypot(gx, gy) > 0.94 || gp.buttons[7]?.pressed
      }
      input.look.dx += dead(gp.axes[2] ?? 0) * 520 * dt
      input.look.dy += dead(gp.axes[3] ?? 0) * 300 * dt
      const a = !!gp.buttons[0]?.pressed
      const b = !!gp.buttons[1]?.pressed
      if (a && !pad.current.a) {
        if (!x.started) x.go('enter')
        else if (x.activeId) x.close()
        else if (x.nearId) x.openExhibit(x.nearId)
      }
      if (b && !pad.current.b) x.close()
      pad.current.a = a
      pad.current.b = b
    }
    const manual = Math.hypot(ix, iy) > 0.05

    if (manual || input.wheel) {
      if (!x.started) x.setStarted(true)
      if (x.activeId) x.close()
      s.path = []
      s.faceId = null
    }
    if (input.wheel) {
      s.scroll = clamp(s.scroll + input.wheel * 0.012, -18, 18)
      input.wheel = 0
    }
    if (manual) s.scroll = 0

    if (input.look.dx || input.look.dy) {
      if (x.activeId) x.close()
      s.yaw -= input.look.dx * 0.0052
      s.pitch = clamp(s.pitch + input.look.dy * 0.0035, -0.16, 0.72)
      input.look.dx = input.look.dy = 0
      s.sinceDrag = 0
    } else s.sinceDrag += dt

    if (input.tap) {
      const tap = input.tap
      input.tap = null
      if (x.started) handleTap(tap, camera)
    }

    /* ---------- decide where to walk ---------- */
    let tx = 0
    let tz = 0
    if (manual) {
      const m = Math.hypot(ix, iy)
      const mag = Math.min(1, m)
      const speed = (running ? RUN : WALK) * (running ? 1 : mag)
      const sin = Math.sin(s.yaw)
      const cos = Math.cos(s.yaw)
      tx = ((-sin * iy + cos * ix) / m) * speed
      tz = ((-cos * iy - sin * ix) / m) * speed
    } else if (Math.abs(s.scroll) > 0.12) {
      const dir = Math.sign(s.scroll)
      const speed = Math.min(RUN, 1.4 + Math.abs(s.scroll) * 1.5)
      // drift toward the middle so scrolling always passes through the arches
      tx = clamp(-player.x * 1.4, -2.6, 2.6)
      tz = -dir * speed
      if (dir > 0 && player.z > 0 && player.z < 9) player.gateOpen = true
    } else if (s.path.length) {
      const [wx, wz] = s.path[0]
      const dx = wx - player.x
      const dz = wz - player.z
      const d = Math.hypot(dx, dz)
      const last = s.path.length === 1
      if (d < (last ? 0.2 : 0.7)) {
        s.path.shift()
      } else {
        let remaining = d
        for (let i = 1; i < s.path.length; i++) {
          remaining += Math.hypot(s.path[i][0] - s.path[i - 1][0], s.path[i][1] - s.path[i - 1][1])
        }
        const speed = remaining > 8 ? RUN : Math.min(WALK, 0.7 + remaining * 1.6)
        tx = (dx / d) * speed
        tz = (dz / d) * speed
      }
    }

    s.vx = damp(s.vx, tx, 11, dt)
    s.vz = damp(s.vz, tz, 11, dt)
    const before = { x: player.x, z: player.z }
    ;[player.x, player.z] = constrain(
      before.x,
      before.z,
      before.x + s.vx * dt,
      before.z + s.vz * dt,
      player.gateOpen,
    )
    const moved = Math.hypot(player.x - before.x, player.z - before.z)
    player.speed = dt > 0 ? moved / dt : 0
    if (Math.abs(s.scroll) > 0.12) {
      s.scroll -= Math.sign(s.scroll) * moved
      if (player.speed < 0.2 && Math.hypot(s.vx, s.vz) > 1) s.scroll = 0
    }
    if (s.path.length && player.speed < 0.25) {
      s.stuck += dt
      if (s.stuck > 0.8) {
        s.path.shift()
        s.stuck = 0
      }
    } else s.stuck = 0

    const faced = EXHIBIT_BY_ID[x.activeId ?? s.faceId]
    if (player.speed > 0.35) {
      player.heading = dampAngle(player.heading, Math.atan2(s.vx, s.vz), 11, dt)
    } else if (faced && !s.path.length) {
      player.heading = dampAngle(
        player.heading,
        Math.atan2(faced.pos[0] - player.x, faced.pos[2] - player.z),
        7,
        dt,
      )
    }

    const c = character.current
    if (c?.group) {
      c.group.position.set(player.x, 0, player.z)
      c.group.rotation.y = player.heading
      c.update(dt, player.speed, t, performance.now() < player.bowUntil && player.speed < 0.4)
    }

    if (x.started && player.z < 9 && player.z > 1) player.gateOpen = true
    if (player.gateOpen && s.zone === 'outside' && !s.creaked) {
      s.creaked = true
      audio.playGate()
    }

    /* ---------- camera ---------- */
    const fov = portrait ? 68 : 54
    const ox0 = s.ox
    const active = EXHIBIT_BY_ID[x.activeId]
    const panel = active ? panelMetrics(size.width, size.height) : { side: 0, bottom: 0 }

    if (!x.started) {
      // opening shot of the castle
      const sway = Math.sin(t * 0.16)
      _pos.set(sway * 3.2, portrait ? 6.4 : 4.4, START.z + (portrait ? 19 : 9.5))
      _look.set(0, portrait ? 7 : 7.2, 0)
      s.follow = 0
    } else if (active) {
      exhibitView(active, size.width, size.height, fov, _pos, _look)
      s.follow = 0
    } else {
      // Look down the hall by default, without fighting the player's own drag.
      const scrolling = Math.abs(s.scroll) > 0.12
      if (s.sinceDrag > 1.3 && (scrolling || s.path.length || (iy > 0.3 && Math.abs(ix) < 0.35))) {
        const forward = s.path.length || scrolling ? 0 : Math.cos(s.yaw) >= 0 ? 0 : Math.PI
        s.yaw = dampAngle(s.yaw, forward, 1.8, dt)
        s.pitch = damp(s.pitch, 0.17, 1.2, dt)
      }
      s.follow = Math.min(1, s.follow + dt * 0.55)
      // the throne is tall: back off and tip the view up as the visitor enters its court
      const court = THREE.MathUtils.smoothstep(THRONE_GATE_Z - player.z, -2, 9)
      const dist = (portrait ? 5.6 : 4.9) + court * 1.8
      const cp = Math.cos(s.pitch)
      _pos.set(
        player.x + Math.sin(s.yaw) * cp * dist,
        1.55 + Math.sin(s.pitch) * dist,
        player.z + Math.cos(s.yaw) * cp * dist,
      )
      keepCameraInside(_pos)
      _look.set(
        player.x - Math.sin(s.yaw) * 2.6,
        1.75 - Math.sin(s.pitch) * 1.1,
        player.z - Math.cos(s.yaw) * 2.6,
      )
      _look.y += court * 1.5
    }

    const rate = !s.placed ? 1000 : !x.started ? 2 : active ? 3.6 : lerp(2.5, 9, s.follow)
    camera.position.x = damp(camera.position.x, _pos.x, rate, dt)
    camera.position.y = damp(camera.position.y, _pos.y, rate, dt)
    camera.position.z = damp(camera.position.z, _pos.z, rate, dt)
    s.look.x = damp(s.look.x, _look.x, rate * 1.15, dt)
    s.look.y = damp(s.look.y, _look.y, rate * 1.15, dt)
    s.look.z = damp(s.look.z, _look.z, rate * 1.15, dt)
    camera.lookAt(s.look)
    s.placed = true

    // slide the picture out from under the reading panel
    s.ox = damp(s.ox, panel.side / 2, 6, dt)
    s.oy = damp(s.oy, panel.bottom / 2, 6, dt)
    if (camera.fov !== fov) camera.fov = fov
    if (Math.abs(s.ox) > 0.5 || Math.abs(s.oy) > 0.5 || Math.abs(ox0) > 0.5) {
      camera.setViewOffset(size.width, size.height, s.ox, s.oy, size.width, size.height)
    } else {
      camera.clearViewOffset()
      camera.aspect = size.width / size.height
      camera.updateProjectionMatrix()
    }

    /* ---------- report back to the interface ---------- */
    let near = null
    let best = Infinity
    for (const e of EXHIBITS) {
      const d = Math.hypot(player.x - e.near[0], player.z - e.near[1])
      if (d < e.reach && d < best) {
        best = d
        near = e.id
      }
    }
    if (near !== x.nearId) x.setNearId(near)
    const chapter = chapterAt(player.z)
    if (chapter !== x.chapter) x.setChapter(chapter)

    const zone = player.z > 2.5 ? 'outside' : player.z < -2.5 ? 'inside' : 'gate'
    if (zone === 'gate') audio.crossfadeOutsideToInside((2.5 - player.z) / 5)
    else if (zone !== s.zone) {
      if (zone === 'inside') {
        audio.playEnter()
        audio.startInside()
      } else audio.startOutside()
    } else if (zone === 'outside') {
      audio.setGateProximity(1 - player.z / 20)
    }
    if (zone !== 'gate') s.zone = zone
  })

  // The visitor starts with their back to the camera, facing the castle.
  return <Character ref={character} />
}
