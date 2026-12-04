import { Timer } from "three";
import { CONFIG } from "./config.js";
import { createScene } from "./core/scene.js";
import { createCamera } from "./core/camera.js";
import { createRenderer } from "./core/renderer.js";
import { createLights } from "./objects/lights.js";
import { createDemoMesh } from "./objects/demoMesh.js";
import { createGround } from "./objects/ground.js";
import { createDebugUI } from "./ui/debug.js";

const canvas = document.querySelector("#webgl");

const scene = createScene();
const camera = createCamera();
const renderer = createRenderer(canvas);

const { ambient, directional } = createLights();
scene.add(ambient, directional);

const demoMesh = createDemoMesh();
scene.add(demoMesh, createGround());

const { stats, params } = createDebugUI({
  renderer,
  scene,
  camera,
  directional,
  mesh: demoMesh,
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
