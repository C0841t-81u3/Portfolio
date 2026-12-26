import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { usePhotoSets } from './materials.js'

const ROCK = ['carved_rock']

function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const SKY_FRAG = /* glsl */ `
  varying vec3 vDir;
  void main() {
    float h = max(vDir.y, 0.0);
    vec3 col = mix(vec3(0.95, 0.52, 0.27), vec3(0.55, 0.27, 0.36), smoothstep(0.0, 0.14, h));
    col = mix(col, vec3(0.16, 0.14, 0.33), smoothstep(0.1, 0.38, h));
    col = mix(col, vec3(0.035, 0.045, 0.13), smoothstep(0.35, 0.85, h));
    float sun = max(dot(vDir, normalize(vec3(-0.55, 0.1, -0.83))), 0.0);
    col += vec3(1.0, 0.62, 0.28) * pow(sun, 14.0) * 0.55 + vec3(1.0, 0.85, 0.6) * pow(sun, 900.0);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/** Flat-topped highland ambas, as seen across northern Ethiopia. */
function ridge(radius, base, height, seed, color) {
  const rand = seeded(seed)
  const steps = 200
  const heights = []
  let h = 0.4
  let plateau = 0
  for (let i = 0; i < steps; i++) {
    if (plateau <= 0) {
      h = rand() * rand() * 1.2 + 0.12
      plateau = 3 + Math.floor(rand() * 11)
    }
    plateau--
    heights.push(h + rand() * 0.04)
  }
  const position = []
  const uv = []
  for (let i = 0; i < steps; i++) {
    const a0 = (i / steps) * Math.PI * 2
    const a1 = ((i + 1) / steps) * Math.PI * 2
    const h0 = base + heights[i] * height
    const h1 = base + heights[(i + 1) % steps] * height
    const p0 = [Math.sin(a0) * radius, -5, Math.cos(a0) * radius]
    const p1 = [Math.sin(a1) * radius, -5, Math.cos(a1) * radius]
    const q0 = [p0[0], h0, p0[2]]
    const q1 = [p1[0], h1, p1[2]]
    position.push(...p0, ...q0, ...p1, ...p1, ...q0, ...q1)
    // rock strata at a steady scale along the ridge
    const u0 = (a0 * radius) / 34
    const u1 = (a1 * radius) / 34
    uv.push(u0, 0, u0, (h0 + 5) / 34, u1, 0, u1, 0, u0, (h0 + 5) / 34, u1, (h1 + 5) / 34)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  // the scan darkens whatever it is tinted with, so brighten the tint to match
  return { geometry: g, color: new THREE.Color(color).multiplyScalar(2.6) }
}

export default function Sky() {
  const group = useRef()
  const { carved_rock: rock } = usePhotoSets(ROCK)
  const { stars, ridges } = useMemo(() => {
    const rand = seeded(202612)
    const points = []
    for (let i = 0; i < 500; i++) {
      const theta = rand() * Math.PI * 2
      const y = 0.3 + rand() * 0.7
      const r = Math.sqrt(1 - y * y)
      points.push(Math.cos(theta) * r * 280, y * 280, Math.sin(theta) * r * 280)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    return {
      stars: g,
      ridges: [ridge(260, 6, 36, 7, '#5b3550'), ridge(225, 1, 24, 19, '#3b2438'), ridge(190, -2, 14, 31, '#241722')],
    }
  }, [])

  useFrame(({ camera }) => {
    if (!group.current) return
    group.current.visible = camera.position.z > -14
    group.current.position.set(camera.position.x, 0, camera.position.z)
  })

  return (
    <group ref={group}>
      <mesh renderOrder={-10}>
        <sphereGeometry args={[320, 32, 20]} />
        <shaderMaterial vertexShader={SKY_VERT} fragmentShader={SKY_FRAG} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial size={1.3} sizeAttenuation={false} color="#fff3df" transparent opacity={0.75} fog={false} depthWrite={false} />
      </points>
      {ridges.map((r) => (
        <mesh key={r.geometry.uuid} geometry={r.geometry}>
          <meshBasicMaterial map={rock.map} color={r.color} fog={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}
