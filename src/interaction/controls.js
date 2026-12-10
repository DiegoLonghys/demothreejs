import { Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CONFIG } from "../config.js";
import { APP_DEFAULTS } from "../appDefaults.js";

const viewDirections = {
  front: new Vector3(0, 0, 1),
  side: new Vector3(1, 0, 0),
  top: new Vector3(0, 1, 0),
};

export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.enabled = APP_DEFAULTS.cameraMode === "orbit";
  controls.target.fromArray(CONFIG.camera.target);
  controls.update();

  const cameraDistance = camera.position.distanceTo(controls.target);

  function setView(view) {
    if (view === "default") {
      camera.position.fromArray(CONFIG.camera.position);
      camera.up.set(0, 1, 0);
      controls.target.fromArray(CONFIG.camera.target);
    } else {
      const direction = viewDirections[view];

      if (!direction) {
        throw new Error(`Unknown camera view "${view}".`);
      }

      camera.up.set(0, 1, 0);
      if (view === "top") camera.up.set(0, 0, -1);
      camera.position
        .copy(controls.target)
        .addScaledVector(direction, cameraDistance);
    }

    controls.update();
  }

  setView(APP_DEFAULTS.cameraView);

  return { controls, setView };
}
