import { APP_DEFAULTS } from "./appDefaults.js";

export const CONFIG = {
  scene: {
    background: "#08192b",
  },
  camera: {
    fov: 100,
    near: 0.1,
    far: 2000,
    position: [3, 2, 3],
    target: [0, 0, 0],
  },
  renderer: {
    antialias: true,
    maxPixelRatio: 2,
    shadows: true,
    toneMappingExposure: 1.1,
  },
  environment: {
    fogColor: APP_DEFAULTS.fog.color,
    fogDensity: APP_DEFAULTS.fog.density,
    skyScale: 100000,
    sunElevation: 6,
    sunAzimuth: 205,
    turbidity: 6,
    rayleigh: 1.8,
    mieCoefficient: 0.008,
    mieDirectionalG: 0.82,
  },
  lights: {
    hemisphere: {
      skyColor: "#b9d8f2",
      groundColor: "#364253",
      intensity: 1.25,
    },
    ambient: {
      color: "#ffffff",
      intensity: 0.25,
    },
    directional: {
      color: "#ffe9ca",
      intensity: APP_DEFAULTS.sunIntensity,
      position: [-14, 8, 5],
      shadowMapSize: 2048,
    },
  },
  materials: {
    demoMesh: {
      color: "#eaf7ff",
      roughness: 0.22,
      metalness: 0.04,
    },
    snow: {
      color: "#e3f2ff",
      shadowColor: "#a9c8e3",
      roughness: 0.86,
      clearcoat: 0.12,
    },
    ice: {
      color: "#a6e4f4",
      roughness: 0.12,
      transmission: 0.78,
      thickness: 0.7,
      ior: 1.31,
    },
  },
  terrain: {
    size: 120,
    segments: 128,
    baseHeight: -0.25,
  },
  snow: {
    count: 900,
    range: 48,
    height: 20,
    fallSpeed: 1.2,
    windSpeed: 0.32,
  },
  postprocessing: {
    bloomStrength: 0.28,
    bloomRadius: 0.35,
    bloomThreshold: 0.82,
    vignetteOffset: 1,
    vignetteDarkness: 0.48,
    contrast: 1.04,
    saturation: 0.92,
    tint: [0.96, 1, 1.04],
  },
  assets: {
    basePath: "/models/",
  },
};
