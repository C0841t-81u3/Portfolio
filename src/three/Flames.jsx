import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { glowTexture } from './art.js'

const FLAME_VERT = /* glsl */ `
  attribute vec4 aFlame; // xyz position, w size
  uniform float uTime;
  varying vec2 vUv;
  varying float vSeed;
  varying float vDist;
  void main() {
    vUv = uv;
    vSeed = fract(aFlame.x * 0.37 + aFlame.z * 0.91) * 20.0;
    vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
    float flick = 1.0 + 0.12 * sin(uTime * 9.0 + vSeed) + 0.07 * sin(uTime * 17.0 + vSeed * 3.0);
    vec3 world = aFlame.xyz + right * position.x * aFlame.w * 0.62
      + vec3(0.0, position.y * aFlame.w * flick, 0.0);
    vec4 mv = viewMatrix * vec4(world, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`

const FLAME_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vSeed;
  varying float vDist;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    vec2 uv = vUv;
    float n = noise(vec2(uv.x * 4.0 + vSeed, uv.y * 3.0 - uTime * 3.2));
    float n2 = noise(vec2(uv.x * 9.0 - vSeed, uv.y * 7.0 - uTime * 5.5));
    float x = (uv.x - 0.5) * 2.0 + (n - 0.5) * 0.7 * uv.y;
    float width = 0.78 * (1.0 - uv.y) * smoothstep(0.0, 0.22, uv.y) + 0.12 * (1.0 - uv.y);
    float body = smoothstep(width, width * 0.25, abs(x));
    body *= smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.45, uv.y + (n2 - 0.5) * 0.45);
    float core = smoothstep(0.55, 0.0, abs(x) / max(width, 0.01)) * smoothstep(0.55, 0.1, uv.y);
    vec3 color = mix(vec3(0.95, 0.22, 0.02), vec3(1.0, 0.62, 0.1), body);
    color = mix(color, vec3(1.0, 0.93, 0.66), core);
    float fade = 1.0 - smoothstep(55.0, 110.0, vDist);
    gl_FragColor = vec4(color * 1.35, body * fade);
  }
`

const HALO_VERT = /* glsl */ `
  attribute vec4 aFlame;
  uniform float uTime;
  varying vec2 vUv;
  varying float vFade;
  void main() {
    vUv = uv;
    vec4 mv = viewMatrix * vec4(aFlame.xyz + vec3(0.0, aFlame.w * 0.35, 0.0), 1.0);
    float flick = 1.0 + 0.06 * sin(uTime * 8.0 + aFlame.z);
    mv.xy += position.xy * aFlame.w * 2.3 * flick;
    mv.z += 0.35;
    vFade = (1.0 - smoothstep(60.0, 130.0, -mv.z)) * smoothstep(0.6, 3.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const HALO_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying float vFade;
  void main() {
    vec4 t = texture2D(uMap, vUv);
    gl_FragColor = vec4(t.rgb, t.a * 0.42 * vFade);
  }
`

function instanced(base, data) {
  const g = new THREE.InstancedBufferGeometry()
  g.index = base.index
  g.setAttribute('position', base.attributes.position)
  g.setAttribute('uv', base.attributes.uv)
  g.setAttribute('aFlame', new THREE.InstancedBufferAttribute(data, 4))
  g.instanceCount = data.length / 4
  return g
}

/** Every torch and brazier in one draw call, plus one for their halos. */
export default function Flames({ flames }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uMap: { value: glowTexture() } }), [])
  const parts = useMemo(() => {
    const data = new Float32Array(flames.flatMap((f) => [...f.pos, f.scale]))
    const flame = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0)
    const halo = new THREE.PlaneGeometry(1, 1)
    const material = (vertexShader, fragmentShader) =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    return {
      flame: instanced(flame, data),
      halo: instanced(halo, data),
      flameMat: material(FLAME_VERT, FLAME_FRAG),
      haloMat: material(HALO_VERT, HALO_FRAG),
    }
  }, [flames, uniforms])

  useEffect(
    () => () => {
      parts.flame.dispose()
      parts.halo.dispose()
      parts.flameMat.dispose()
      parts.haloMat.dispose()
    },
    [parts],
  )

  const group = useRef(null)
  useFrame(({ clock }) => {
    for (const mesh of group.current?.children ?? []) mesh.material.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <group ref={group}>
      <mesh geometry={parts.halo} material={parts.haloMat} frustumCulled={false} renderOrder={2} />
      <mesh geometry={parts.flame} material={parts.flameMat} frustumCulled={false} renderOrder={3} />
    </group>
  )
}
