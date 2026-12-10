import {
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { CONFIG } from "../config.js";
import { MAX_DOUBLE_JUMP_HEIGHT } from "../interaction/collisions.js";
import { getTerrainHeight } from "./terrain.js";

const treeLocations = [
  [21, -27],
  [31, -25],
  [41, -23],
  [21, -17],
  [31, -15],
  [41, -12],
  [21, -7],
  [31, -5],
  [41, -2],
  [21, 3],
  [31, 6],
  [41, 9],
  [22, 14],
  [33, 17],
  [44, 20],
];

const rockLocations = [
  [-10, -8, 1.3],
  [11, -9, 1.8],
  [24, 9, 1.4],
  [-14, 12, 2],
  [4, -26, 1.5],
];

function getTreeScale(index) {
  const sample = Math.sin((index + 1) * 127.1) * 43758.5453;
  const variation = sample - Math.floor(sample);
  return 0.72 + variation * 0.62;
}

export function createProps() {
  const group = new Group();
  const colliders = [];
  const { baseHeight } = CONFIG.terrain;
  const treeScales = treeLocations.map((_, index) => getTreeScale(index));
  const treeTrunkMaterial = new MeshStandardMaterial({
    color: "#39414b",
    roughness: 0.95,
  });
  const treeMaterials = [
    new MeshStandardMaterial({ color: "#183e4c", roughness: 0.88, flatShading: true }),
    new MeshStandardMaterial({ color: "#20515b", roughness: 0.88, flatShading: true }),
    new MeshStandardMaterial({ color: "#2e6470", roughness: 0.88, flatShading: true }),
  ];
  const dummy = new Object3D();

  const trunks = new InstancedMesh(
    new CylinderGeometry(0.13, 0.22, 1.5, 6),
    treeTrunkMaterial,
    treeLocations.length
  );

  treeLocations.forEach(([x, z], index) => {
    const groundY = baseHeight + getTerrainHeight(x, z);
    const scale = treeScales[index];
    dummy.position.set(x, groundY + 0.75 * scale, z);
    dummy.rotation.y = index * 0.83;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(index, dummy.matrix);
    colliders.push({ type: "circle", x, z, radius: 1.7 * scale });
  });

  trunks.castShadow = true;
  trunks.receiveShadow = true;
  group.add(trunks);

  const treeLayers = [
    { radius: 1.65, height: 3.2, y: 1.8 },
    { radius: 1.3, height: 2.8, y: 2.65 },
    { radius: 0.95, height: 2.3, y: 3.35 },
  ];

  treeLayers.forEach((layer, layerIndex) => {
    const trees = new InstancedMesh(
      new ConeGeometry(layer.radius, layer.height, 6, 1),
      treeMaterials[layerIndex],
      treeLocations.length
    );

    treeLocations.forEach(([x, z], index) => {
      const groundY = baseHeight + getTerrainHeight(x, z);
      const size = treeScales[index];
      dummy.position.set(x, groundY + layer.y * size, z);
      dummy.rotation.y = index * 0.83;
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      trees.setMatrixAt(index, dummy.matrix);
    });

    trees.castShadow = true;
    trees.receiveShadow = true;
    group.add(trees);
  });

  const rockGeometry = new DodecahedronGeometry(1, 0);
  const rockVertex = new Vector3();
  const rocks = new InstancedMesh(
    rockGeometry,
    new MeshStandardMaterial({
      color: "#657d91",
      roughness: 0.92,
      flatShading: true,
    }),
    rockLocations.length
  );

  rockLocations.forEach(([x, z, size], index) => {
    const groundY = baseHeight + getTerrainHeight(x, z);
    dummy.position.set(x, groundY + size * 0.42, z);
    dummy.rotation.set(index * 0.3, index * 0.7, index * 0.2);
    dummy.scale.set(size * 1.3, size * 0.8, size);
    dummy.updateMatrix();
    rocks.setMatrixAt(index, dummy.matrix);
    let maxVerticalOffset = -Infinity;
    const vertices = rockGeometry.getAttribute("position");
    for (let vertexIndex = 0; vertexIndex < vertices.count; vertexIndex += 1) {
      const verticalOffset = rockVertex
        .fromBufferAttribute(vertices, vertexIndex)
        .multiply(dummy.scale)
        .applyEuler(dummy.rotation).y;
      maxVerticalOffset = Math.max(maxVerticalOffset, verticalOffset);
    }
    const topY = dummy.position.y + maxVerticalOffset;
    colliders.push({
      type: "circle",
      x,
      z,
      radius: size * 1.2,
      ...(topY - groundY <= MAX_DOUBLE_JUMP_HEIGHT
        ? { climbable: true, topY }
        : {}),
    });
  });

  rocks.castShadow = true;
  rocks.receiveShadow = true;
  group.add(rocks);

  const mountainMaterial = new MeshStandardMaterial({
    color: "#344e67",
    roughness: 1,
    flatShading: true,
  });
  const mountainSnowMaterial = new MeshStandardMaterial({
    color: "#eaf6ff",
    roughness: 0.96,
    flatShading: true,
  });
  const mountainLocations = [
    [-44, -38, 22, 60],
    [-42, -10, 25, 70],
    [-44, 19, 23, 64],
    [-40, 47, 19, 76],
  ];

  for (const [x, z, radius, height] of mountainLocations) {
    const groundY = baseHeight + getTerrainHeight(x, z);
    colliders.push({ type: "circle", x, z, radius });
    const mountain = new Mesh(
      new ConeGeometry(radius, height, 6, 1),
      mountainMaterial
    );
    mountain.position.set(x, groundY + height * 0.47, z);
    mountain.rotation.y = x * 0.07;
    mountain.castShadow = true;
    mountain.receiveShadow = true;
    group.add(mountain);

    const snowCapHeight = height * 0.54;
    const snowCap = new Mesh(
      new ConeGeometry(radius * 0.51, snowCapHeight, 6, 1),
      mountainSnowMaterial
    );
    snowCap.position.set(
      x,
      groundY + height * 0.44 + snowCapHeight * 0.5,
      z
    );
    snowCap.rotation.y = mountain.rotation.y;
    snowCap.castShadow = true;
    snowCap.receiveShadow = true;
    group.add(snowCap);
  }

  return { group, colliders };
}
