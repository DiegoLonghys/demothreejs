import { Timer } from "three";
import { createScene } from "./core/scene.js";
import { createCamera } from "./core/camera.js";
import { createRenderer } from "./core/renderer.js";
import { createLights } from "./objects/lights.js";
import { createDemoMesh } from "./objects/demoMesh.js";
import { createGround } from "./objects/ground.js";

const canvas = document.querySelector("#webgl");

const scene = createScene();
const camera = createCamera();
const renderer = createRenderer(canvas);

const { ambient, directional } = createLights();
scene.add(ambient, directional);

const demoMesh = createDemoMesh();
scene.add(demoMesh, createGround());

const timer = new Timer();
timer.connect(document);

function tick(timestamp) {
  timer.update(timestamp);

  const elapsed = timer.getElapsed();

  demoMesh.rotation.x = elapsed * 0.6;
  demoMesh.rotation.y = elapsed * 0.6;

  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", onResize);

renderer.setAnimationLoop(tick);
