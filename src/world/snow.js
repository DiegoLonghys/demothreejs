import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from "three";
import { CONFIG } from "../config.js";

export function createSnow() {
  const { count, range, height, fallSpeed, windSpeed } = CONFIG.snow;
  const positions = new Float32Array(count * 3);
  let seed = 92431;

  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (random() * 2 - 1) * range;
    positions[index * 3 + 1] = random() * height;
    positions[index * 3 + 2] = (random() * 2 - 1) * range;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();

  const material = new PointsMaterial({
    color: "#e5f5ff",
    size: 0.075,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const flakes = new Points(geometry, material);

  function update(delta) {
    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      positions[offset] += windSpeed * delta;
      positions[offset + 1] -= fallSpeed * delta;

      if (positions[offset] > range) positions[offset] = -range;
      if (positions[offset + 1] < 0) positions[offset + 1] = height;
    }

    geometry.attributes.position.needsUpdate = true;
  }

  return { flakes, update };
}
