import { CONFIG } from "../config.js";

const environmentPath = `${CONFIG.assets.basePath}environment/`;

export const ASSET_MANIFEST = Object.freeze({
  snowman: {
    type: "gltf",
    url: `${environmentPath}apres-snowman.glb`,
  },
  snowPine: {
    type: "gltf",
    url: `${environmentPath}snow-pine.glb`,
  },
  chalet: {
    type: "gltf",
    url: `${environmentPath}a-frame-chalet.glb`,
  },
  snowTile: {
    type: "gltf",
    url: `${environmentPath}ground-powder-snow-tile.glb`,
  },
  snowFir: {
    type: "gltf",
    url: `${environmentPath}snow-fir.glb`,
  },
  dwarfPineShrub: {
    type: "gltf",
    url: `${environmentPath}dwarf-pine-shrub.glb`,
  },
  festoonLights: {
    type: "gltf",
    url: `${environmentPath}festoon-lights.glb`,
  },
  glacialBoulder: {
    type: "gltf",
    url: `${environmentPath}glacial-erratic-boulder.glb`,
  },
  pisteMapBoard: {
    type: "gltf",
    url: `${environmentPath}piste-map-board.glb`,
  },
  rockCrag: {
    type: "gltf",
    url: `${environmentPath}rock-crag.glb`,
  },
  screeScatter: {
    type: "gltf",
    url: `${environmentPath}scree-scatter.glb`,
  },
  slopeSignpost: {
    type: "gltf",
    url: `${environmentPath}slope-signpost.glb`,
  },
});
