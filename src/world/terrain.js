import {
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
} from "three";
import { CONFIG } from "../config.js";

const snowColor = new Color(CONFIG.materials.snow.color);
const shadowColor = new Color(CONFIG.materials.snow.shadowColor);

export function getTerrainHeight(x, z) {
  const terrainHeight =
    Math.sin(x * 0.075) * Math.cos(z * 0.055) * 0.42 +
    Math.sin((x + z) * 0.12) * 0.16 +
    Math.cos(z * 0.19 - x * 0.08) * 0.06;
  const lakeDistance = Math.hypot(x - CONFIG.lake.x, z - CONFIG.lake.z);
  if (lakeDistance <= CONFIG.lake.innerRadius) return -CONFIG.lake.depth;
  if (lakeDistance >= CONFIG.lake.outerRadius) return terrainHeight;

  const shoreProgress =
    (lakeDistance - CONFIG.lake.innerRadius) /
    (CONFIG.lake.outerRadius - CONFIG.lake.innerRadius);
  const easedShoreProgress =
    shoreProgress * shoreProgress * (3 - 2 * shoreProgress);

  return (
    -CONFIG.lake.depth +
    (terrainHeight + CONFIG.lake.depth) * easedShoreProgress
  );
}

export function createTerrain() {
  const { size, segments, baseHeight } = CONFIG.terrain;
  const geometry = new PlaneGeometry(size, size, segments, segments);
  const positions = geometry.attributes.position;
  const colors = [];

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const z = -positions.getY(index);
    const height = getTerrainHeight(x, z);
    const colorMix = Math.min(1, Math.max(0, (height + 0.5) * 0.55));
    const color = snowColor.clone().lerp(shadowColor, colorMix);

    positions.setZ(index, height);
    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();

  const material = new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: CONFIG.materials.snow.roughness,
    metalness: 0,
    clearcoat: CONFIG.materials.snow.clearcoat,
    clearcoatRoughness: 0.8,
  });
  const terrain = new Mesh(geometry, material);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = baseHeight;
  terrain.receiveShadow = true;

  return terrain;
}
