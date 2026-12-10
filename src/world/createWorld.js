import { createScene } from "../core/scene.js";
import { disposeObject } from "../utils/dispose.js";
import { createDemoMaterial } from "../objects/demoMaterial.js";
import { createDemoMesh } from "../objects/demoMesh.js";
import { createTorusMesh } from "../objects/torusMesh.js";
import {
  createConeMesh,
  createCylinderMesh,
  createIcosahedronMesh,
  createSphereMesh,
} from "../objects/primitiveMeshes.js";
import { createEnvironment } from "./environment.js";
import { createIce } from "./ice.js";
import { createLights } from "./lights.js";
import { createProps } from "./props.js";
import { createSnow } from "./snow.js";
import { createSnowman } from "./snowman.js";
import { createSnowpine } from "./snowpine.js";
import { createHouse } from "./house.js";
import { createTerrain } from "./terrain.js";
import { APP_DEFAULTS } from "../appDefaults.js";

const objectFactories = {
  box: createDemoMesh,
  torus: createTorusMesh,
  sphere: createSphereMesh,
  cone: createConeMesh,
  cylinder: createCylinderMesh,
  icosahedron: createIcosahedronMesh,
};

function replaceMeshMaterial(mesh, materialType) {
  const previousMaterial = mesh.material;
  const nextMaterial = createDemoMaterial(materialType);
  nextMaterial.wireframe = previousMaterial.wireframe;
  mesh.material = nextMaterial;
  previousMaterial.dispose();
}

export function createWorld(renderer, assets) {
  const scene = createScene();
  const environment = createEnvironment(scene, renderer);
  const { hemisphere, ambient, directional } = createLights();
  let demoMesh = objectFactories[APP_DEFAULTS.objectType]();
  let selectedMaterial = APP_DEFAULTS.materialType;
  const terrain = createTerrain();
  const props = createProps();
  const ice = createIce();
  const snow = createSnow();
  const snowman = createSnowman(assets.snowman);
  const snowpine = createSnowpine(assets.snowpine);
  const house = createHouse(assets.house);
  scene.add(
    hemisphere,
    ambient,
    directional,
    terrain,
    props,
    ice,
    snow.flakes,
    snowman,
    snowpine,
    house,
    demoMesh,
  );

  function setObject(objectType) {
    const createObject = Object.hasOwn(objectFactories, objectType)
      ? objectFactories[objectType]
      : null;

    if (!createObject) {
      throw new Error(`Unknown demo object "${objectType}".`);
    }

    const nextMesh = createObject();
    replaceMeshMaterial(nextMesh, selectedMaterial);
    scene.remove(demoMesh);
    disposeObject(demoMesh);
    demoMesh = nextMesh;
    scene.add(demoMesh);
  }

  function setMaterial(materialType) {
    selectedMaterial = materialType;
    replaceMeshMaterial(demoMesh, materialType);
  }

  return {
    scene,
    directional,
    sky: environment.sky,
    systems: [{ update: snow.update }],
    getMesh: () => demoMesh,
    setObject,
    setMaterial,
  };
}
