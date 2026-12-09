import { Vector2, Vector3 } from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { VignetteShader } from "three/addons/shaders/VignetteShader.js";
import { CONFIG } from "../config.js";

const ColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    contrast: { value: CONFIG.postprocessing.contrast },
    saturation: { value: CONFIG.postprocessing.saturation },
    tint: { value: new Vector3(...CONFIG.postprocessing.tint) },
  },
  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float contrast;
    uniform float saturation;
    uniform vec3 tint;
    varying vec2 vUv;

    void main() {
      vec3 color = texture2D(tDiffuse, vUv).rgb;
      float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(luminance), color, saturation);
      color = (color - 0.5) * contrast + 0.5;
      gl_FragColor = vec4(color * tint, 1.0);
    }
  `,
};

export function createPostProcessing(renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const colorGradePass = new ShaderPass(ColorGradeShader);
  composer.addPass(colorGradePass);

  const bloomPass = new UnrealBloomPass(
    new Vector2(window.innerWidth, window.innerHeight),
    CONFIG.postprocessing.bloomStrength,
    CONFIG.postprocessing.bloomRadius,
    CONFIG.postprocessing.bloomThreshold
  );
  composer.addPass(bloomPass);

  const vignettePass = new ShaderPass(VignetteShader);
  vignettePass.uniforms.offset.value = CONFIG.postprocessing.vignetteOffset;
  vignettePass.uniforms.darkness.value = CONFIG.postprocessing.vignetteDarkness;
  composer.addPass(vignettePass);
  composer.addPass(new SMAAPass());
  composer.addPass(new OutputPass());

  return composer;
}
