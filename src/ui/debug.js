import GUI from "lil-gui";
import Stats from "stats-js";

export function createDebugUI({
  renderer,
  scene,
  camera,
  directional,
  getMesh,
  objectOptions,
  onObjectChange,
}) {
  const stats = new Stats();
  stats.showPanel(0);
  document.body.appendChild(stats.dom);

  const params = {
    autoRotate: true,
    object: "torus",
    shadows: renderer.shadowMap.enabled,
    sunIntensity: directional.intensity,
    wireframe: getMesh().material.wireframe,
    pixelRatio: renderer.getPixelRatio(),
    background: `#${scene.background.getHexString()}`,
  };

  const gui = new GUI({ title: "Frozen · debug" });

  gui
    .add(params, "object", objectOptions)
    .name("Oggetto")
    .onChange(onObjectChange);

  const animation = gui.addFolder("Animazione");
  animation.add(params, "autoRotate").name("Auto rotate");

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

  const material = gui.addFolder("Materiale");
  material
    .add(params, "wireframe")
    .name("Wireframe")
    .onChange((value) => {
      getMesh().material.wireframe = value;
    });

  const rendering = gui.addFolder("Rendering");
  rendering
    .add(params, "pixelRatio", 0.5, 2, 0.25)
    .name("Pixel ratio")
    .onChange((value) => {
      renderer.setPixelRatio(value);
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  rendering
    .addColor(params, "background")
    .name("Sfondo")
    .onChange((value) => {
      scene.background.set(value);
    });

  const cameraFolder = gui.addFolder("Camera");
  cameraFolder
    .add(camera, "fov", 20, 90, 1)
    .name("FOV")
    .onChange(() => {
      camera.updateProjectionMatrix();
    });

  return { stats, gui, params };
}
