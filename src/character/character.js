import { Group, Vector3 } from "three";
import { CONFIG } from "../config.js";
import {
  enableObjectShadows,
  fitObjectToHeight,
} from "../utils/modelPlacement.js";
import { getTerrainHeight } from "../world/terrain.js";
import { createCharacterAnimations } from "./animations.js";

const CHARACTER_HEIGHT = 2.2;
const SPAWN_POSITION = { x: 2.7, z: 0 };

export function createCharacter(gltf) {
  if (!gltf?.scene) {
    throw new Error("The character GLTF asset does not contain a scene.");
  }

  const model = gltf.scene;
  fitObjectToHeight(model, CHARACTER_HEIGHT);
  enableObjectShadows(model);

  const root = new Group();
  root.add(model);
  root.rotation.y = Math.PI;
  root.position.set(
    SPAWN_POSITION.x,
    CONFIG.terrain.baseHeight +
      getTerrainHeight(SPAWN_POSITION.x, SPAWN_POSITION.z),
    SPAWN_POSITION.z
  );

  const animations = createCharacterAnimations(model, gltf.animations);
  const movementState = { moving: false, running: false, sprinting: false };

  return {
    root,
    getFocusPoint(target = new Vector3()) {
      return target.set(
        root.position.x,
        root.position.y + CHARACTER_HEIGHT * 0.55,
        root.position.z
      );
    },
    setMovementState(state) {
      movementState.moving = state.moving;
      movementState.running = state.running;
      movementState.sprinting = state.sprinting;
    },
    update(delta, elapsed) {
      animations.update(delta, elapsed, movementState);
    },
  };
}
