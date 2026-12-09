import { Timer, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CONFIG } from "./config.js";
import { createScene } from "./core/scene.js";
import { createCamera } from "./core/camera.js";
import { createRenderer } from "./core/renderer.js";
import { createLights } from "./objects/lights.js";
import { createDemoMesh } from "./objects/demoMesh.js";
import { createDemoMaterial } from "./objects/demoMaterial.js";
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
import { updateMeshAnimations } from "./animation/meshAnimations.js";

const canvas = document.querySelector("#webgl");

const scene = createScene();
const camera = createCamera();
const renderer = createRenderer(canvas);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.fromArray(CONFIG.camera.target);
controls.update();
const cameraDistance = camera.position.distanceTo(controls.target);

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
let selectedMaterial = "standard";
scene.add(demoMesh, createGround());

function replaceMeshMaterial(mesh, materialType) {
  const previousMaterial = mesh.material;
  const nextMaterial = createDemoMaterial(materialType);
  nextMaterial.wireframe = previousMaterial.wireframe;
  mesh.material = nextMaterial;
  previousMaterial.dispose();
}

const { stats, params } = createDebugUI({
  renderer,
  scene,
  camera,
  directional,
  controls,
  getMesh: () => demoMesh,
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
  onObjectChange: (objectType) => {
    const nextMesh = objectFactories[objectType]();
    replaceMeshMaterial(nextMesh, selectedMaterial);
    scene.remove(demoMesh);
    disposeObject(demoMesh);
    demoMesh = nextMesh;
    scene.add(demoMesh);
  },
  onMaterialChange: (materialType) => {
    selectedMaterial = materialType;
    replaceMeshMaterial(demoMesh, materialType);
  },
  onCameraViewChange: (view) => {
    if (view === "default") {
      camera.position.fromArray(CONFIG.camera.position);
      camera.up.set(0, 1, 0);
      controls.target.fromArray(CONFIG.camera.target);
    } else {
      const directions = {
        front: new Vector3(0, 0, 1),
        side: new Vector3(1, 0, 0),
        top: new Vector3(0, 1, 0),
      };
      camera.up.set(0, 1, 0);
      if (view === "top") camera.up.set(0, 0, -1);
      camera.position
        .copy(controls.target)
        .addScaledVector(directions[view], cameraDistance);
    }
    controls.update();
  },
});

const timer = new Timer();
timer.connect(document);
let elapsed = 0;

function tick(timestamp) {
  timer.update(timestamp);

  const delta = timer.getDelta();
  elapsed += delta;

  updateMeshAnimations(demoMesh, delta, elapsed, params.animations);

  if (controls.enabled) controls.update();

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
