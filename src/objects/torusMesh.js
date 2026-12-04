import { TorusGeometry } from "three";
import { createDemoMesh } from "./demoMesh.js";

export function createTorusMesh() {
  return createDemoMesh(new TorusGeometry(0.62, 0.2, 16, 100));
}
