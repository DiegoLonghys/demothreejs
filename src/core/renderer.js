import { PCFShadowMap, WebGLRenderer } from "three";
import { CONFIG } from "../config.js";

export function createRenderer(canvas) {
  const { antialias, maxPixelRatio, shadows } = CONFIG.renderer;
  const renderer = new WebGLRenderer({ canvas, antialias });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFShadowMap;

  return renderer;
}
