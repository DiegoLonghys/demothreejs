import GUI from "lil-gui";
import Stats from "stats-js";

export function createDebugUI({
  renderer,
  composer,
  scene,
  camera,
  directional,
  sky,
  controls,
  character,
  collisionHelpers,
  getMesh,
  objectOptions,
  materialOptions,
  cameraViewOptions,
  onObjectChange,
  onMaterialChange,
  onCameraViewChange,
  onMovementEnabledChange,
  onCameraFollowChange,
  onClockRunningChange,
  onClockTimeChange,
  getClockTime,
}) {
  const stats = new Stats();
  stats.showPanel(0);
  document.body.appendChild(stats.dom);

  const params = {
    animations: {
      spin: true,
      float: false,
      pulse: false,
      sway: false,
    },
    object: "torus",
    materialType: "standard",
    cameraMode: "orbit",
    cameraView: "default",
    shadows: renderer.shadowMap.enabled,
    sunIntensity: directional.intensity,
    wireframe: getMesh().material.wireframe,
    pixelRatio: renderer.getPixelRatio(),
    background: `#${scene.background.getHexString()}`,
    skyVisible: sky.visible,
    fogDensity: scene.fog?.isFogExp2 ? scene.fog.density : 0,
    characterVisible: character.visible,
    movementEnabled: true,
    cameraFollow: true,
    collisionVisible: collisionHelpers.visible,
    clockRunning: true,
    clockTime: getClockTime(),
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

  const characterFolder = gui.addFolder("Personaggio");
  characterFolder
    .add(params, "characterVisible")
    .name("Visibile")
    .onChange((value) => {
      character.visible = value;
    });
  characterFolder
    .add(params, "movementEnabled")
    .name("Movimento tastiera")
    .onChange(onMovementEnabledChange);
  characterFolder
    .add(params, "cameraFollow")
    .name("Camera segue")
    .onChange(onCameraFollowChange);
  characterFolder.close();

  const collisionFolder = gui.addFolder("Collisioni");
  collisionFolder
    .add(params, "collisionVisible")
    .name("Mostra hitbox")
    .onChange((value) => {
      collisionHelpers.visible = value;
    });
  collisionFolder.close();

  const clockFolder = gui.addFolder("Orologio");
  const clockTimeController = clockFolder
    .add(params, "clockTime", 0, 24, 0.25)
    .name("Imposta ora")
    .onChange(onClockTimeChange);
  clockFolder
    .add(params, "clockRunning")
    .name("Avanza")
    .onChange(onClockRunningChange);

  const lighting = gui.addFolder("Luci");
  lighting
    .add(params, "sunIntensity", 0, 5, 0.1)
    .name("Sole")
    .onChange((value) => {
      directional.userData.intensityOverride = value;
      directional.intensity = value;
    });
  lighting
    .add(params, "shadows")
    .name("Ombre")
    .onChange((value) => {
      renderer.shadowMap.enabled = value;
    });
  lighting.close();

  const atmosphere = gui.addFolder("Atmosfera");
  atmosphere
    .add(params, "fogDensity", 0, 0.01, 0.00025)
    .name("Nebbia")
    .onChange((value) => {
      if (scene.fog?.isFogExp2) scene.fog.density = value;
    });
  atmosphere.close();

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
      scene.userData.backgroundOverride = value;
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

  return { stats, gui, params, clockTimeController };
}
