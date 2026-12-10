import { Vector3 } from "three";
import { CONFIG } from "../config.js";
import {
  getSupportingSurface,
  moveCircleWithCollisions,
} from "./collisions.js";
import { getTerrainHeight } from "../world/terrain.js";

const movementKeys = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowleft",
  "arrowdown",
  "arrowright",
]);
const TERRAIN_MARGIN = 2;
const WALK_SPEED = 3;
const RUN_SPEED = 5.5;
const SPRINT_SPEED = 8.5;
const TURN_SPEED = 2.4;
const CAMERA_FOLLOW_SMOOTHNESS = 9;
const CAMERA_ALIGNMENT_TOLERANCE = 0.0004;
const DOUBLE_TAP_WINDOW = 320;
const { jumpVelocity, doubleJumpVelocity, gravity, maxJumps } =
  CONFIG.movement;
const PLAYER_RADIUS = 0.55;

function isInteractiveElement(target) {
  return (
    target instanceof Element &&
    (target.isContentEditable ||
      target.closest("input, textarea, select, button, .lil-gui"))
  );
}

function getKeyIdentifier(event) {
  return event.key.toLowerCase();
}

function getTravelDirection(key) {
  if (key === "w" || key === "arrowup") return "forward";
  if (key === "s" || key === "arrowdown") return "backward";
  return null;
}

