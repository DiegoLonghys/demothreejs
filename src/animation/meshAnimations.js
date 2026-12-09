const baseTransforms = new WeakMap();

function getBaseTransform(mesh) {
  let baseTransform = baseTransforms.get(mesh);

  if (!baseTransform) {
    baseTransform = {
      positionY: mesh.position.y,
      rotationZ: mesh.rotation.z,
      scale: mesh.scale.clone(),
    };
    baseTransforms.set(mesh, baseTransform);
  }

  return baseTransform;
}

export function updateMeshAnimations(mesh, delta, elapsed, animations) {
  const baseTransform = getBaseTransform(mesh);

  if (animations.spin) {
    mesh.rotation.x += delta * 0.6;
    mesh.rotation.y += delta * 0.6;
  }

  if (animations.float) {
    mesh.position.y = baseTransform.positionY + Math.sin(elapsed * 2) * 0.25;
  } else {
    mesh.position.y = baseTransform.positionY;
  }

  if (animations.pulse) {
    const scale = 1 + Math.sin(elapsed * 3) * 0.12;
    mesh.scale.copy(baseTransform.scale).multiplyScalar(scale);
  } else {
    mesh.scale.copy(baseTransform.scale);
  }

  if (animations.sway) {
    mesh.rotation.z = baseTransform.rotationZ + Math.sin(elapsed * 1.5) * 0.25;
  } else {
    mesh.rotation.z = baseTransform.rotationZ;
  }
}
