import { Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CONFIG } from "../config.js";

const viewDirections = {
  front: new Vector3(0, 0, 1),
  side: new Vector3(1, 0, 0),
  top: new Vector3(0, 1, 0),
};

export function createControls(camera, domElement, target = CONFIG.camera.target) {
  const controls = new OrbitControls(camera, domElement);
  const initialTarget = target.isVector3
    ? target.clone()
    : new Vector3().fromArray(target);
  const defaultOffset = camera.position
    .clone()
    .sub(new Vector3().fromArray(CONFIG.camera.target));

  camera.position.copy(initialTarget).add(defaultOffset);
  controls.enableDamping = true;
  controls.target.copy(initialTarget);
  controls.update();

  const cameraDistance = defaultOffset.length();

  function setView(view) {
    if (view === "default") {
      camera.position.copy(controls.target).add(defaultOffset);
      camera.up.set(0, 1, 0);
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

  return { controls, setView };
}
