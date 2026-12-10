import { Box3 } from "three";
import { CONFIG } from "../config.js";
import { getTerrainHeight } from "./terrain.js";

export function createSnowman(gltf) {
  const snowman = gltf.scene;
  const x = -2.4;
  const z = 0;

  snowman.scale.setScalar(1.25);
  snowman.rotation.y = Math.PI;

  const bounds = new Box3().setFromObject(snowman);
  const groundHeight =
    CONFIG.terrain.baseHeight + getTerrainHeight(x, z);
  snowman.position.set(x, groundHeight - bounds.min.y, z);

  return snowman;
}
