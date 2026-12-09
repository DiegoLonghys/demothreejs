import {
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
} from "three";
import { CONFIG } from "../config.js";
import { getTerrainHeight } from "./terrain.js";

const treeLocations = [
  [-15, -12],
  [-21, -22],
  [-8, -27],
  [15, -19],
  [22, -27],
  [17, 12],
  [-19, 10],
  [29, 1],
  [-29, -4],
];

const rockLocations = [
  [-10, -8, 1.3],
  [11, -9, 1.8],
  [24, 9, 1.4],
  [-24, -16, 2],
  [4, -26, 1.5],
];

export function createProps() {
  const group = new Group();
  const { baseHeight } = CONFIG.terrain;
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
    dummy.position.set(x, groundY + 0.75, z);
    dummy.rotation.y = index * 0.83;
    dummy.updateMatrix();
    trunks.setMatrixAt(index, dummy.matrix);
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
      const size = 0.86 + (index % 3) * 0.1;
      dummy.position.set(x, groundY + layer.y, z);
      dummy.rotation.y = index * 0.83;
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      trees.setMatrixAt(index, dummy.matrix);
    });

    trees.castShadow = true;
    trees.receiveShadow = true;
    group.add(trees);
  });

  const rocks = new InstancedMesh(
    new DodecahedronGeometry(1, 0),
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
  });

  rocks.castShadow = true;
  rocks.receiveShadow = true;
  group.add(rocks);

  const mountainMaterial = new MeshStandardMaterial({
    color: "#344e67",
    roughness: 1,
    flatShading: true,
  });
  const mountainLocations = [
    [-48, -42, 24, 32],
    [-24, -48, 34, 43],
    [13, -52, 28, 38],
    [47, -45, 37, 48],
  ];

  for (const [x, z, radius, height] of mountainLocations) {
    const mountain = new Mesh(
      new ConeGeometry(radius, height, 6, 1),
      mountainMaterial
    );
    mountain.position.set(
      x,
      baseHeight + getTerrainHeight(x, z) + height * 0.47,
      z
    );
    mountain.rotation.y = x * 0.07;
    mountain.castShadow = true;
    mountain.receiveShadow = true;
    group.add(mountain);
  }

  return group;
}
