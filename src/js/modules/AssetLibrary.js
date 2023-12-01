import { assetType } from "../util";

import("../typedef");

class AssetLibrary extends EventTarget {
  /**
   * Contains all the loaded 3D assets
   * @extends EventTarget
   */
  constructor() {
    // construct parent class
    super();

    /**
     * Named library of loaded 3D models, indexed by config.asset[].name
     * @type {Object}
     */
    this.gltfs = {};

    /**
     * Named library of hdri maps, indexed by config.asset[].name
     * @type {Object}
     */
    this.hdris = {};

    /**
     * Named library of texture files, indexed by config.asset[].name
     * @type {Object}
     */
    this.textures = {};

    /**
     * Named library of materials, indexed by provided name
     * @type {Object}
     */
    this.materials = {};

    this.remaining = 0;
    this.assetAddedEvt = new Event("assetAdded");
    this.assetLoadedEvt = new Event("assetLoaded");
    this.readyEvt = new Event("ready");
  }

  /**
   * Load all assets from config.
   * @todo Implement a loading screen.
   * @param {Array<assetConfig>} config config.assets
   */
  load(config) {
    this.remaining = config.length;
    this.addEventListener("assetAdded", () => {});

    this.addEventListener("assetLoaded", () => {
      this.remaining--;
      if (this.remaining == 0) {
        this.dispatchEvent(this.readyEvt);
      }
    });

    config.forEach((asset) => {
      if (asset.type === assetType.GLTF) {
        this.dispatchEvent(this.assetAddedEvt);
        this.loadGLTF(asset);
      } else if (asset.type === assetType.HDRI) {
        this.dispatchEvent(this.assetAddedEvt);
        this.loadHDRI(asset);
      } else if (asset.type === assetType.TEXTURE) {
        this.dispatchEvent(this.assetAddedEvt);
        this.loadTexture(asset);
      } else {
        throw new Error(
          `Unknown asset type. There is no loader associated with the type: ${asset.type}.`
        );
      }
    });
  }

  loadGLTF(asset) {
    this.dispatchEvent(this.assetLoadedEvt);
  }

  loadHDRI(asset) {
    this.dispatchEvent(this.assetLoadedEvt);
  }

  loadTexture(asset) {
    this.dispatchEvent(this.assetLoadedEvt);
  }

  /**
   * Permanently store a material for reuse. The material in the library
   * should never be applied directly but only copied.
   * @param {THREE.Material} material Object that inherits the `THREE.Material` class.
   * @param {String} name
   */
  storeMaterial(material, name) {
    if (this.materials[name]) {
      // library items should not mutate or be replaceable, this is a permanent storage
      throw new Error(`Cannot add material to library, the name "${name}" is already taken`);
    } else {
      this.materials[name] = material;
    }
  }
}

export default AssetLibrary;
