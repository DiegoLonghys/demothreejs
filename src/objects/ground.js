import { Mesh, MeshStandardMaterial, PlaneGeometry } from "three";

export function createGround() {
  const geometry = new PlaneGeometry(20, 20);

  const material = new MeshStandardMaterial({
    color: "#34347d",
    roughness: 1,
  });

  const ground = new Mesh(geometry, material);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.25;
  ground.receiveShadow = true;

  return ground;
}
