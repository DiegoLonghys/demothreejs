import { Box3, Group, PointLight, Vector3 } from "three";
import { CONFIG } from "../config.js";
import { MAX_DOUBLE_JUMP_HEIGHT } from "../interaction/collisions.js";
import {
  enableObjectShadows,
  fitObjectToHeight,
  fitObjectToWidth,
  placeObjectOnTerrain,
} from "../utils/modelPlacement.js";
import { getTerrainHeight } from "./terrain.js";

const chaletPosition = [0, -12];
const chaletHeight = 10.5;
const forest = [
  ["snowPine", 17, -30, 5.5],
  ["snowFir", 25, -31, 5.2],
  ["snowPine", 34, -29, 5.8],
  ["snowFir", 43, -26, 5.4],
  ["snowFir", 18, -21, 5.8],
  ["snowPine", 27, -20, 4.8],
  ["snowFir", 37, -20, 5.5],
  ["snowPine", 46, -17, 5],
  ["snowPine", 18, -10, 5.2],
  ["snowFir", 28, -9, 5.7],
  ["snowPine", 38, -8, 4.8],
  ["snowFir", 47, -5, 5.6],
  ["snowFir", 18, 2, 5],
  ["snowPine", 28, 3, 5.8],
  ["snowFir", 38, 4, 5.2],
  ["snowPine", 47, 7, 5.7],
  ["snowPine", 18, 14, 5.7],
  ["snowFir", 28, 16, 5.1],
  ["snowPine", 38, 18, 5.8],
  ["snowFir", 47, 21, 5],
  ["snowFir", 21, 27, 5.4],
  ["snowPine", 32, 30, 4.9],
  ["snowFir", 43, 33, 5.6],
];
const shrubPositions = [
  [22, -26],
  [30, -27],
  [40, -24],
  [22, -16],
  [34, -15],
  [43, -11],
  [23, -5],
  [34, -3],
  [44, 1],
  [22, 10],
  [33, 12],
  [43, 15],
  [24, 23],
  [36, 26],
];

const boulderPlacements = [
  [-7, -18, 2.2],
  [8, -16, 1.8],
  [9, -8, 1.7],
  [-12, 8, 2],
  [25, 7, 2.1],
];
const cragPlacements = [
  [-12, -24, 3.2],
  [25, -14, 3.5],
  [-12, 26, 3.1],
];
const screePlacements = [
  [-11, -29],
  [10, -26],
  [-10, 27],
  [10, 22],
];

function getTreeHeightVariation(index) {
  const sample = Math.sin((index + 1) * 91.7) * 28411.73;
  const variation = sample - Math.floor(sample);
  return 0.72 + variation * 0.62;
}

function cloneAssetScene(assets, name) {
  const source = assets[name]?.scene;
  if (!source) {
    throw new Error(`The "${name}" GLTF asset does not contain a scene.`);
  }

  return source.clone(true);
}

function placeImportedModel(model, x, z, heightOffset = 0) {
  model.position.y += heightOffset;
  placeObjectOnTerrain(
    model,
    x,
    z,
    getTerrainHeight,
    CONFIG.terrain.baseHeight
  );
  enableObjectShadows(model);
}

function getTerrainY(x, z) {
  return CONFIG.terrain.baseHeight + getTerrainHeight(x, z);
}

function getModelBounds(model) {
  const bounds = new Box3().setFromObject(model);
  if (bounds.isEmpty()) {
    throw new Error("Cannot create a collider for a model with no geometry.");
  }
  return bounds;
}

function getClimbableProperties(bounds, groundY) {
  const topY = bounds.max.y;
  return topY - groundY <= MAX_DOUBLE_JUMP_HEIGHT
    ? { climbable: true, topY }
    : {};
}

function addFittedModel(group, assets, name, {
  x,
  z,
  size,
  axis = "height",
  rotation = 0,
  heightOffset = 0,
}) {
  const model = cloneAssetScene(assets, name);

  if (axis === "width") {
    fitObjectToWidth(model, size);
  } else {
    fitObjectToHeight(model, size);
  }

  model.rotation.y = rotation;
  placeImportedModel(model, x, z, heightOffset);
  group.add(model);

  return model;
}

function makeFestoonBulbsGlow(model) {
  model.traverse((child) => {
    if (!child.isMesh) return;

    const sourceMaterials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    const glowingMaterials = sourceMaterials.map((sourceMaterial) => {
      const material = sourceMaterial.clone();
      material.emissive?.set("#ffb867");
      material.emissiveIntensity = 0.32;
      return material;
    });

    child.material = Array.isArray(child.material)
      ? glowingMaterials
      : glowingMaterials[0];
  });
}

