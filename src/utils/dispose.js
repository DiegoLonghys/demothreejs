export function disposeMaterial(material) {
  for (const value of Object.values(material)) {
    if (value?.isTexture) value.dispose();
  }

  material.dispose();
}

export function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();

    if (child.material) {
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      materials.forEach(disposeMaterial);
    }
  });
}

export function disposeRenderer(renderer) {
  renderer.dispose();
  renderer.forceContextLoss();
}
