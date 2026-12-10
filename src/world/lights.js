import { AmbientLight, DirectionalLight, HemisphereLight } from "three";
import { CONFIG } from "../config.js";

export function createLights() {
  const { hemisphere, ambient, directional } = CONFIG.lights;
  const hemisphereLight = new HemisphereLight(
    hemisphere.skyColor,
    hemisphere.groundColor,
    hemisphere.intensity
  );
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
  directionalLight.shadow.camera.near = 0.5;
  directionalLight.shadow.camera.far = directional.shadowCameraFar;
  directionalLight.shadow.camera.left = -directional.shadowCameraBounds;
  directionalLight.shadow.camera.right = directional.shadowCameraBounds;
  directionalLight.shadow.camera.top = directional.shadowCameraBounds;
  directionalLight.shadow.camera.bottom = -directional.shadowCameraBounds;
  directionalLight.shadow.bias = -0.00015;
  directionalLight.shadow.camera.updateProjectionMatrix();

  return {
    hemisphere: hemisphereLight,
    ambient: ambientLight,
    directional: directionalLight,
  };
}
