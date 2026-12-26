export const PROFILE = {
  name: 'Abel Alemayehu',
  handle: 'C0841t-81u3',
  role: 'Hardware, Low-Level Systems & 3D Graphics Engineer',
  institution: "St. Mary's University — B.Sc. Computer Science",
  location: 'Addis Ababa, Ethiopia',
  tagline:
    'Engineering deterministic QNX 8.0 RTOS pipelines, Rust/C++20 3D engines, P-384 RFID smartcard applets, and cross-platform multiplayer tooling.',
  bio: [
    "I'm a Computer Science student and systems-focused engineer in Addis Ababa building software close to the metal—from 4-process QNX Neutrino 8.0 autonomous driving pipelines and Rust/Bevy 3D simulators to C++20/OpenGL 4.5 game engines linked across zero-overhead C11 ABIs.",
    'My personal projects span embedded physical security (RSA-free NIST P-384 Java Card RFID applets verified in jCardSim), low-spec-optimized Godot/.NET LAN vehicular combat, reverse-engineering research with IDA Pro & Ghidra, and Java 25 code-generation tooling.',
  ],
  highlights: [
    { label: 'Core Focus', value: 'QNX 8.0 RTOS, 3D Engines & Security' },
    { label: 'Languages', value: 'Rust, C / C++20, C#, Java 25, Python' },
    { label: 'Base', value: 'Addis Ababa, Ethiopia' },
    { label: 'Education', value: "St. Mary's University (CS)" },
  ],
  links: {
    githubPrimary: 'https://github.com/C0841t-81u3',
    portfolioRepo: 'https://github.com/C0841t-81u3/Portfolio',
    email: 'abelalex2098@gmail.com',
    linkedin: 'https://www.linkedin.com/in/abel-alemayehu-a0681a3a2/',
    twitter: 'https://x.com/aethele87',
  },
}

