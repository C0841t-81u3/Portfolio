/**
 * An Aksumite stele: tall granite shaft, rounded crown, carved false door and windows.
 * `bare` leaves the front clear for an inscription.
 */
export function buildStele(b, position, rotY, width, height, bare = false) {
  b.frame(position, rotY, () => {
    const depth = width * 0.3
    const shaft = height - width / 2
    b.box('granite', [width + 0.5, 0.3, depth + 0.5], [0, 0.15, 0])
    b.box('granite', [width, shaft, depth], [0, shaft / 2, 0])
    b.cyl('granite', [width / 2, width / 2, depth, 28], [0, shaft, 0], [Math.PI / 2, 0, 0])
    if (bare) return
    b.torus('trim', [width * 0.3, 0.035], [0, shaft, depth / 2 + 0.01])
    const face = depth / 2 + 0.005
    // false door with its ring handle
    b.box('dark', [width * 0.34, height * 0.13, 0.02], [0, 0.3 + height * 0.065, face])
    b.box('trim', [width * 0.46, 0.09, 0.06], [0, 0.34 + height * 0.13, face])
    b.torus('gold', [0.07, 0.014], [width * 0.09, 0.3 + height * 0.07, face + 0.03])
    const floors = Math.floor((shaft - height * 0.2) / (height * 0.105))
    for (let i = 0; i < floors; i++) {
      const y = height * 0.2 + 0.4 + i * height * 0.105
      b.box('granite', [width * 1.04, 0.07, depth + 0.05], [0, y - height * 0.046, 0])
      for (const s of [-1, 1]) b.box('dark', [width * 0.18, height * 0.05, 0.02], [s * width * 0.19, y, face])
      for (const s of [-1, 0, 1]) b.cyl('granite', [0.05, 0.05, 0.1, 8], [s * width * 0.36, y - height * 0.046, face + 0.03], [Math.PI / 2, 0, 0])
    }
  })
}
