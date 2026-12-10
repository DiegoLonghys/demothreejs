import { CircleGeometry, DoubleSide, Mesh, MeshPhysicalMaterial } from "three";
import { CONFIG } from "../config.js";

export function createLake() {
  const { baseHeight } = CONFIG.terrain;
  const { x, z, waterRadius, depth, surfaceOffset } = CONFIG.lake;
  const water = new Mesh(
    new CircleGeometry(waterRadius, 96),
    new MeshPhysicalMaterial({
      color: "#5b9eb6",
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      side: DoubleSide,
    })
  );
  water.name = "Sunset lake";
  water.rotation.x = -Math.PI / 2;
  water.position.set(x, baseHeight - depth + surfaceOffset, z);
  water.receiveShadow = true;
  return water;
}
