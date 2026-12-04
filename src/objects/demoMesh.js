import { BoxGeometry, Mesh, MeshStandardMaterial } from "three";
import { CONFIG } from "../config.js";

export function createDemoMesh() {
  const { color, roughness, metalness } = CONFIG.materials.demoMesh;
  const geometry = new BoxGeometry(1, 1, 1);

  const material = new MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });

  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.y = 0.85;

  return mesh;
}