export function createKeyboardMovement({
  character,
  camera,
  controls,
  colliders = [],
}) {
  const pressedKeys = new Set();
  const direction = new Vector3();
  const forward = new Vector3();
  const desiredCameraPosition = new Vector3();
  const desiredCameraTarget = new Vector3();
  let enabled = true;
  let cameraFollow = true;
  let cameraTransitioning = false;
  let cameraManuallyPositioned = false;
  let wasMoving = false;
  let lastDirectionTap = null;
  let movementTier = 0;
  let movementState = { moving: false, running: false, jumping: false };
  let verticalVelocity = 0;
  let jumpHeight = 0;
  let grounded = true;
  let jumpCount = 0;
  let jumpStartY = character.position.y;
  let groundedSurfaceY = null;

  function onKeyDown(event) {
    if (event.code === "Space") {
      if (!enabled || event.repeat || isInteractiveElement(event.target)) return;
      event.preventDefault();
      if (jumpCount < maxJumps) {
        if (jumpCount === 0) {
          jumpStartY = character.position.y;
          jumpHeight = 0;
        }
        const doubleJumpBoost =
          movementTier === 2
            ? CONFIG.movement.sprintDoubleJumpBoost
            : movementTier === 1
              ? CONFIG.movement.runDoubleJumpBoost
              : 0;
        verticalVelocity =
          jumpCount === 0
            ? jumpVelocity
            : doubleJumpVelocity + doubleJumpBoost;
        jumpCount += 1;
        grounded = false;
      }
      return;
    }

    const key = getKeyIdentifier(event);
    if (!movementKeys.has(key) || isInteractiveElement(event.target)) return;

    event.preventDefault();
    const travelDirection = getTravelDirection(key);
    if (travelDirection && !event.repeat) {
      const now = performance.now();
      if (
        lastDirectionTap?.direction === travelDirection &&
        now - lastDirectionTap.time <= DOUBLE_TAP_WINDOW
      ) {
        lastDirectionTap = {
          direction: travelDirection,
          time: now,
          count: Math.min(lastDirectionTap.count + 1, 3),
        };
        movementTier = lastDirectionTap.count - 1;
      } else {
        lastDirectionTap = { direction: travelDirection, time: now, count: 1 };
        movementTier = 0;
      }
    }
    pressedKeys.add(key);
  }

  function onKeyUp(event) {
    const key = getKeyIdentifier(event);
    pressedKeys.delete(key);
    const travelDirection = getTravelDirection(key);
    if (travelDirection && lastDirectionTap?.direction === travelDirection) {
      const stillMovingInDirection =
        travelDirection === "forward"
          ? pressedKeys.has("w") || pressedKeys.has("arrowup")
          : pressedKeys.has("s") || pressedKeys.has("arrowdown");
      if (!stillMovingInDirection) movementTier = 0;
    }
  }

  function clearPressedKeys() {
    pressedKeys.clear();
    lastDirectionTap = null;
    movementTier = 0;
  }

  function onCameraInteraction() {
    cameraManuallyPositioned = true;
    cameraTransitioning = false;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearPressedKeys);
  controls.addEventListener?.("start", onCameraInteraction);

  function getFocusPoint() {
    return new Vector3(
      character.position.x,
      character.position.y + 1,
      character.position.z
    );
  }

  function getBehindOffset() {
    const distance = Math.hypot(
      CONFIG.camera.position[0],
      CONFIG.camera.position[2]
    );
    return new Vector3(
      -Math.sin(character.rotation.y) * distance,
      CONFIG.camera.position[1],
      -Math.cos(character.rotation.y) * distance
    );
  }

  function updateChaseCamera(delta) {
    desiredCameraTarget.copy(getFocusPoint());
    desiredCameraPosition
      .copy(desiredCameraTarget)
      .add(getBehindOffset());
    const interpolation = 1 - Math.exp(-CAMERA_FOLLOW_SMOOTHNESS * delta);
    controls.target.lerp(desiredCameraTarget, interpolation);
    camera.position.lerp(desiredCameraPosition, interpolation);
    controls.update();

    if (
      controls.target.distanceToSquared(desiredCameraTarget) <
        CAMERA_ALIGNMENT_TOLERANCE &&
      camera.position.distanceToSquared(desiredCameraPosition) <
        CAMERA_ALIGNMENT_TOLERANCE
    ) {
      controls.target.copy(desiredCameraTarget);
      camera.position.copy(desiredCameraPosition);
      cameraTransitioning = false;
    }
  }

  function setCameraFollow(value) {
    cameraFollow = value;
    cameraTransitioning = cameraFollow;
    cameraManuallyPositioned = false;
  }

  return {
    update(delta) {
      if (!enabled) {
        clearPressedKeys();
      }

      const turnInput = enabled
        ? Number(pressedKeys.has("a") || pressedKeys.has("arrowleft")) -
          Number(pressedKeys.has("d") || pressedKeys.has("arrowright"))
        : 0;
      const forwardInput = enabled
        ? Number(pressedKeys.has("w") || pressedKeys.has("arrowup")) -
          Number(pressedKeys.has("s") || pressedKeys.has("arrowdown"))
        : 0;
      const travelDirection =
        forwardInput > 0 ? "forward" : forwardInput < 0 ? "backward" : null;

      const previousPosition = character.position.clone();
      const turned = turnInput !== 0;
      if (turned) {
        character.rotation.y += turnInput * TURN_SPEED * delta;
      }

      forward.set(
        Math.sin(character.rotation.y),
        0,
        Math.cos(character.rotation.y)
      );
      direction.copy(forward).multiplyScalar(forwardInput);

      if (!grounded) {
        verticalVelocity -= gravity * delta;
        jumpHeight += verticalVelocity * delta;
        character.position.y = jumpStartY + jumpHeight;
      }

      if (direction.lengthSq() > 0) {
        direction.normalize();
        const speed =
          movementTier === 2
            ? SPRINT_SPEED
            : movementTier === 1
              ? RUN_SPEED
              : WALK_SPEED;
        const lakeDistance = Math.hypot(
          character.position.x - CONFIG.lake.x,
          character.position.z - CONFIG.lake.z
        );
        const waterSurfaceY =
          CONFIG.terrain.baseHeight -
          CONFIG.lake.depth +
          CONFIG.lake.surfaceOffset;
        const inWater =
          lakeDistance <= CONFIG.lake.waterRadius &&
          character.position.y < waterSurfaceY + 0.4;
        const movementSpeed = speed * (
          inWater ? CONFIG.lake.movementMultiplier : 1
        );
        const limit = CONFIG.terrain.size / 2 - TERRAIN_MARGIN;
        const desiredX = Math.max(
          -limit,
          Math.min(limit, character.position.x + direction.x * movementSpeed * delta)
        );
        const desiredZ = Math.max(
          -limit,
          Math.min(limit, character.position.z + direction.z * movementSpeed * delta)
        );
        const resolvedPosition = moveCircleWithCollisions(
          character.position.x,
          character.position.z,
          desiredX - character.position.x,
          desiredZ - character.position.z,
          PLAYER_RADIUS,
          colliders,
          character.position.y
        );
        character.position.x = resolvedPosition.x;
        character.position.z = resolvedPosition.z;
      }

      const groundHeight =
        CONFIG.terrain.baseHeight +
        getTerrainHeight(character.position.x, character.position.z);
      const supportHeight = getSupportingSurface(
        character.position.x,
        character.position.z,
        groundHeight,
        colliders,
        PLAYER_RADIUS
      );

      if (!grounded) {
        if (verticalVelocity <= 0 && character.position.y <= supportHeight) {
          character.position.y = supportHeight;
          groundedSurfaceY =
            supportHeight > groundHeight + 0.001 ? supportHeight : null;
          jumpStartY = supportHeight;
          jumpHeight = 0;
          verticalVelocity = 0;
          grounded = true;
          jumpCount = 0;
        }
      } else if (
        groundedSurfaceY !== null &&
        Math.abs(supportHeight - groundedSurfaceY) < 0.05
      ) {
        character.position.y = groundedSurfaceY;
      } else {
        groundedSurfaceY = null;
        character.position.y = groundHeight;
      }

      const displacement = character.position.clone().sub(previousPosition);
      const movedHorizontally =
        character.position.x !== previousPosition.x ||
        character.position.z !== previousPosition.z;
      const moved = displacement.lengthSq() > 0;
      const running = enabled && travelDirection !== null && movementTier >= 1;
      const sprinting = enabled && travelDirection !== null && movementTier === 2;
      movementState = {
        moving: movedHorizontally,
        running: movedHorizontally && running,
        sprinting: movedHorizontally && sprinting,
        jumping: !grounded,
      };

      if (cameraFollow) {
        const isMoving = movedHorizontally || turned;
        if (isMoving && !wasMoving) {
          cameraManuallyPositioned = false;
          cameraTransitioning = true;
        }

        if (!cameraManuallyPositioned && (cameraTransitioning || isMoving)) {
          updateChaseCamera(delta);
        }
      }
      wasMoving = movedHorizontally || turned;
    },
    getMovementState() {
      return movementState;
    },
    isCameraFollowing() {
      return cameraFollow;
    },
    setCameraFollow,
    setEnabled(value) {
      enabled = value;
      if (!enabled) {
        clearPressedKeys();
        movementState = {
          moving: false,
          running: false,
          sprinting: false,
          jumping: !grounded,
        };
      }
    },
    dispose() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearPressedKeys);
      controls.removeEventListener?.("start", onCameraInteraction);
    },
  };
}
