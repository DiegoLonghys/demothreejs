import { AnimationMixer } from "three";

function findClip(clips, pattern) {
  return clips.find((clip) => pattern.test(clip.name));
}

export function createCharacterAnimations(model, clips = []) {
  if (clips.length > 0) {
    const mixer = new AnimationMixer(model);
    const actions = {
      idle: mixer.clipAction(findClip(clips, /idle|stand/i) ?? clips[0]),
      walk: mixer.clipAction(findClip(clips, /walk|move/i) ?? clips[0]),
      run: mixer.clipAction(findClip(clips, /run|sprint/i) ?? clips[0]),
    };
    const jumpClip = findClip(clips, /jump/i);
    actions.jump = jumpClip ? mixer.clipAction(jumpClip) : actions.idle;
    let activeAction = null;

    function selectAction(state) {
      const nextAction = actions[state];
      if (nextAction === activeAction) return;

      nextAction.reset().play();
      if (activeAction) {
        activeAction.crossFadeTo(nextAction, 0.2, true);
      }
      activeAction = nextAction;
    }

    selectAction("idle");

    return {
      update(delta, _elapsed, state) {
        const actionState = state.jumping
          ? "jump"
          : state.moving
            ? state.running
              ? "run"
              : "walk"
            : "idle";
        selectAction(actionState);
        mixer.update(delta);
      },
    };
  }

  const baseY = model.position.y;

  return {
    update(_delta, elapsed, state) {
      const cadence = state.sprinting
        ? 19
        : state.running
          ? 14
          : state.moving
            ? 9
            : 2;
      const bounce = state.moving
        ? state.sprinting
          ? 0.12
          : state.running
            ? 0.08
            : 0.045
        : 0.018;
      const sway = state.jumping ? 0.08 : state.moving ? 0.06 : 0.025;

      model.position.y = baseY + Math.abs(Math.sin(elapsed * cadence)) * bounce;
      model.rotation.z = Math.sin(elapsed * cadence * 0.5) * sway;
    },
  };
}
