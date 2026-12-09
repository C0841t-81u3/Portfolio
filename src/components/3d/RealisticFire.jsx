import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

// ---------------------------------------------------------------------------
// Shared procedural noise GLSL helpers (Ashima 2D simplex + 4-octave FBM)
// ---------------------------------------------------------------------------
const GLSL_NOISE_LIB = /* glsl */ `
vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289_2(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute_3(vec3 x) { return mod289_3(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,  // (3.0 - sqrt(3.0)) / 6.0
    0.366025403784439,  // 0.5 * (sqrt(3.0) - 1.0)
   -0.577350269189626,  // -1.0 + 2.0 * C.x
    0.024390243902439   // 1.0 / 41.0
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289_2(i);
  vec3 p = permute_3(permute_3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amp * (0.5 + 0.5 * snoise(p));
    p = rot * p * 2.08 + vec2(13.7, 7.3);
    amp *= 0.5;
  }
  return value * 1.14;
}
`

// ---------------------------------------------------------------------------
// 1. Volumetric Crossed-Vane Flame Shader
// ---------------------------------------------------------------------------
const FLAME_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform vec2 uWind;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vPlaneSeed;

attribute float aPlaneSeed;

void main() {
  vUv = uv;
  vPlaneSeed = aPlaneSeed;

  vec3 pos = position;
  float h = uv.y;
  // Natural upward air-draft sway concentrated near the flame tips
  float swayPhase = uTime * 2.6 + uSeed * 5.3 + aPlaneSeed * 2.1 + h * 3.4;
  float swayX = (sin(swayPhase) * 0.045 + cos(swayPhase * 1.73) * 0.025) * h * h;
  float swayZ = (cos(swayPhase * 1.15) * 0.035 + sin(swayPhase * 2.1) * 0.02) * h * h;

  pos.x += swayX + uWind.x * h * h * 0.35;
  pos.z += swayZ + uWind.y * h * h * 0.35;

  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const FLAME_FRAGMENT_SHADER = /* glsl */ `
${GLSL_NOISE_LIB}

uniform float uTime;
uniform float uSeed;
uniform vec2 uWind;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vPlaneSeed;

void main() {
  vec2 p = vUv;
  float y = p.y;
  float cx = (p.x - 0.5) * 2.0;

  // Draft deflection increasing smoothly toward the tips
  float gust =
    sin(uTime * 2.1 + uSeed * 3.7 + y * 3.1) * 0.08 +
    sin(uTime * 4.9 + uSeed * 8.3 - y * 5.6) * 0.045;
  cx -= uWind.x * y * y * 1.15 + gust * pow(y, 1.25);

  float flowT = uTime * 2.55 + uSeed * 13.7 + vPlaneSeed * 5.3;

  // Two-stage domain-warped FBM for curling flame tongues & broken upper wisps
  float n1 = fbm(vec2(cx * 1.75 + vPlaneSeed * 1.9, y * 1.55 - flowT * 0.85));
  vec2 warpedUv = vec2(
    cx * 3.15 + (n1 - 0.5) * (0.45 + 0.95 * y),
    y * 2.75 - flowT * 1.55
  );
  float n2 = fbm(warpedUv);

  // Teardrop combustion envelope: fuller burning heart over the coals, sharp licking tongues
  float baseFade = smoothstep(0.0, 0.08, y);
  float tipFade = smoothstep(1.0, 0.22, y);
  float bodyProfile = mix(0.54, 0.80, smoothstep(0.0, 0.20, y)) * pow(clamp(1.0 - y * 0.94, 0.0, 1.0), 0.64);

  float edgeTurb = (n1 - 0.5) * (0.28 + 0.62 * y) + (n2 - 0.5) * (0.18 + 0.52 * y);
  float radial = abs(cx + edgeTurb * 0.74) / max(bodyProfile, 0.001);

  float envelope = (1.0 - smoothstep(0.14, 1.0, radial)) * baseFade * tipFade;

  // Carve upward-licking separated flame fingers in the upper 65%
  float upperErosion = smoothstep(0.26, 0.95, y) * 0.82;
  float density = envelope - upperErosion * (1.0 - n2) * 1.18;
  density += (n2 - 0.44) * 0.36 * (1.0 - y * 0.62) * smoothstep(1.0, 0.12, radial);
  density = clamp(density, 0.0, 1.28);

  if (density <= 0.004) discard;

  // Smooth horizontal grazing-angle fade so crossed planes never expose razor edges
  vec2 nXZ = vWorldNormal.xz;
  float nLen = length(nXZ);
  vec2 toCamXZ = (cameraPosition - vWorldPos).xz;
  float vLen = length(toCamXZ);
  float angleFade = 1.0;
  if (nLen > 0.001 && vLen > 0.001) {
    angleFade = smoothstep(0.10, 0.58, abs(dot(nXZ / nLen, toCamXZ / vLen)));
  }

  // Blackbody fire color ramp (deep crimson -> vivid orange -> golden amber -> hot yellow-white core)
  vec3 cCrimson = vec3(0.68, 0.06, 0.004);
  vec3 cOrange  = vec3(1.18, 0.31, 0.018);
  vec3 cAmber   = vec3(1.48, 0.74, 0.11);
  vec3 cCore    = vec3(1.78, 1.45, 0.84);

  vec3 col = mix(cCrimson, cOrange, smoothstep(0.05, 0.36, density));
  col = mix(col, cAmber, smoothstep(0.36, 0.78, density));

  float coreMask =
    smoothstep(0.56, 0.02, radial) *
    smoothstep(0.66, 0.06, y) *
    smoothstep(0.32, 0.95, density);
  col = mix(col, cCore, coreMask * 0.82);

  float alpha = clamp(density * 0.88, 0.0, 1.0) * angleFade;
  gl_FragColor = vec4(col * alpha, alpha);
}
`

// ---------------------------------------------------------------------------
// 2. Soft Overhead-Safe Inner Core Aura Shader (prevents dead-top angles)
// ---------------------------------------------------------------------------
const CORE_GLOW_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const CORE_GLOW_FRAGMENT_SHADER = /* glsl */ `
${GLSL_NOISE_LIB}

uniform float uTime;
uniform float uSeed;
varying vec2 vUv;

void main() {
  vec2 d = (vUv - 0.5) * 2.0;
  d.y *= 0.85;
  float dist = length(d);
  if (dist > 1.0) discard;

  float n = fbm(vec2(d.x * 2.2, d.y * 2.2 - uTime * 2.6 + uSeed * 7.1));
  float flicker = 0.85 + 0.25 * sin(uTime * 11.3 + uSeed * 4.1) * cos(uTime * 6.7 + uSeed);
  float glow = pow(max(0.0, 1.0 - dist), 2.4) * (0.65 + 0.5 * n) * flicker;

  vec3 col = mix(vec3(0.95, 0.22, 0.02), vec3(1.35, 0.75, 0.22), smoothstep(0.75, 0.05, dist));
  float alpha = glow * 0.34;
  gl_FragColor = vec4(col * alpha, alpha);
}
`

// ---------------------------------------------------------------------------
// 3. Glowing Cracked Charcoal & Ember Bed Shader
// ---------------------------------------------------------------------------
const EMBER_BED_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
varying vec3 vLocalPos;
void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const EMBER_BED_FRAGMENT_SHADER = /* glsl */ `
${GLSL_NOISE_LIB}

uniform float uTime;
uniform float uSeed;
varying vec2 vUv;
varying vec3 vLocalPos;

void main() {
  vec2 p = vLocalPos.xz * 12.0 + vec2(uSeed * 3.1, uSeed * 1.7);
  float nA = fbm(p);
  float nB = snoise(p * 1.9 + vec2(4.2, -2.7));

  // Ridge cracks between dark charred coal lumps
  float crack = 1.0 - smoothstep(0.0, 0.24, abs(nB));
  float breath = 0.55 + 0.45 * sin(uTime * 2.4 + nA * 5.0 + uSeed * 3.0);
  float rimFade = 1.0 - smoothstep(0.10, 0.24, length(vLocalPos.xz));

  float heat = clamp((crack * 0.92 + smoothstep(0.58, 0.92, nA) * 0.48) * breath * (0.45 + 0.55 * rimFade), 0.0, 1.2);

  vec3 charredCoal = vec3(0.028, 0.022, 0.020);
  vec3 emberRed    = vec3(0.85, 0.11, 0.008);
  vec3 emberOrange = vec3(1.45, 0.56, 0.05);

  vec3 emberCol = mix(emberRed, emberOrange, smoothstep(0.35, 0.95, heat));
  vec3 col = mix(charredCoal, emberCol, smoothstep(0.12, 0.85, heat));
  gl_FragColor = vec4(col, 1.0);
}
`

// ---------------------------------------------------------------------------
// 4. GPU-Animated Rising Sparks Shader
// ---------------------------------------------------------------------------
const SPARKS_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uPixelRatio;
uniform float uScale;
uniform vec2 uWind;

attribute float aSeed;
attribute float aSpeed;
attribute float aRadius;
attribute float aAngle;
attribute float aSize;

varying float vLife;
varying float vSeed;

void main() {
  float life = fract(aSeed + uTime * aSpeed);
  vLife = life;
  vSeed = aSeed;

  float swirlAngle = aAngle + uTime * (1.8 + aSpeed * 2.5) + sin(life * 6.2831 + aSeed * 12.0) * 0.9;
  float spread = aRadius * (0.35 + 1.45 * pow(life, 0.72));

  vec3 pos;
  pos.x = cos(swirlAngle) * spread + uWind.x * life * life * 0.65 * uScale;
  pos.z = sin(swirlAngle) * spread + uWind.y * life * life * 0.65 * uScale;
  pos.y = (0.04 + life * 1.45) * uScale;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float sizeAtten = (1.0 - life * 0.68) * aSize * uScale * uPixelRatio;
  gl_PointSize = clamp(sizeAtten * (42.0 / max(-mvPosition.z, 0.8)), 1.1, 5.2);
}
`

const SPARKS_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
varying float vLife;
varying float vSeed;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;

  float dotAlpha = smoothstep(0.5, 0.08, d);
  float twinkle = 0.55 + 0.45 * sin(uTime * 22.0 + vSeed * 97.0);
  float lifeFade = smoothstep(0.0, 0.10, vLife) * smoothstep(1.0, 0.25, vLife);

  vec3 col = mix(vec3(1.85, 1.25, 0.45), vec3(1.15, 0.24, 0.02), smoothstep(0.0, 0.75, vLife));
  float alpha = dotAlpha * twinkle * lifeFade;
  gl_FragColor = vec4(col * alpha, alpha);
}
`

// ---------------------------------------------------------------------------
// 5. Subtle Curling Heat/Smoke Wisps Shader
// ---------------------------------------------------------------------------
const SMOKE_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uScale;
uniform vec2 uWind;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vPlaneSeed;
attribute float aPlaneSeed;

void main() {
  vUv = uv;
  vPlaneSeed = aPlaneSeed;

  vec3 pos = position;
  float h = uv.y;
  float drift = sin(uTime * 1.3 + uSeed * 4.1 + h * 3.0 + aPlaneSeed) * 0.08 * h;
  pos.x += drift + uWind.x * h * h * 0.9 * uScale;
  pos.z += drift * 0.7 + uWind.y * h * h * 0.9 * uScale;

  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const SMOKE_FRAGMENT_SHADER = /* glsl */ `
${GLSL_NOISE_LIB}

uniform float uTime;
uniform float uSeed;
varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vPlaneSeed;

void main() {
  float y = vUv.y;
  float cx = (vUv.x - 0.5) * 2.0;

  float n = fbm(vec2(cx * 1.9 + vPlaneSeed * 3.1, y * 2.2 - uTime * 0.65 - uSeed * 5.0));
  float n2 = fbm(vec2(cx * 3.2 - n * 0.6, y * 3.4 - uTime * 1.05));

  float radial = abs(cx + (n - 0.5) * 0.75) / mix(0.32, 0.92, y);
  float mask = (1.0 - smoothstep(0.15, 1.0, radial)) * smoothstep(0.0, 0.28, y) * smoothstep(1.0, 0.35, y);
  float wisp = mask * smoothstep(0.36, 0.78, n2);

  if (wisp <= 0.005) discard;

  vec2 nXZ = vWorldNormal.xz;
  float nLen = length(nXZ);
  vec2 toCamXZ = (cameraPosition - vWorldPos).xz;
  float vLen = length(toCamXZ);
  float angleFade = 1.0;
  if (nLen > 0.001 && vLen > 0.001) {
    angleFade = smoothstep(0.12, 0.56, abs(dot(nXZ / nLen, toCamXZ / vLen)));
  }

  // Warm-lit smoke near the bottom fading to cool night charcoal higher up
  vec3 col = mix(vec3(0.28, 0.16, 0.09), vec3(0.12, 0.13, 0.16), smoothstep(0.0, 0.55, y));
  gl_FragColor = vec4(col, wisp * 0.14 * angleFade);
}
`

// ---------------------------------------------------------------------------
// Shared static geometry builders (reused across all fire instances)
// ---------------------------------------------------------------------------
let sharedCrossedFlameGeo = null
let sharedCrossedSmokeGeo = null
let sharedEmberDomeGeo = null
let sharedSparkGeo = null
let sharedGlowPlaneGeo = null

function buildCrossedPlanesGeometry(width, height, widthSegs, heightSegs, planeCount = 3) {
  const base = new THREE.PlaneGeometry(width, height, widthSegs, heightSegs)
  base.translate(0, height * 0.5, 0)

  const basePos = base.attributes.position
  const baseNorm = base.attributes.normal
  const baseUv = base.attributes.uv
  const baseIndex = base.index

  const vertsPerPlane = basePos.count
  const indicesPerPlane = baseIndex.count

  const positions = new Float32Array(vertsPerPlane * planeCount * 3)
  const normals = new Float32Array(vertsPerPlane * planeCount * 3)
  const uvs = new Float32Array(vertsPerPlane * planeCount * 2)
  const planeSeeds = new Float32Array(vertsPerPlane * planeCount)
  const indices = new Uint16Array(indicesPerPlane * planeCount)

  const v = new THREE.Vector3()
  const n = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const yAxis = new THREE.Vector3(0, 1, 0)

  for (let p = 0; p < planeCount; p++) {
    const angle = (p * Math.PI) / planeCount
    q.setFromAxisAngle(yAxis, angle)
    const vOffset = p * vertsPerPlane
    const iOffset = p * indicesPerPlane

    for (let i = 0; i < vertsPerPlane; i++) {
      v.fromBufferAttribute(basePos, i).applyQuaternion(q)
      n.fromBufferAttribute(baseNorm, i).applyQuaternion(q)

      const dst3 = (vOffset + i) * 3
      positions[dst3] = v.x
      positions[dst3 + 1] = v.y
      positions[dst3 + 2] = v.z

      normals[dst3] = n.x
      normals[dst3 + 1] = n.y
      normals[dst3 + 2] = n.z

      const dst2 = (vOffset + i) * 2
      uvs[dst2] = baseUv.getX(i)
      uvs[dst2 + 1] = baseUv.getY(i)
      planeSeeds[vOffset + i] = p * 1.37
    }

    for (let i = 0; i < indicesPerPlane; i++) {
      indices[iOffset + i] = baseIndex.getX(i) + vOffset
    }
  }

  base.dispose()

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.setAttribute('aPlaneSeed', new THREE.BufferAttribute(planeSeeds, 1))
  geo.setIndex(new THREE.BufferAttribute(indices, 1))
  return geo
}

function getSharedGeometries() {
  if (!sharedCrossedFlameGeo) {
    sharedCrossedFlameGeo = buildCrossedPlanesGeometry(0.42, 0.72, 6, 12, 3)
  }
  if (!sharedCrossedSmokeGeo) {
    sharedCrossedSmokeGeo = buildCrossedPlanesGeometry(0.46, 0.95, 4, 8, 2)
  }
  if (!sharedEmberDomeGeo) {
    const g = new THREE.SphereGeometry(0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)
    g.scale(1.0, 0.42, 1.0)
    // Deterministic slight lumpiness so the ember bed resembles irregular coals
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const bump = 1.0 + 0.16 * Math.sin(x * 34.0 + z * 27.0) * Math.cos(z * 31.0 - x * 19.0)
      pos.setXYZ(i, x * bump, y * (0.9 + 0.25 * Math.sin(x * 23.0 - z * 29.0)), z * bump)
    }
    g.computeVertexNormals()
    sharedEmberDomeGeo = g
  }
  if (!sharedSparkGeo) {
    const count = 24
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    const speeds = new Float32Array(count)
    const radii = new Float32Array(count)
    const angles = new Float32Array(count)
    const sizes = new Float32Array(count)

    let s = 918273
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0
      return s / 4294967296
    }

    for (let i = 0; i < count; i++) {
      seeds[i] = rnd()
      speeds[i] = 0.42 + rnd() * 0.52
      radii[i] = 0.08 + rnd() * 0.14
      angles[i] = rnd() * Math.PI * 2
      sizes[i] = 0.75 + rnd() * 0.85
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    g.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1))
    g.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 1.8)
    sharedSparkGeo = g
  }
  if (!sharedGlowPlaneGeo) {
    sharedGlowPlaneGeo = new THREE.PlaneGeometry(0.62, 0.68)
  }
  return {
    flameGeo: sharedCrossedFlameGeo,
    smokeGeo: sharedCrossedSmokeGeo,
    emberGeo: sharedEmberDomeGeo,
    sparkGeo: sharedSparkGeo,
    glowGeo: sharedGlowPlaneGeo,
  }
}

