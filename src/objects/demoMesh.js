import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three'

export function createDemoMesh() {
  const geometry = new BoxGeometry(1, 1, 1)

  const material = new MeshStandardMaterial({
    color: '#4f9dff',
    roughness: 0.3,
    metalness: 0.2
  })

  const mesh = new Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.position.y = 0.25

  return mesh
}
