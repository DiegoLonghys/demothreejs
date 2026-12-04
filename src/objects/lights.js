import { AmbientLight, DirectionalLight } from "three";
import { CONFIG } from "../config.js";

export function createLights() {
  const { ambient, directional } = CONFIG.lights;

  const ambientLight = new AmbientLight(ambient.color, ambient.intensity);

  const directionalLight = new DirectionalLight(
    directional.color,
    directional.intensity
  );
  directionalLight.position.fromArray(directional.position);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.set(
    directional.shadowMapSize,
    directional.shadowMapSize
  );

  return { ambient: ambientLight, directional: directionalLight };
}
