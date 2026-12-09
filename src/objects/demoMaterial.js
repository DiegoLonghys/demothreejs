import {
  MeshBasicMaterial,
  MeshNormalMaterial,
  MeshStandardMaterial,
} from "three";
import { CONFIG } from "../config.js";

const materialFactories = {
  standard: () => new MeshStandardMaterial(CONFIG.materials.demoMesh),
  basic: () =>
    new MeshBasicMaterial({ color: CONFIG.materials.demoMesh.color }),
  normal: () => new MeshNormalMaterial(),
};

export function createDemoMaterial(type = "standard") {
  return materialFactories[type]();
}