export const PROJECTS = [
  {
    id: 'neutrino-adas',
    title: 'Neutrino ADAS',
    subtitle: '4-Process QNX Neutrino 8.0 RTOS Autonomous Driving Stack',
    category: 'RTOS & Embedded C++',
    year: '2026',
    accent: '#c8a464',
    summary:
      'Fault-isolated autonomous driving runtime split into four SCHED_FIFO processes on BlackBerry QNX Neutrino 8.0, linking C++ perception, trajectory control, and safety vetting over native MsgSend/MsgReceive/MsgReply IPC and a CRC-32 TCP gateway.',
    highlights: [
      'Memory-isolated process tree: adas_safety_supervisor (prio 28) spawns and monitors perception (22), control (20), and gateway (18) over /dev/name/local/adas/* channels using posix_spawn and a sigwaitinfo SIGCHLD pulse monitor.',
      'Deterministic fault recovery: killing adas_control with kill -9 trips Safe Fail-Stop on the next frame (+1.5 ms), latches emergency braking for 180 ms, and hot-respawns the crashed binary cleanly without dropping the simulator socket.',
      'On-QNX perception & control: seam-aware 180-ray LidarClusterer, 32-slot constant-velocity KalmanObjectTracker, Ackermann + Stanley quintic S-curve steering, IDM longitudinal ACC, curved-corridor BSM, and a 1-frame AEB JerkLimiter bypass.',
      'Compile-time packed #pragma pack(push, 1) wire frames (ADSB 1,376 B / ADSR 148 B) protected by IEEE 802.3 CRC-32 and byte-level stream resynchronization, achieving 80 us p50 3-hop QNX IPC and 712 us p50 wire RTT against QEMU-KVM.',
    ],
    stack: ['QNX 8.0 RTOS', 'C++', 'SCHED_FIFO', 'MsgSend IPC', 'Kalman Filter', 'CRC-32 TCP'],
    repoUrl: 'https://github.com/C0841t-81u3/neutrino-adas',
    repoLabel: 'neutrino-adas',
  },
  {
    id: 'asterisk',
    title: 'Asterisk',
    subtitle: 'Native Rust & Bevy 0.15 Closed-Loop 3D Autonomous Driving Simulator',
    category: 'Simulation & Rust 3D',
    year: '2026',
    accent: '#7aa7c7',
    summary:
      'Real-time vehicle physics, sensor simulation, and road environment built in Rust and Bevy 0.15 as the closed-loop virtual proving ground for the QNX 8.0 ADAS stack—sustaining 50–60 FPS on integrated Intel HD 520 graphics.',
    highlights: [
      'Analytical ego-frame VirtualLidar (lidar.rs) casts 180 rays at 2-degree spacing against oriented bounding boxes in 2.5 us/frame, emitting millimeter-quantized ranges (0xFFFF no-return), optional Gaussian noise, and a single batched LineList overlay.',
      'Dual map engines: a deterministic G1-continuous 10.5+ km 3-lane MegaMap (signal intersections, roundabouts, perimeter S-arches, IDM+MOBIL traffic) alongside a runtime-Python-free ScenarioNet Waymo HD loader and offline .pkl converter.',
      'Dynamic bicycle vehicle model (L = 2.75 m, 80 ms first-order steer lag) with live DRY (0.95) / WET (0.55) asphalt traction switching and a 450 ms client watchdog Fail-Stop when the QNX link is absent.',
      'Interactive bevy_egui dashboard featuring [V] 3D/2D camera switching, [M] full-screen Point A -> B A* route planner, live lateral RMS diagnostics, and JSON/CSV scorecard export.',
    ],
    stack: ['Rust', 'Bevy 0.15', 'bevy_egui', 'Virtual LiDAR', 'Waymo HD / A*', 'TCP_NODELAY'],
    repoUrl: 'https://github.com/C0841t-81u3/asterisk',
    repoLabel: 'asterisk',
  },
  {
    id: 'irige-engine',
    title: 'Irige Game Engine',
    subtitle: 'Rust SoA ECS & Physics Core, C11 ABI & C++20 OpenGL 4.5 DSA Editor',
    category: '3D Graphics & Engine',
    year: '2026',
    accent: '#d4a656',
    summary:
      'Six-stage data-oriented 3D engine uniting a memory-safe Rust core static library (irige_core) with a C++20 OpenGL 4.5 DSA renderer and Dear ImGui workspace across a zero-overhead C11 ABI.',
    highlights: [
      'Zero per-frame heap churn: a 16 MB O(1) LinearArena feeds a 16,384-entity Rust Structure-of-Arrays ECS (IrigeEcsWorld) running 6-plane frustum culling and packing 80-byte std430 instance payloads for single-call glMultiDrawElementsIndirect rendering.',
      'Pre-allocated Rust 2D Spatial-Hash physics (IrigePhysicsWorld, 1,024 OBB colliders in a 64x64 grid) driving CharacterBody3D slope-aware move-and-slide, coyote-time jumping, and collision-clamped spring-arm cameras.',
      'OpenGL 4.5 Core DSA Cook-Torrance PBR pipeline with texel-snapped 3x3 PCF directional shadow maps, ridged FBM procedural terrain, and a cgltf + stb_image glTF 2.0/GLB asset importer.',
      'Dear ImGui docking editor with offscreen viewport, ImGuizmo (Move/Rotate/Scale), Ray-vs-OBB picking, .irige scene serialization, Project Manager, and shadow-copied dlopen/LoadLibraryW hot-reloading for Rust and C++20 scripts.',
    ],
    stack: ['C++20', 'Rust', 'C11 ABI', 'OpenGL 4.5 DSA', 'Dear ImGui', 'ImGuizmo / glTF'],
    repoUrl: 'https://github.com/C0841t-81u3/Irige-Game-Engine',
    repoLabel: 'Irige-Game-Engine',
  },
  {
    id: 'jovani-card',
    title: 'jovani-Card (AegisCard v2.0)',
    subtitle: 'RSA-Free NIST P-384 Contactless RFID Smartcard Applet',
    category: 'Embedded & Hardware Security',
    year: '2026',
    accent: '#9ca88f',
    summary:
      'Zero-allocation Java Card 3.0.4+ Classic applet for ISO/IEC 14443 physical access badges, engineered without RSA so every mutual-attestation and encrypted-credential exchange fits inside 255-byte ISO 7816-4 short APDUs.',
    highlights: [
      'SIGMA-R reader-first handshake on explicit NIST P-384 parameters (EcCurveP384): dual cofactor ECDH (ephemeral-ephemeral + static-ephemeral) mixed with a rotatable 256-bit deployment PSK via RFC 5869 HKDF-SHA-512 keeps static key S_C and badge data hidden until reader auth succeeds.',
      'Session transport AEAD pairs AES-256-CTR with directional counter IVs and Encrypt-then-MAC HMAC-SHA-512 (256-bit tag, APDU header AAD binding, constant-time SecureMemory checks) inside CLEAR_ON_DESELECT RAM.',
      'Hardware-bound on-chip key generation, offline Issuer CA ECDSA-SHA-384 credential verification, authenticated RELAY_PING latency probing, and encrypted SECURE_ADMIN post-issuance key, PIN, and lock management.',
      'Fault-injection and brute-force defense: atomic EEPROM transactions with bitwise-complement state checks (CardLifecycle), 16-round salted SHA-512 PIN/PUK hashing, 10-failure auto-lock, and JUnit 5 + jCardSim 3.0.6.0 attack tests.',
    ],
    stack: ['Java Card 3.0.4+', 'NIST P-384 ECC', 'HKDF-SHA-512', 'AES-256-CTR', 'ISO 7816-4', 'jCardSim'],
    repoUrl: 'https://github.com/C0841t-81u3/jovani-Card',
    repoLabel: 'jovani-Card',
  },
  {
    id: 'wraith-run',
    title: 'Wraith Run',
    subtitle: 'Godot 4.7.2 (.NET C# / Jolt) Cross-Platform LAN Vehicular Combat',
    category: 'Multiplayer Game & Physics',
    year: '2026',
    accent: '#8da89a',
    summary:
      'Serverless LAN multiplayer vehicular shooter built with Godot 4.7.2, .NET 8/9 C#, Jolt Physics, and the GL Compatibility renderer for Desktop and Android—featuring 7 combat modes, an interactive 3D Warehouse loadout hub, and custom chunk-batched maps.',
    highlights: [
      '7 game modes (Default 4v4 TDM, PureChase, StormRespawn, ClanChase, CursedDeathmatch, 3v3 ConvoyAssault, 2v2 DuoBuggy) paired with an offline 8-team single-elimination LAN TournamentManager bracket.',
      'ENet LAN networking combines UDP discovery with deterministic 4-digit IPv4 room codes ((octet3 % 39) * 256 + octet4) that resolve offline across Wi-Fi hotspots without internet or dedicated relays.',
      'VehicleBody3D + 4-wheel suspension combat (GameVehicle) with 1.8 s seat swapping, spike-strip tire disabling, rocket explosions, 3D cockpit dashboards, and perception-limited AI bots (BotBrain vision cones, LOS rays, sound memory).',
      'CursedManager dynamic hazards (8 s WhisperOmen warnings before FloorCollapse, PullVortex, BlindnessFog, MirrorShift, GhostPossession, DeathKnell) and a custom MapKit (OutdoorMapBuilder/MeshBatcher) tuned for Intel HD 520-class iGPUs.',
    ],
    stack: ['Godot 4.7.2', '.NET C#', 'Jolt Physics', 'ENet LAN', 'GLSL / GDShader', 'Android & Desktop'],
    repoUrl: 'https://github.com/C0841t-81u3/Wraith_Run',
    repoLabel: 'Wraith_Run',
  },
  {
    id: 'springforge',
    title: 'SpringForge',
    subtitle: 'Java 25 Picocli + Mustache Full-Stack Spring Boot & Next.js CLI',
    category: 'Developer Tooling & CLI',
    year: '2026',
    accent: '#c89b6e',
    summary:
      'Convention-driven Java 25 CLI (forge) built with Picocli, Mustache templates, SnakeYAML, and Jackson to generate synchronized Spring Boot 3 backends, PostgreSQL Flyway schemas, and Next.js TypeScript frontends from a single forge.config.yml.',
    highlights: [
      'Backend & DB codegen: emits JPA Entities, Repositories, Services, Controllers, Request/Response DTOs, GlobalExceptionHandler, and auto-versioned Flyway SQL migrations across 10 typed fields and 4 JPA relation types.',
      'Frontend sync & admin CRUD: forge sync and forge add admin generate matching TypeScript interfaces, Axios API resource clients, React hooks, and Django-inspired /admin data-table and form routes inside frontend/.',
      'Modular infra commands inject stateless JJWT 0.12.6 Spring Security (add auth), Apache Kafka producers/consumers (add broker), Redis @Cacheable config (add cache), and GitHub Actions + multi-stage Docker CI/CD (add pipeline).',
      'Built-in forge run runtime orchestrator coordinates Dockerized PostgreSQL startup alongside Maven Spring Boot and Next.js development servers from a single terminal command.',
    ],
    stack: ['Java 25', 'Picocli', 'Mustache', 'Spring Boot 3', 'Next.js / TS', 'PostgreSQL / Kafka / Redis'],
    repoUrl: 'https://github.com/C0841t-81u3/springforge',
    repoLabel: 'springforge',
  },
]

