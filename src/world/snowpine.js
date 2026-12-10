import { Box3 } from "three";
import { CONFIG } from "../config.js";
import { getTerrainHeight } from "./terrain.js";

export function createSnowpine(gltf) {
  const snowpine = gltf.scene;
  const x = -2.4;
  const z = 0;

  snowpine.scale.setScalar(1.75);
  snowpine.rotation.y = Math.PI;

  const bounds = new Box3().setFromObject(snowpine);
  const groundHeight = CONFIG.terrain.baseHeight + getTerrainHeight(x, z);
  snowpine.position.set(x, groundHeight - bounds.min.y, z);

  return snowpine;
}
