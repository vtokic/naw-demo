import("../typedef");
import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

class HDRMap {
  /**
   * Create a loader for an HDRI environment.
   *
   * @todo This needs to handle just loading the asset,
   * creating the envMap and connecing to the renderer should
   * be handled by the `SceneController`.
   *
   * @param {String} path `String` URL of the HDRI file.
   * @param {THREE.WebGLRenderer} renderer `THREE.WebGLRenderer` that needs to use the HDRI map.
   */
  constructor(path, renderer) {
    this.path = path;
    this.envMapLoader = new RGBELoader();
    this.texture;
    this.pmremGenerator;
    this.envMap;
    this.renderer = renderer;
  }

  /**
   * Loads the HDRI file and generates an environment map.
   *
   * @returns {Promise} `Promise` with the new environment map.
   */
  async load() {
    try {
      this.texture = await new Promise((resolve, reject) => {
        this.envMapLoader.load(this.path, resolve, undefined, reject);
      });

      this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.envMap = this.pmremGenerator.fromEquirectangular(this.texture).texture;

      this.texture.dispose();
      this.pmremGenerator.dispose();

      return this.envMap;
    } catch (error) {
      console.error("Error loading HDR environment map:", error);
    }
  }
}

export default HDRMap;
