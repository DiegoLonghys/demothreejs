import { Color, FogExp2, MathUtils, PMREMGenerator, Scene } from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { CONFIG } from "../config.js";

function configureSky(sky) {
  const { environment } = CONFIG;
  const uniforms = sky.material.uniforms;

  uniforms.turbidity.value = environment.turbidity;
  uniforms.rayleigh.value = environment.rayleigh;
  uniforms.mieCoefficient.value = environment.mieCoefficient;
  uniforms.mieDirectionalG.value = environment.mieDirectionalG;
  uniforms.sunPosition.value.setFromSphericalCoords(
    1,
    MathUtils.degToRad(90 - environment.sunElevation),
    MathUtils.degToRad(environment.sunAzimuth),
  );
  sky.scale.setScalar(environment.skyScale);

  return sky;
}

export function createEnvironment(scene, renderer) {
  scene.background = new Color(CONFIG.scene.background);
  scene.fog = new FogExp2(
    CONFIG.environment.fogColor,
    CONFIG.environment.fogDensity,
  );

  const sky = configureSky(new Sky());
  scene.add(sky);

  const environmentSky = configureSky(new Sky());
  environmentSky.material.uniforms.showSunDisc.value = 0;
  const environmentScene = new Scene();
  environmentScene.add(environmentSky);

  const pmremGenerator = new PMREMGenerator(renderer);
  const environmentTarget = pmremGenerator.fromScene(
    environmentScene,
    0.04,
    0.1,
    CONFIG.environment.skyScale * 2,
  );
  scene.environment = environmentTarget.texture;
  pmremGenerator.dispose();
  environmentSky.geometry.dispose();
  environmentSky.material.dispose();

  return {
    sky,
    dispose() {
      scene.remove(sky);
      scene.environment = null;
      environmentTarget.dispose();
      sky.geometry.dispose();
      sky.material.dispose();
    },
  };
}
