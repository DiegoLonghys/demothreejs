import { AmbientLight, DirectionalLight } from "three";

export function createLights() {
  const ambient = new AmbientLight(0xffffff, 0.6);

  const directional = new DirectionalLight(0xffffff, 2.5);
  directional.position.set(3, 5, 2);
  directional.castShadow = true;
  directional.shadow.mapSize.set(1024, 1024);

  return { ambient, directional };
}