export function createImportedProps(assets) {
  const group = new Group();
  const colliders = [];
  const [chaletX, chaletZ] = chaletPosition;

  addFittedModel(group, assets, "chalet", {
    x: chaletX,
    z: chaletZ,
    size: chaletHeight,
  });
  colliders.push({
    type: "box",
    x: chaletX,
    z: chaletZ,
    halfWidth: 4.5,
    halfDepth: 6.25,
  });

  const snowTile = addFittedModel(group, assets, "snowTile", {
    x: -14,
    z: 1,
    size: 11,
    axis: "width",
  });
  const snowBounds = getModelBounds(snowTile);
  const snowCenter = snowBounds.getCenter(new Vector3());
  const snowSize = snowBounds.getSize(new Vector3());
  colliders.push({
    type: "box",
    x: snowCenter.x,
    z: snowCenter.z,
    halfWidth: snowSize.x / 2,
    halfDepth: snowSize.z / 2,
    ...getClimbableProperties(
      snowBounds,
      getTerrainY(snowCenter.x, snowCenter.z)
    ),
  });

  forest.forEach(([assetName, x, z, baseHeight], index) => {
    const height = baseHeight * getTreeHeightVariation(index);
    const tree = addFittedModel(group, assets, assetName, {
      x,
      z,
      size: height,
      rotation: index * 2.4,
    });
    const treeBounds = getModelBounds(tree);
    const treeCenter = treeBounds.getCenter(new Vector3());
    colliders.push({
      type: "circle",
      x: treeCenter.x,
      z: treeCenter.z,
      radius: Math.max(1.35, height * 0.29),
      ...getClimbableProperties(treeBounds, getTerrainY(x, z)),
    });
  });

  shrubPositions.forEach(([x, z], index) => {
    const shrub = addFittedModel(group, assets, "dwarfPineShrub", {
      x,
      z,
      size: 1.7,
      axis: "width",
      rotation: index * 1.7,
    });
    const shrubBounds = getModelBounds(shrub);
    const shrubCenter = shrubBounds.getCenter(new Vector3());
    const shrubSize = shrubBounds.getSize(new Vector3());
    colliders.push({
      type: "circle",
      x: shrubCenter.x,
      z: shrubCenter.z,
      radius: Math.max(shrubSize.x, shrubSize.z) * 0.4,
      ...getClimbableProperties(shrubBounds, getTerrainY(x, z)),
    });
  });

  boulderPlacements.forEach(([x, z, height], index) => {
    const boulder = addFittedModel(group, assets, "glacialBoulder", {
      x,
      z,
      size: height,
      rotation: index * 0.9,
    });
    const bounds = getModelBounds(boulder);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    colliders.push({
      type: "circle",
      x: center.x,
      z: center.z,
      radius: Math.max(size.x, size.z) * 0.4,
      ...getClimbableProperties(bounds, getTerrainY(x, z)),
    });
  });

  cragPlacements.forEach(([x, z, height], index) => {
    const crag = addFittedModel(group, assets, "rockCrag", {
      x,
      z,
      size: height,
      rotation: index * 1.3,
    });
    const bounds = getModelBounds(crag);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    colliders.push({
      type: "circle",
      x: center.x,
      z: center.z,
      radius: Math.max(size.x, size.z) * 0.4,
      ...getClimbableProperties(bounds, getTerrainY(x, z)),
    });
  });

  screePlacements.forEach(([x, z], index) => {
    const scree = addFittedModel(group, assets, "screeScatter", {
      x,
      z,
      size: 3.6,
      axis: "width",
      rotation: index * 1.2,
    });
    const bounds = getModelBounds(scree);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    colliders.push({
      type: "circle",
      x: center.x,
      z: center.z,
      radius: Math.max(size.x, size.z) * 0.4,
      ...getClimbableProperties(bounds, getTerrainY(x, z)),
    });
  });

  for (const side of [-1, 1]) {
    const sideX = chaletX + side * 4.35;
    const festoon = addFittedModel(group, assets, "festoonLights", {
      x: sideX,
      z: chaletZ,
      size: 9,
      axis: "width",
      rotation: Math.PI / 2,
      heightOffset: 5.1,
    });
    makeFestoonBulbsGlow(festoon);

    const wallLight = new PointLight(0xffbd79, 18, 18, 2);
    wallLight.position.set(sideX, getTerrainY(sideX, chaletZ) + 5.8, chaletZ);
    group.add(wallLight);
  }

  const mapBoard = addFittedModel(group, assets, "pisteMapBoard", {
    x: chaletX - 7.5,
    z: chaletZ + 8,
    size: 4,
    rotation: Math.PI / 8,
  });
  const mapBounds = getModelBounds(mapBoard);
  const mapCenter = mapBounds.getCenter(new Vector3());
  const mapSize = mapBounds.getSize(new Vector3());
  colliders.push({
    type: "circle",
    x: mapCenter.x,
    z: mapCenter.z,
    radius: Math.max(mapSize.x, mapSize.z) * 0.4,
    ...getClimbableProperties(mapBounds, getTerrainY(mapCenter.x, mapCenter.z)),
  });

  const signpost = addFittedModel(group, assets, "slopeSignpost", {
    x: chaletX + 7.5,
    z: chaletZ + 8,
    size: 4.2,
    rotation: -Math.PI / 5,
  });
  const signBounds = getModelBounds(signpost);
  const signCenter = signBounds.getCenter(new Vector3());
  const signSize = signBounds.getSize(new Vector3());
  colliders.push({
    type: "circle",
    x: signCenter.x,
    z: signCenter.z,
    radius: Math.max(signSize.x, signSize.z) * 0.4,
    ...getClimbableProperties(
      signBounds,
      getTerrainY(signCenter.x, signCenter.z)
    ),
  });

  return { group, colliders };
}