const DEFAULT_POSITION = [0, 0, 0]
const DEFAULT_LIGHT_OFFSET = [0, 0.34, 0]
const DEFAULT_WIND = [0.05, 0.015]

/**
 * Procedural volumetric-style 3D fire with crossed grazing-faded FBM flame tongues,
 * cracked glowing coal bed, GPU-animated rising ember sparks, subtle curling smoke wisps,
 * and multi-harmonic flickering firelight.
 */
export default function RealisticFire({
  position = DEFAULT_POSITION,
  scale = 1,
  seed = 1.0,
  active = true,
  lightIntensity = 3.2,
  lightDistance = 9.0,
  lightOffset = DEFAULT_LIGHT_OFFSET,
  showCoals = true,
  showSmoke = true,
  wind = DEFAULT_WIND,
}) {
  const { gl } = useThree()
  const geos = useMemo(() => getSharedGeometries(), [])

  const flameMeshRef = useRef()
  const glowMeshRef = useRef()
  const emberMeshRef = useRef()
  const sparkPointsRef = useRef()
  const smokeMeshRef = useRef()
  const lightRef = useRef()
  const baseLightPos = useRef(new THREE.Vector3(lightOffset[0], lightOffset[1], lightOffset[2]))
  const baseLightColor = useMemo(() => new THREE.Color('#ff8e36'), [])
  const hotLightColor = useMemo(() => new THREE.Color('#ffbd68'), [])

  const [wx, wy] = wind

  const materials = useMemo(() => {
    const pixelRatio = Math.min(gl.getPixelRatio?.() || 1, 2)
    const windVec = new THREE.Vector2(wx, wy)

    const flameMat = new THREE.ShaderMaterial({
      vertexShader: FLAME_VERTEX_SHADER,
      fragmentShader: FLAME_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
        uWind: { value: windVec },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    })

    const glowMat = new THREE.ShaderMaterial({
      vertexShader: CORE_GLOW_VERTEX_SHADER,
      fragmentShader: CORE_GLOW_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    })

    const emberMat = new THREE.ShaderMaterial({
      vertexShader: EMBER_BED_VERTEX_SHADER,
      fragmentShader: EMBER_BED_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
      },
      toneMapped: false,
    })

    const sparkMat = new THREE.ShaderMaterial({
      vertexShader: SPARKS_VERTEX_SHADER,
      fragmentShader: SPARKS_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
        uPixelRatio: { value: pixelRatio },
        uScale: { value: scale },
        uWind: { value: windVec },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })

    const smokeMat = new THREE.ShaderMaterial({
      vertexShader: SMOKE_VERTEX_SHADER,
      fragmentShader: SMOKE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
        uScale: { value: scale },
        uWind: { value: windVec },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
    })

    return { flameMat, glowMat, emberMat, sparkMat, smokeMat }
  }, [gl, seed, scale, wx, wy])

  useEffect(() => {
    baseLightPos.current.set(lightOffset[0], lightOffset[1], lightOffset[2])
  }, [lightOffset])

  useEffect(() => {
    return () => {
      materials.flameMat.dispose()
      materials.glowMat.dispose()
      materials.emberMat.dispose()
      materials.sparkMat.dispose()
      materials.smokeMat.dispose()
    }
  }, [materials])

  useFrame((state) => {
    if (!active) return
    const t = state.clock.getElapsedTime()

    if (flameMeshRef.current) flameMeshRef.current.material.uniforms.uTime.value = t
    if (emberMeshRef.current) emberMeshRef.current.material.uniforms.uTime.value = t
    if (sparkPointsRef.current) sparkPointsRef.current.material.uniforms.uTime.value = t
    if (smokeMeshRef.current) smokeMeshRef.current.material.uniforms.uTime.value = t

    if (glowMeshRef.current) {
      glowMeshRef.current.material.uniforms.uTime.value = t
      glowMeshRef.current.lookAt(state.camera.position)
    }

    if (lightRef.current && lightIntensity > 0) {
      const f1 = Math.sin(t * 7.3 + seed * 2.3)
      const f2 = Math.sin(t * 13.7 + seed * 4.9)
      const f3 = Math.cos(t * 23.1 + seed * 7.1)
      const flicker = 1.0 + 0.14 * f1 + 0.08 * f2 + 0.05 * f3

      lightRef.current.intensity = lightIntensity * flicker
      lightRef.current.position.set(
        baseLightPos.current.x + f2 * 0.022 * scale,
        baseLightPos.current.y + f1 * 0.028 * scale,
        baseLightPos.current.z + f3 * 0.022 * scale,
      )
      const colorMix = THREE.MathUtils.clamp(0.45 + 0.35 * f1 + 0.2 * f2, 0, 1)
      lightRef.current.color.lerpColors(baseLightColor, hotLightColor, colorMix)
    }
  })

  return (
    <group position={position}>
      <group scale={scale}>
        {/* Cracked glowing coal & ember bed */}
        {showCoals ? (
          <mesh
            ref={emberMeshRef}
            geometry={geos.emberGeo}
            material={materials.emberMat}
            position={[0, 0.005, 0]}
          />
        ) : null}

        {/* Volumetric crossed-vane procedural FBM flames */}
        <mesh
          ref={flameMeshRef}
          geometry={geos.flameGeo}
          material={materials.flameMat}
          position={[0, 0.015, 0]}
          frustumCulled={false}
        />

        {/* Soft billboarded core thermal aura (keeps overhead angles luminous) */}
        <mesh
          ref={glowMeshRef}
          geometry={geos.glowGeo}
          material={materials.glowMat}
          position={[0, 0.24, 0]}
          frustumCulled={false}
        />

        {/* Subtle curling heat/smoke wisps above flame tips */}
        {showSmoke ? (
          <mesh
            ref={smokeMeshRef}
            geometry={geos.smokeGeo}
            material={materials.smokeMat}
            position={[0, 0.44, 0]}
            frustumCulled={false}
          />
        ) : null}
      </group>

      {/* GPU-animated rising sparks (scaled via uScale inside shader) */}
      <points
        ref={sparkPointsRef}
        geometry={geos.sparkGeo}
        material={materials.sparkMat}
        position={[0, 0.02, 0]}
        frustumCulled={false}
      />

      {/* Multi-harmonic flickering point light */}
      {lightIntensity > 0 ? (
        <pointLight
          ref={lightRef}
          position={lightOffset}
          color="#ff9d42"
          intensity={lightIntensity}
          distance={lightDistance}
          decay={2}
        />
      ) : null}
    </group>
  )
}
