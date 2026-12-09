import { createCamera } from "./core/camera.js";
import { createLoop } from "./core/loop.js";
import { createRenderer } from "./core/renderer.js";
import { createResizeHandler } from "./core/resize.js";
import { AssetManager } from "./assets/assetManager.js";
import { ASSET_MANIFEST } from "./assets/manifest.js";
import { createControls } from "./interaction/controls.js";
import { updateMeshAnimations } from "./animation/meshAnimations.js";
import { createWorld } from "./world/createWorld.js";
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
  await assetManager.loadManifest(ASSET_MANIFEST);
  loadingUI.hide();

  const world = createWorld();
  const camera = createCamera();
  const renderer = createRenderer(canvas);
  const { controls, setView } = createControls(camera, renderer.domElement);

  const { stats, params } = createDebugUI({
    renderer,
    scene: world.scene,
    camera,
    directional: world.directional,
    controls,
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
  });

  const systems = [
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

  createResizeHandler({ camera, renderer });

  const loop = createLoop({
    renderer,
    scene: world.scene,
    camera,
    systems,
    stats,
  });
  loop.start();
}

startApplication().catch((error) => {
  loadingUI.showError(error);
  console.error("Unable to initialize the scene:", error);
});
