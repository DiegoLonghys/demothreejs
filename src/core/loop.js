import { Timer } from "three";

export function createLoop({ renderer, scene, camera, systems, stats }) {
  const timer = new Timer();
  timer.connect(document);
  let elapsed = 0;

  function tick(timestamp) {
    timer.update(timestamp);

    const delta = timer.getDelta();
    elapsed += delta;

    for (const system of systems) {
      system.update(delta, elapsed);
    }

    stats.begin();
    renderer.render(scene, camera);
    stats.end();
  }

  return {
    start() {
      renderer.setAnimationLoop(tick);
    },
    stop() {
      renderer.setAnimationLoop(null);
      timer.disconnect();
    },
  };
}
