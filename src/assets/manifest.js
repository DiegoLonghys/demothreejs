import { CONFIG } from "../config.js";

const environmentPath = `${CONFIG.assets.basePath}/environment`;

export const ASSET_MANIFEST = Object.freeze({
  snowman: {
    type: "gltf",
    url: `${environmentPath}/apres-snowman.glb`,
  },
  snowpine: {
    type: "gltf",
    url: `${environmentPath}/snow-pine.glb`,
  },
  house: {
    type: "gltf",
    url: `${environmentPath}/a-frame-chalet.glb`,
  },
});
