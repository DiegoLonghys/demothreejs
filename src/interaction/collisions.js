import {
  BoxGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
} from "three";
import { CONFIG } from "../config.js";
import { getTerrainHeight } from "../world/terrain.js";

const MAX_WALKABLE_SLOPE = 0.55;

export const MAX_DOUBLE_JUMP_HEIGHT =
  (CONFIG.movement.jumpVelocity ** 2 +
    (CONFIG.movement.doubleJumpVelocity +
      CONFIG.movement.sprintDoubleJumpBoost) ** 2) /
  (2 * CONFIG.movement.gravity);

function isBlocked(x, z, radius, colliders, characterY) {
  return colliders.some((collider) => {
    if (collider.climbable && characterY >= collider.topY) return false;

    if (collider.type === "box") {
      const closestX = Math.max(
        collider.x - collider.halfWidth,
        Math.min(x, collider.x + collider.halfWidth)
      );
      const closestZ = Math.max(
        collider.z - collider.halfDepth,
        Math.min(z, collider.z + collider.halfDepth)
      );
      const offsetX = x - closestX;
      const offsetZ = z - closestZ;
      return offsetX * offsetX + offsetZ * offsetZ < radius * radius;
    }

    const offsetX = x - collider.x;
    const offsetZ = z - collider.z;
    const combinedRadius = radius + collider.radius;
    return offsetX * offsetX + offsetZ * offsetZ < combinedRadius ** 2;
  });
}

function canWalkTerrain(currentX, currentZ, nextX, nextZ, characterY) {
  const currentGroundY =
    CONFIG.terrain.baseHeight + getTerrainHeight(currentX, currentZ);
  const nextGroundY =
    CONFIG.terrain.baseHeight + getTerrainHeight(nextX, nextZ);
  const horizontalDistance = Math.hypot(nextX - currentX, nextZ - currentZ);
  const maximumStepUp = horizontalDistance * MAX_WALKABLE_SLOPE;

  return (
    nextGroundY - currentGroundY <= maximumStepUp ||
    characterY >= nextGroundY
  );
}

export function moveCircleWithCollisions(
  x,
  z,
  deltaX,
  deltaZ,
  radius,
  colliders,
  characterY = -Infinity
) {
  const distance = Math.hypot(deltaX, deltaZ);
  const stepCount = Math.max(1, Math.ceil(distance / Math.max(radius * 0.5, 0.1)));
  const stepX = deltaX / stepCount;
  const stepZ = deltaZ / stepCount;
  let nextX = x;
  let nextZ = z;

  for (let step = 0; step < stepCount; step += 1) {
    const candidateX = nextX + stepX;
    if (
      canWalkTerrain(nextX, nextZ, candidateX, nextZ, characterY) &&
      !isBlocked(candidateX, nextZ, radius, colliders, characterY)
    ) {
      nextX = candidateX;
    }

    const candidateZ = nextZ + stepZ;
    if (
      canWalkTerrain(nextX, nextZ, nextX, candidateZ, characterY) &&
      !isBlocked(nextX, candidateZ, radius, colliders, characterY)
    ) {
      nextZ = candidateZ;
    }
  }

  return { x: nextX, z: nextZ };
}

export function getSupportingSurface(
  x,
  z,
  groundY,
  colliders,
  characterRadius = 0
) {
  return colliders.reduce((surfaceY, collider) => {
    if (!collider.climbable) return surfaceY;

    if (collider.type === "box") {
      if (
        Math.abs(x - collider.x) > collider.halfWidth + characterRadius ||
        Math.abs(z - collider.z) > collider.halfDepth + characterRadius
      ) {
        return surfaceY;
      }
    } else {
      const offsetX = x - collider.x;
      const offsetZ = z - collider.z;
      const supportRadius =
        (collider.supportRadius ?? collider.radius) + characterRadius;
      if (offsetX * offsetX + offsetZ * offsetZ > supportRadius ** 2) {
        return surfaceY;
      }
    }

    return Math.max(surfaceY, collider.topY);
  }, groundY);
}

export function createCollisionDebugGroup(colliders) {
  const group = new Group();
  const ringMaterial = new MeshBasicMaterial({
    color: "#ff6477",
    side: DoubleSide,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  const lineMaterial = new LineBasicMaterial({
    color: "#ff6477",
    transparent: true,
    opacity: 0.9,
  });

  for (const collider of colliders) {
    const groundY =
      CONFIG.terrain.baseHeight + getTerrainHeight(collider.x, collider.z);

    if (collider.type === "box") {
      const geometry = new EdgesGeometry(
        new BoxGeometry(collider.halfWidth * 2, 0.05, collider.halfDepth * 2)
      );
      const outline = new LineSegments(geometry, lineMaterial);
      outline.position.set(
        collider.x,
        (collider.climbable ? collider.topY : groundY) + 0.04,
        collider.z
      );
      group.add(outline);
      continue;
    }

    const ring = new Mesh(
      new RingGeometry(collider.radius - 0.04, collider.radius, 32),
      ringMaterial
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(
      collider.x,
      (collider.climbable ? collider.topY : groundY) + 0.04,
      collider.z
    );
    group.add(ring);
  }

  group.name = "Collision debug";
  group.visible = false;
  return group;
}
