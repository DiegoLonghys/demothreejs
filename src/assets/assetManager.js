import { LoadingManager } from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export class AssetManager {
  constructor({ onProgress } = {}) {
    const loadingManager = new LoadingManager();

    if (onProgress) {
      loadingManager.onProgress = (url, loaded, total) => {
        onProgress({ url, loaded, total });
      };
    }

    this.gltfLoader = new GLTFLoader(loadingManager);
    this.gltfLoader.setDRACOLoader(new DRACOLoader(loadingManager));
  }

  async loadManifest(manifest) {
    const entries = await Promise.all(
      Object.entries(manifest).map(async ([name, asset]) => {
        if (asset.type !== "gltf") {
          throw new Error(`Unsupported asset type "${asset.type}" for "${name}".`);
        }

        return [name, await this.gltfLoader.loadAsync(asset.url)];
      })
    );

    return Object.fromEntries(entries);
  }
}
