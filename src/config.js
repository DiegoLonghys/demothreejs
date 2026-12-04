export const CONFIG = {
  scene: {
    background: "#0b0b0f",
  },
  camera: {
    fov: 100,
    near: 0.1,
    far: 100,
    position: [3, 2, 3],
    target: [0, 0, 0],
  },
  renderer: {
    antialias: true,
    maxPixelRatio: 2,
    shadows: true,
  },
  lights: {
    ambient: {
      color: "#ffffff",
      intensity: 0.6,
    },
    directional: {
      color: "#ffffff",
      intensity: 2.5,
      position: [3, 5, 2],
      shadowMapSize: 1024,
    },
  },
  materials: {
    demoMesh: {
      color: "#ffffff",
      roughness: 0.1,
      metalness: 0.1,
    },
    ground: {
      color: "#34347d",
      roughness: 1,
    },
  },
  assets: {
    basePath: "/models/",
  },
};
