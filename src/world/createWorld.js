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
import { createGround } from "../objects/ground.js";
import { createLights } from "../objects/lights.js";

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

export function createWorld() {
  const scene = createScene();
  const { ambient, directional } = createLights();
  let demoMesh = createTorusMesh();
  let selectedMaterial = "standard";

  scene.add(ambient, directional, demoMesh, createGround());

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
    getMesh: () => demoMesh,
    setObject,
    setMaterial,
  };
}
