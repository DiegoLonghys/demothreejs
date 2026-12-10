import { Box3, Vector3 } from "three";

function scaleObjectToSize(object, size, getCurrentSize) {
  const bounds = new Box3().setFromObject(object);
  const currentSize = getCurrentSize(bounds.getSize(new Vector3()));

  if (!Number.isFinite(currentSize) || currentSize <= 0) {
    throw new Error("Cannot scale a model with zero or invalid dimensions.");
  }

  object.scale.multiplyScalar(size / currentSize);
  object.updateMatrixWorld(true);

  const fittedBounds = new Box3().setFromObject(object);
  object.position.y -= fittedBounds.min.y;
}

export function fitObjectToHeight(object, height) {
  scaleObjectToSize(object, height, (size) => size.y);
}

export function fitObjectToWidth(object, width) {
  scaleObjectToSize(object, width, (size) => Math.max(size.x, size.z));
}

export function placeObjectOnTerrain(object, x, z, getTerrainHeight, baseHeight) {
  object.position.set(
    x,
    baseHeight + getTerrainHeight(x, z) + object.position.y,
    z
  );
}

export function enableObjectShadows(object) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}
