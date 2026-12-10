import GUI from "lil-gui";
import Stats from "stats-js";
import { APP_DEFAULTS } from "../appDefaults.js";

export function createDebugUI({
  renderer,
  composer,
  scene,
  camera,
  directional,
  sky,
  controls,
  getMesh,
  objectOptions,
  materialOptions,
  cameraViewOptions,
  onObjectChange,
  onMaterialChange,
  onCameraViewChange,
}) {
  const stats = new Stats();
  stats.showPanel(0);
  document.body.appendChild(stats.dom);

  const params = {
    animations: { ...APP_DEFAULTS.animations },
    object: APP_DEFAULTS.objectType,
    materialType: APP_DEFAULTS.materialType,
    cameraMode: APP_DEFAULTS.cameraMode,
    cameraView: APP_DEFAULTS.cameraView,
    shadows: renderer.shadowMap.enabled,
    sunIntensity: directional.intensity,
    wireframe: getMesh().material.wireframe,
    pixelRatio: renderer.getPixelRatio(),
    background: `#${scene.background.getHexString()}`,
    skyVisible: sky.visible,
  };

  const gui = new GUI({ title: "Frozen · debug" });

  gui
    .add(params, "object", objectOptions)
    .name("Oggetto")
    .onChange(onObjectChange);

  const animation = gui.addFolder("Animazione");
  animation.add(params.animations, "spin").name("Spin");
  animation.add(params.animations, "float").name("Float");
  animation.add(params.animations, "pulse").name("Pulse");
  animation.add(params.animations, "sway").name("Sway");
  animation.close();

  const lighting = gui.addFolder("Luci");
  lighting
    .add(params, "sunIntensity", 0, 5, 0.1)
    .name("Sole")
    .onChange((value) => {
      directional.intensity = value;
    });
  lighting
    .add(params, "shadows")
    .name("Ombre")
    .onChange((value) => {
      renderer.shadowMap.enabled = value;
    });
  lighting.close();

  const material = gui.addFolder("Materiale");
  material
    .add(params, "materialType", materialOptions)
    .name("Tipo")
    .onChange(onMaterialChange);
  material
    .add(params, "wireframe")
    .name("Wireframe")
    .onChange((value) => {
      getMesh().material.wireframe = value;
    });
  material.close();

  const rendering = gui.addFolder("Rendering");
  rendering
    .add(params, "pixelRatio", 0.5, 2, 0.25)
    .name("Pixel ratio")
    .onChange((value) => {
      renderer.setPixelRatio(value);
      composer.setPixelRatio(value);
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  rendering
    .addColor(params, "background")
    .name("Sfondo (cielo spento)")
    .onChange((value) => {
      scene.background.set(value);
    });
  rendering
    .add(params, "skyVisible")
    .name("Sky")
    .onChange((value) => {
      sky.visible = value;
    });
  rendering.close();

  const cameraFolder = gui.addFolder("Camera");
  cameraFolder
    .add(params, "cameraMode", { Interactive: "orbit", Fixed: "fixed" })
    .name("Control")
    .onChange((mode) => {
      controls.enabled = mode === "orbit";
    });
  cameraFolder
    .add(params, "cameraView", cameraViewOptions)
    .name("View")
    .onChange(onCameraViewChange);
  cameraFolder
    .add(camera, "fov", 20, 90, 1)
    .name("FOV")
    .onChange(() => {
      camera.updateProjectionMatrix();
    });
  cameraFolder.close();

  return { stats, gui, params };
}
