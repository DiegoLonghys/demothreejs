import { createCamera } from "./core/camera.js";
import { createLoop } from "./core/loop.js";
import { createRenderer } from "./core/renderer.js";
import { createPostProcessing } from "./core/postprocessing.js";
import { createResizeHandler } from "./core/resize.js";
import { AssetManager } from "./assets/assetManager.js";
import { ASSET_MANIFEST } from "./assets/manifest.js";
import { createControls } from "./interaction/controls.js";
import { createKeyboardMovement } from "./interaction/keyboard.js";
import { updateMeshAnimations } from "./animation/meshAnimations.js";
import { createWorld } from "./world/createWorld.js";
import { createDayNightCycle } from "./world/dayNightCycle.js";
import { createDebugUI } from "./ui/debug.js";
import { createLoadingUI } from "./ui/loading.js";

const canvas = document.querySelector("#webgl");
const loadingUI = createLoadingUI(document.querySelector("#loading-screen"));

async function startApplication() {
  const assetManager = new AssetManager({
    onProgress: (progress) => loadingUI.update(progress),
  });
  const hasAssets = Object.keys(ASSET_MANIFEST).length > 0;

  if (hasAssets) loadingUI.show();
  const assets = await assetManager.loadManifest(ASSET_MANIFEST);
  loadingUI.hide();

  const renderer = createRenderer(canvas);
  const world = createWorld(renderer, assets);
  const camera = createCamera();
  const clockElement = document.querySelector("#world-clock");
  let updateClockControl = null;
  const dayNightCycle = createDayNightCycle({
    scene: world.scene,
    sky: world.sky,
    hemisphere: world.hemisphere,
    ambient: world.ambient,
    directional: world.directional,
    renderer,
    camera,
    onTimeChange: ({ hour, minute, phase }) => {
      clockElement.textContent = `${String(hour).padStart(2, "0")}:${String(
        minute
      ).padStart(2, "0")} · ${phase}`;
      updateClockControl?.(hour + minute / 60);
    },
  });
  const { controls, setView } = createControls(
    camera,
    renderer.domElement,
    world.character.getFocusPoint()
  );
  const keyboard = createKeyboardMovement({
    character: world.character.root,
    camera,
    controls,
    colliders: world.colliders,
  });
  const composer = createPostProcessing(renderer, world.scene, camera);

  const { stats, params, clockTimeController } = createDebugUI({
    renderer,
    composer,
    scene: world.scene,
    camera,
    directional: world.directional,
    sky: world.sky,
    controls,
    character: world.character.root,
    collisionHelpers: world.collisionHelpers,
    getMesh: world.getMesh,
    objectOptions: {
      Box: "box",
      Torus: "torus",
      Sphere: "sphere",
      Cone: "cone",
      Cylinder: "cylinder",
      Icosahedron: "icosahedron",
    },
    materialOptions: {
      Standard: "standard",
      "Basic (unlit)": "basic",
      "Normal visualization": "normal",
    },
    cameraViewOptions: {
      Current: "default",
      Front: "front",
      Side: "side",
      Top: "top",
    },
    onObjectChange: world.setObject,
    onMaterialChange: world.setMaterial,
    onCameraViewChange: setView,
    onMovementEnabledChange: keyboard.setEnabled,
    onCameraFollowChange: keyboard.setCameraFollow,
    onClockRunningChange: dayNightCycle.setRunning,
    onClockTimeChange: dayNightCycle.setTimeOfDay,
    getClockTime: dayNightCycle.getTimeOfDay,
  });
  updateClockControl = (time) => {
    params.clockTime = time;
    clockTimeController.updateDisplay();
  };

  const systems = [
    ...world.systems,
    dayNightCycle,
    {
      update: (delta, elapsed) => {
        keyboard.update(delta);
        world.character.setMovementState(keyboard.getMovementState());
        world.character.update(delta, elapsed);
      },
    },
    {
      update: (delta, elapsed) =>
        updateMeshAnimations(world.getMesh(), delta, elapsed, params.animations),
    },
    {
      update: () => {
        if (controls.enabled) controls.update();
      },
    },
  ];

  createResizeHandler({ camera, renderer, composer });

  const loop = createLoop({
    renderer,
    scene: world.scene,
    camera,
    systems,
    stats,
    composer,
  });
  loop.start();
}

startApplication().catch((error) => {
  loadingUI.showError(error);
  console.error("Unable to initialize the scene:", error);
});
