import { Timer } from "three";
import { CONFIG } from "./config.js";
import { createScene } from "./core/scene.js";
import { createCamera } from "./core/camera.js";
import { createRenderer } from "./core/renderer.js";
import { createLights } from "./objects/lights.js";
import { createDemoMesh } from "./objects/demoMesh.js";
import { createTorusMesh } from "./objects/torusMesh.js";
import {
  createConeMesh,
  createCylinderMesh,
  createIcosahedronMesh,
  createSphereMesh,
} from "./objects/primitiveMeshes.js";
import { createGround } from "./objects/ground.js";
import { createDebugUI } from "./ui/debug.js";
import { disposeObject } from "./utils/dispose.js";

const canvas = document.querySelector("#webgl");

const scene = createScene();
const camera = createCamera();
const renderer = createRenderer(canvas);

const { ambient, directional } = createLights();
scene.add(ambient, directional);

const objectFactories = {
  box: createDemoMesh,
  torus: createTorusMesh,
  sphere: createSphereMesh,
  cone: createConeMesh,
  cylinder: createCylinderMesh,
  icosahedron: createIcosahedronMesh,
};
let demoMesh = createTorusMesh();
scene.add(demoMesh, createGround());

const { stats, params } = createDebugUI({
  renderer,
  scene,
  camera,
  directional,
  getMesh: () => demoMesh,
  objectOptions: {
    Box: "box",
    Torus: "torus",
    Sphere: "sphere",
    Cone: "cone",
    Cylinder: "cylinder",
    Icosahedron: "icosahedron",
  },
  onObjectChange: (objectType) => {
    const nextMesh = objectFactories[objectType]();
    nextMesh.material.wireframe = demoMesh.material.wireframe;
    scene.remove(demoMesh);
    disposeObject(demoMesh);
    demoMesh = nextMesh;
    scene.add(demoMesh);
  },
});

const timer = new Timer();
timer.connect(document);

function tick(timestamp) {
  timer.update(timestamp);

  const delta = timer.getDelta();

  if (params.autoRotate) {
    demoMesh.rotation.x += delta * 0.6;
    demoMesh.rotation.y += delta * 0.6;
  }

  stats.begin();
  renderer.render(scene, camera);
  stats.end();
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, CONFIG.renderer.maxPixelRatio)
  );
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", onResize);

renderer.setAnimationLoop(tick);
