import {
  Box3,
  CircleGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  Vector3,
} from "three";
import { CONFIG } from "../config.js";
import { MAX_DOUBLE_JUMP_HEIGHT } from "../interaction/collisions.js";
import { getTerrainHeight } from "./terrain.js";

export function createIce() {
  const ice = new Group();
  const colliders = [];
  const { baseHeight } = CONFIG.terrain;
  const material = new MeshPhysicalMaterial({
    ...CONFIG.materials.ice,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.25,
  });

  const patches = [
    { x: -5, z: -5, radius: 2.8 },
    { x: 5, z: -2, radius: 2.2 },
    { x: 8, z: 7, radius: 1.8 },
  ];

  for (const patch of patches) {
    const mesh = new Mesh(
      new CircleGeometry(patch.radius, 10),
      material
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(
      patch.x,
      baseHeight + getTerrainHeight(patch.x, patch.z) + 0.015,
      patch.z
    );
    mesh.receiveShadow = true;
    ice.add(mesh);
  }

  const shardGeometry = new IcosahedronGeometry(1, 0);
  const shards = [
    { x: -7, z: -3, scale: [0.65, 1.7, 0.8], rotation: 0.4 },
    { x: 6, z: -5, scale: [0.8, 1.25, 0.65], rotation: -0.6 },
    { x: 9, z: 6, scale: [0.5, 1.1, 0.7], rotation: 0.2 },
  ];

  for (const shard of shards) {
    const mesh = new Mesh(shardGeometry, material);
    const groundY = baseHeight + getTerrainHeight(shard.x, shard.z);
    mesh.position.set(
      shard.x,
      groundY + shard.scale[1] * 0.65,
      shard.z
    );
    mesh.scale.set(...shard.scale);
    mesh.rotation.z = shard.rotation;
    mesh.castShadow = true;
    ice.add(mesh);

    const bounds = new Box3().setFromObject(mesh);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    const topY = bounds.max.y;
    colliders.push({
      type: "circle",
      x: center.x,
      z: center.z,
      radius: Math.max(size.x, size.z) * 0.4,
      ...(topY - groundY <= MAX_DOUBLE_JUMP_HEIGHT
        ? { climbable: true, topY }
        : {}),
    });
  }

  return { group: ice, colliders };
}
