import { BoxGeometry, Mesh, MeshStandardMaterial } from "three";

export function createDemoMesh() {
  const geometry = new BoxGeometry(1, 1, 1);

  const material = new MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.1,
    metalness: 0.1,
  });

  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.y = 0.85;

  return mesh;
}
