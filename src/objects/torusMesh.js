import { TorusGeometry } from "three";
import { createDemoMesh } from "./demoMesh.js";

export function createTorusMesh() {
  return createDemoMesh(new TorusGeometry(0.85, 0.33, 64, 100));
}
