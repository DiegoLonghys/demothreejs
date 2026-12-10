import { Box3 } from "three";
import { CONFIG } from "../config.js";
import { getTerrainHeight } from "./terrain.js";

export function createHouse(gltf) {
  const house = gltf.scene;
  const x = 18;
  const z = 0;

  house.scale.setScalar(2.5);
  house.rotation.y = -Math.PI / 4;

  const bounds = new Box3().setFromObject(house);
  const groundHeight = CONFIG.terrain.baseHeight + getTerrainHeight(x, z);
  house.position.set(x, groundHeight - bounds.min.y, z);

  return house;
}
