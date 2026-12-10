import { createScene } from "../core/scene.js";
import { createCollisionDebugGroup } from "../interaction/collisions.js";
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
import { createCharacter } from "../character/character.js";
import { createLights } from "./lights.js";
import { createLake } from "./lake.js";
import { createProps } from "./props.js";
import { createSnow } from "./snow.js";
import { createImportedProps } from "./importedProps.js";
import { createTerrain } from "./terrain.js";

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
  let demoMesh = createTorusMesh();
  let selectedMaterial = "standard";
  const terrain = createTerrain();
  const proceduralProps = createProps();
  const importedProps = createImportedProps(assets);
  const ice = createIce();
  const lake = createLake();
  const colliders = [
    ...proceduralProps.colliders,
    ...importedProps.colliders,
    ...ice.colliders,
  ];
  const collisionHelpers = createCollisionDebugGroup(colliders);
  const character = createCharacter(assets.snowman);
  const snow = createSnow();

  scene.add(
    hemisphere,
    ambient,
    directional,
    terrain,
    proceduralProps.group,
    importedProps.group,
    lake,
    collisionHelpers,
    character.root,
    ice.group,
    snow.flakes,
    demoMesh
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
    hemisphere,
    ambient,
    directional,
    sky: environment.sky,
    character,
    colliders,
    collisionHelpers,
    systems: [{ update: snow.update }],
    getMesh: () => demoMesh,
    setObject,
    setMaterial,
  };
}