export const SKILL_GROUPS = [
  {
    title: 'Systems, RTOS & Low-Level',
    accent: '#c8a464',
    skills: [
      'C / C++20',
      'Rust',
      'C11 ABI / FFI',
      'QNX 8.0 Neutrino RTOS',
      'MsgSend IPC & SCHED_FIFO',
      'x86_64 / aarch64 & ARM',
      'CMake, Cargo & Make',
    ],
  },
  {
    title: '3D Engines, Graphics & Physics',
    accent: '#d4a656',
    skills: [
      'OpenGL 4.5 Core DSA',
      'GLSL / GDShader & PBR',
      'Bevy 0.15 & bevy_egui',
      'Godot 4.7.2 (.NET C# / Jolt)',
      'Dear ImGui, ImGuizmo & Three.js',
      'Spatial-Hash & Vehicle Physics',
    ],
  },
  {
    title: 'Security & Reverse Engineering',
    accent: '#9ca88f',
    skills: [
      'IDA Pro & Ghidra',
      'Java Card 3.0.4+ & ISO 14443',
      'NIST P-384 ECC / ECDSA',
      'AES-256-CTR & HKDF-SHA-512',
      'CRC-32 Binary Wire Framing',
      'jCardSim & JUnit 5',
    ],
  },
  {
    title: 'Tooling & Full-Stack Architecture',
    accent: '#7aa7c7',
    skills: [
      'Java 25 & Picocli / Mustache',
      'Spring Boot 3 & Security / JWT',
      'TypeScript, Next.js & React 19',
      'PostgreSQL, Flyway & SQLite',
      'Apache Kafka & Redis',
      'Docker & GitHub Actions',
    ],
  },
]

/*
 * The three halls below are waiting for content. Add entries here and the castle
 * hangs them automatically (the hall grows longer if it needs to).
 *
 * BUSINESS_SKILLS: { title: 'Leadership', skills: ['...', '...'] }
 * CERTIFICATES:    { title: '...', issuer: '...', year: '2026', summary: '...', url: 'https://...' }
 * AWARDS:          { title: '...', issuer: '...', year: '2026', summary: '...', url: 'https://...' }
 */
export const BUSINESS_SKILLS = []
export const CERTIFICATES = []
export const AWARDS = []
