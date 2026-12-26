/** Renders the merged meshes produced by a Builder. */
export default function Parts({ meshes, materials, cast = false }) {
  return meshes.map((m, i) => (
    <mesh
      key={`${m.material}-${i}`}
      geometry={m.geometry}
      material={materials[m.material]}
      castShadow={cast}
      receiveShadow
      matrixAutoUpdate={false}
    />
  ))
}
