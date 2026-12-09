import { BoxGeometry, Mesh } from "three";
import { createDemoMaterial } from "./demoMaterial.js";

export function createDemoMesh(geometry = new BoxGeometry(1, 1, 1)) {
  const mesh = new Mesh(geometry, createDemoMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.y = 0.85;

  return mesh;
}
