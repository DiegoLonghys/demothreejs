import { Mesh, MeshStandardMaterial, PlaneGeometry } from "three";
import { CONFIG } from "../config.js";

export function createGround() {
  const { color, roughness } = CONFIG.materials.ground;
  const geometry = new PlaneGeometry(20, 20);

  const material = new MeshStandardMaterial({
    color,
    roughness,
  });

  const ground = new Mesh(geometry, material);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.25;
  ground.receiveShadow = true;

  return ground;
}
