import("../typedef");
import {assetType, color} from "../enum.js";
import * as THREE from "three";
import {RGBELoader} from "three/addons/loaders/RGBELoader.js";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {DRACOLoader} from "three/addons/loaders/DRACOLoader.js";
import {shopifyAssetsUrl} from "../config.js";

class AssetLibrary extends EventTarget {
  /**
   * Contains all the loaded 3D assets
   *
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

    this.events = [];

    this.remaining = 0;
    this.size = 0;

    // initiate draco decoder for compressed gltf files
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath(shopifyAssetsUrl || "draco/");
  }

  addEventListener(ev, fn) {
    this.events.push([ev, fn]);
    super.addEventListener(ev, fn);
  }

  freeze() {
    for (let i in this.events) {
      const [ev, fn] = this.events[i];
      this.removeEventListener(ev, fn);
      delete this.events[i];
    }
    Object.freeze(this);
  }

  /**
   * Load all assets from config.
   * @fires AssetLibrary#loadingStarted
   * @fires AssetLibrary#assetAdded
   * @fires AssetLibrary#ready
   * @param {assetConfig[]} config config.assets
   */
  load(config) {
    this.remaining = config.length;
    this.size = config.length;

    /**
     * Fired when the library starts loading assets.
     *
     * @event AssetLibrary#loadingStarted
     * @type {CustomEvent}
     * @property {Number} detail.remaining - `Number` of items being loaded.
     * @property {Number} detail.size - `Number` of all items in the library.
     */
    const loadingStarted = new CustomEvent("loadingStarted", {
      detail: {
        remaining: this.remaining,
        size: this.size,
      },
    });
    this.dispatchEvent(loadingStarted);

    this.addEventListener("assetAdded", (e) => {});

    /**
     * Fired when the library is done loading assets.
     *
     * @event AssetLibrary#ready
     * @type {Event}
     */
    const ready = new Event("ready");

    this.addEventListener("assetLoaded", (e) => {
      if (this.remaining == 0) {
        this.dispatchEvent(ready);
      }
    });

    config.forEach((asset) => {
      /**
       * Fired when an asset is added to the loading queue.
       *
       * @event AssetLibrary#assetAdded
       * @type {CustomEvent}
       * @property {Number} detail.name - asset name.
       * @property {assetType} detail.type - value from the `assetType` enum.
       */
      const assetAdded = new CustomEvent("assetAdded", {
        detail: {
          name: asset.name,
          type: asset.type,
        },
      });

      if (asset.type === assetType.GLTF || asset.type === assetType.DRACO) {
        this.dispatchEvent(assetAdded);
        this.loadGLTF(asset);
      } else if (asset.type === assetType.HDRI) {
        this.dispatchEvent(assetAdded);
        this.loadHDRI(asset);
      } else if (asset.type === assetType.TEXTURE) {
        this.dispatchEvent(assetAdded);
        this.loadTexture(asset);
      } else {
        throw new Error(
          `Unknown asset type. There is no loader associated with the type: ${asset.type}.`,
        );
      }
    });
  }

  /**
   * Load a GLTF file and store it in the library.
   *
   * @fires AssetLibrary#assetLoaded
   * @param {assetConfig} asset `assetConfig` entry.
   */
  async loadGLTF(asset) {
    try {
      const loader = new GLTFLoader();

      if (asset.type === assetType.DRACO) {
        loader.setDRACOLoader(this.dracoLoader);
      }

      this.gltfs[asset.name] = await new Promise((resolve, reject) => {
        loader.load(asset.url, resolve, undefined, () => {
          throw `Failed to load GLTF file "${asset.url}" to the library.`;
        });
      });
      this.remaining--;

      // generate drawing lines
      this.gltfs[asset.name].scene.traverse((object3D) => {
        if (object3D.isMesh) {
          const edgesGeometry = new THREE.EdgesGeometry(object3D.geometry, 27);
          const technicalMaterial = new THREE.LineBasicMaterial({
            color: 0x666666,
          });
          const technicalMesh = new THREE.LineSegments(
            edgesGeometry,
            technicalMaterial,
          );
          technicalMesh.name = "technicalDrawing";
          // technicalMesh.scale.set(1.001, 1.001, 1.001); // Reset scale to avoid scaling issues
          technicalMesh.visible = false; // Hide by default
          object3D.add(technicalMesh);
        }
      });

      /**
       * Fired when an asset is loaded.
       *
       * @event AssetLibrary#assetLoaded
       * @type {CustomEvent}
       * @property {String} detail.name - asset name.
       * @property {Number} detail.type - asset type.
       * @property {Number} detail.remaining - `Number` of items left to be loaded.
       * @property {Number} detail.size - `Number` of all items in the library.
       */
      const assetLoaded = new CustomEvent("assetLoaded", {
        detail: {
          name: asset.name,
          type: asset.type,
          remaining: this.remaining,
          size: this.size,
        },
      });

      this.dispatchEvent(assetLoaded);
    } catch (error) {
      console.error(`Failed to load GLTF file to the library - ${error}`);
    }
  }

  /**
   * Retrieves a copy of the GLTF asset from the library.
   * - WARNING: THIS DOES NOT RETURN A CLONE OF THE OBJECT, CLONE THE PARTS YOU NEED WHEN YOU RETREIVE THIS!
   * Since the parsed gltf is a collection of various assets,
   * it would be wrong to clone everything whenever retrieved from the library.
   *
   * @param {String} name `String` name of the GLTF asset in the library.
   * @returns {GLTFParserObject} the loaded GLTF.
   */
  getGLTF(name) {
    if (this.remaining > 0) {
      throw new Error(
        "Could not retreive GLTF. - Assets are still loading. Library should not be invoked before it's ready.",
      );
    } else if (!this.gltfs.hasOwnProperty(name)) {
      throw new Error(
        `Could not retreive GLTF. - No entry with the name "${name}" in the GLTF library.`,
      );
    }

    return this.gltfs[name];
  }

  /**
   * Load an HDRI map and store it in the library.
   *
   * @fires AssetLibrary#assetLoaded
   * @param {assetConfig} asset `assetConfig` entry.
   */
  async loadHDRI(asset) {
    try {
      const loader = new RGBELoader();
      this.hdris[asset.name] = await new Promise((resolve, reject) => {
        loader.load(asset.url, resolve, undefined, () => {
          throw `Failed to load HDRI file "${asset.url}" to the library.`;
        });
      });
      this.remaining--;

      const assetLoaded = new CustomEvent("assetLoaded", {
        detail: {
          name: asset.name,
          type: asset.type,
          remaining: this.remaining,
          size: this.size,
        },
      });

      this.dispatchEvent(assetLoaded);
    } catch (error) {
      console.error(`Failed to load HDRI map to the library - ${error}`);
    }
  }

  /**
   * Retrieves a copy of the HDRI asset from the library.
   * @param {String} name `String` name of the HDRI asset in the library.
   * @returns {THREE.DataTexture} the loaded HDRI.
   */
  getHDRI(name) {
    if (this.remaining > 0) {
      throw new Error(
        "Could not retreive HDRI. - Assets are still loading. Library should not be invoked before it's ready.",
      );
    } else if (!this.hdris.hasOwnProperty(name)) {
      throw new Error(
        `Could not retreive HDRI. - No entry with the name "${name}" in the HDRI library.`,
      );
    }

    return this.hdris[name].clone();
  }

  /**
   * Runs the texture loader and fires `assetLoaded` when the texture is added to the library.
   *
   * @fires AssetLibrary#assetLoaded
   * @param {assetConfig} asset `assetConfig` with type `assetType.TEXTURE`
   */
  async loadTexture(asset) {
    try {
      const loader = new THREE.TextureLoader();
      this.textures[asset.name] = await new Promise((resolve, reject) => {
        loader.load(asset.url, resolve, undefined, () => {
          throw `Failed to load Texture file "${asset.url}" to the library.`;
        });
      });
      this.remaining--;

      const assetLoaded = new CustomEvent("assetLoaded", {
        detail: {
          name: asset.name,
          type: asset.type,
          remaining: this.remaining,
          size: this.size,
        },
      });
      this.dispatchEvent(assetLoaded);
    } catch (error) {
      console.error(`Failed to load Texture to the library - ${error}`);
    }
  }

  /**
   * Retrieves a copy of the Texture asset from the library.
   * @param {String} name `String` name of the Texture asset in the library.
   * @returns {THREE.DataTexture} the loaded Texture.
   */
  getTexture(name, wrapT = 1, wrapS = 1) {
    if (this.remaining > 0) {
      throw new Error(
        "Could not retreive texture. - Assets are still loading. Library should not be invoked before it's ready.",
      );
    } else if (!this.textures.hasOwnProperty(name)) {
      throw new Error(
        `Could not retreive texture. - No entry with the name "${name}" in the texture library.`,
      );
    }

    const texture = this.textures[name].clone();

    texture.wrapT = THREE.RepeatWrapping;
    texture.wrapS = THREE.RepeatWrapping;
    texture.repeat.set(wrapT, wrapS);

    return texture;
  }

  /**
   * Permanently store a material for reuse.
   * @param {String} name
   * @param {THREE.Material} material Object that inherits the `THREE.Material` class.
   */
  storeMaterial(name, material) {
    // material.wireframe = true;
    // material.transparent = true;
    // material.opacity = 0.6;
    if (this.materials[name]) {
      // library items should not mutate or be replaceable, this is a permanent storage
      throw new Error(
        `Cannot add material to library, the name "${name}" is already taken`,
      );
    } else {
      this.materials[name] = material;
      this.size++;
    }
  }

  /**
   * Retrieves a copy of the Material asset from the library.
   * @param {String} name `String` name of the Material asset in the library.
   * @param {*} color if you don't want the default color.
   * @returns {THREE.Material} a clone of the stored Material.
   */
  getMaterial(name, color = false) {
    if (!this.materials.hasOwnProperty(name)) {
      throw new Error(
        `Could not retreive material. - No entry with the name "${name}" in the material library.`,
      );
    }

    const material = this.materials[name].clone();
    if (color !== false) {
      material.color.set(color);
    }

    return material;
  }

  /**
   * Once all the textures have been loaded, call this to generate material presets
   */
  generatePresetMaterials() {
    const surfaceImperfectionsRoughness = this.getTexture(
      "surface_imperfections_roughness",
      13,
      13,
    );
    const surfaceImperfectionsNormals = this.getTexture(
      "surface_imperfections_normals",
      10,
      10,
    );

    // powderCoat
    const glass = new THREE.MeshPhysicalMaterial({
      color: color.POWDER_BLACK,
      side: THREE.FrontSide,
      metalness: 1,
      roughness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0,
    });
    glass.envMapIntensity = 1;
    glass.needsUpdate = true;
    this.storeMaterial("glass", glass);

    // powderCoat
    const powderCoat = new THREE.MeshPhysicalMaterial({
      color: color.POWDER_BLUE,
      side: THREE.FrontSide,
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    powderCoat.envMapIntensity = 1;
    powderCoat.needsUpdate = true;
    this.storeMaterial("powderCoat", powderCoat);

    // powderCoatClear
    const powderCoatClear = new THREE.MeshPhysicalMaterial({
      color: color.ALUMINUM,
      side: THREE.FrontSide,
      metalness: 0.85,
      roughness: 0.65,
      clearcoat: 1.5,
      clearcoatRoughness: 0,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    powderCoatClear.envMapIntensity = 1;
    powderCoatClear.needsUpdate = true;
    this.storeMaterial("powderCoatClear", powderCoatClear);

    // powderCoatPearl
    const powderCoatPearl = new THREE.MeshPhysicalMaterial({
      color: color.POWDER_PEARL,
      side: THREE.FrontSide,
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0,
      emissive: color.POWDER_PEARL,
      emissiveIntensity: 0.6,
      sheenColor: color.POWDER_PEARL,
      sheen: 1,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    powderCoatPearl.envMapIntensity = 1;
    powderCoatPearl.needsUpdate = true;
    this.storeMaterial("powderCoatPearl", powderCoatPearl);

    // powderCoatOrange
    const powderCoatOrange = new THREE.MeshPhysicalMaterial({
      color: color.POWDER_ORANGE,
      side: THREE.FrontSide,
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0,
      emissive: color.POWDER_ORANGE,
      emissiveIntensity: 0.2,
      sheenColor: color.POWDER_ORANGE,
      sheen: 1,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    powderCoatOrange.envMapIntensity = 1;
    powderCoatOrange.needsUpdate = true;
    this.storeMaterial("powderCoatOrange", powderCoatOrange);

    // powderCoatPink
    const powderCoatPink = new THREE.MeshPhysicalMaterial({
      color: color.POWDER_PINK,
      side: THREE.FrontSide,
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0,
      emissive: color.POWDER_PINK,
      emissiveIntensity: 0.2,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    powderCoatPink.envMapIntensity = 1;
    powderCoatPink.needsUpdate = true;
    this.storeMaterial("powderCoatPink", powderCoatPink);

    // powderCoatMatte
    const powderCoatMatte = new THREE.MeshPhysicalMaterial({
      color: color.POWDER_BLUE,
      side: THREE.FrontSide,
      metalness: 0.3,
      roughness: 0.5,
      clearcoat: 0.1,
      // clearcoatRoughness: 0.2,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    powderCoatMatte.envMapIntensity = 1;
    powderCoatMatte.needsUpdate = true;
    this.storeMaterial("powderCoatMatte", powderCoatMatte);

    // aluRough
    const aluRough = new THREE.MeshPhysicalMaterial({
      color: color.ANODIZED_BLACK,
      side: THREE.FrontSide,
      metalness: 0.85,
      roughness: 0.7,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: this.getTexture("rough_normals", 10, 10),
    });
    aluRough.envMapIntensity = 1;
    aluRough.needsUpdate = true;
    this.storeMaterial("aluRough", aluRough);

    // aluSatin
    const aluSatin = new THREE.MeshPhysicalMaterial({
      color: color.ALUMINUM,
      side: THREE.FrontSide,
      metalness: 0.9,
      roughness: 0.6,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      iridescence: 0.25,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    aluSatin.envMapIntensity = 1;
    aluSatin.needsUpdate = true;
    this.storeMaterial("aluSatin", aluSatin);

    // aluSatinClear
    const aluSatinClear = new THREE.MeshPhysicalMaterial({
      color: color.ALUMINUM,
      side: THREE.FrontSide,
      metalness: 0.9,
      roughness: 0.55,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      iridescence: 0.33,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    aluSatinClear.envMapIntensity = 1;
    aluSatinClear.needsUpdate = true;
    this.storeMaterial("aluSatinClear", aluSatinClear);

    // aluGlitter
    const s = 10;
    const aluGlitter = new THREE.MeshPhysicalMaterial({
      color: color.ANODIZED_PURPLE,
      side: THREE.FrontSide,
      metalness: 0.9,
      roughness: 0.2,
      normalMap: this.getTexture("glitternormal", 1 * s, 1 * s),
      clearcoat: 1,
      clearcoatRoughness: 0,
      iridescence: 0.8,
    });
    aluGlitter.customScale = 0.1;
    aluGlitter.envMapIntensity = 1;
    aluGlitter.needsUpdate = true;
    this.storeMaterial("aluGlitter", aluGlitter);

    // tomicBlack
    const tomicBlack = new THREE.MeshPhysicalMaterial({
      color: color.TOMIC_BLACK,
      side: THREE.FrontSide,
      metalness: 1,
      roughness: 0.3,
      normalMap: this.getTexture("rough_normals", 1 * s, 1 * s),
      clearcoat: 0.5,
      clearcoatRoughness: 0,
    });
    tomicBlack.customScale = 0.1;
    tomicBlack.envMapIntensity = 1;
    tomicBlack.needsUpdate = true;
    this.storeMaterial("tomicBlack", tomicBlack);

    // aluGloss
    const aluGloss = new THREE.MeshPhysicalMaterial({
      color: color.ANODIZED_BLACK,
      side: THREE.FrontSide,
      metalness: 0.85,
      roughness: 0.7,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    aluGloss.envMapIntensity = 1;
    aluGloss.needsUpdate = true;
    this.storeMaterial("aluGloss", aluGloss);

    // aluEtched
    const aluEtched = new THREE.MeshPhysicalMaterial({
      color: color.ALUMINUM,
      side: THREE.FrontSide,
      metalness: 0.8,
      roughness: 0.7,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    aluEtched.envMapIntensity = 1;
    aluEtched.needsUpdate = true;
    this.storeMaterial("aluEtched", aluEtched);

    // rubberMatte
    const rubberMatte = new THREE.MeshPhysicalMaterial({
      color: color.RUBBER,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 1,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    rubberMatte.envMapIntensity = 1;
    rubberMatte.needsUpdate = true;
    this.storeMaterial("rubberMatte", rubberMatte);

    // rubberGloss
    const rubberGloss = new THREE.MeshPhysicalMaterial({
      color: color.RUBBER,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 0.8,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: surfaceImperfectionsNormals,
    });
    rubberGloss.envMapIntensity = 1;
    rubberGloss.needsUpdate = true;
    this.storeMaterial("rubberGloss", rubberGloss);

    // rubberLining
    const liningNormal = this.getTexture("lining_normals", 0.1, 0.1);
    liningNormal.rotation = Math.PI / 3; // Rotate the normal map to align with the lining texture
    const rubberLining = new THREE.MeshPhysicalMaterial({
      color: color.RUBBER,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 0.8,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: liningNormal,
    });
    rubberLining.envMapIntensity = 1;
    rubberLining.needsUpdate = true;
    this.storeMaterial("rubberLining", rubberLining);

    // zincSteel
    const zincSteel = new THREE.MeshPhysicalMaterial({
      color: 0x99a4a6,
      side: THREE.FrontSide,
      metalness: 1,
      roughness: 0.15,
    });
    zincSteel.envMapIntensity = 1;
    zincSteel.needsUpdate = true;
    this.storeMaterial("zincSteel", zincSteel);

    // fabricPerforated
    const fabricPerforated = new THREE.MeshPhysicalMaterial({
      color: 0x333333,
      map: this.getTexture("fabric_color", 5.4, 5.4),
      side: THREE.FrontSide,
      metalness: 1,
      roughness: 1,
      normalMap: this.getTexture("fabric_normals", 5.4, 5.4),
    });
    fabricPerforated.envMapIntensity = 1;
    fabricPerforated.needsUpdate = true;
    this.storeMaterial("fabricPerforated", fabricPerforated);

    // forgedCF
    const forgedCF = new THREE.MeshPhysicalMaterial({
      color: 0x333333,
      map: this.getTexture("forgedCF", 5.4, 5.4),
      side: THREE.FrontSide,
      metalness: 1,
      roughness: 0.4,
      normalMap: this.getTexture("forgedCF_normals", 5.4, 5.4),
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
    });
    forgedCF.envMapIntensity = 1;
    forgedCF.needsUpdate = true;
    this.storeMaterial("forgedCF", forgedCF);

    // fabricCloth
    const fabricCloth = new THREE.MeshPhysicalMaterial({
      color: 0x111111,
      side: THREE.FrontSide,
      metalness: 0.2,
      roughness: 1,
      normalMap: this.getTexture("cloth_normals", 4, 4),
    });
    fabricCloth.envMapIntensity = 1;
    fabricCloth.needsUpdate = true;
    this.storeMaterial("fabricCloth", fabricCloth);

    // fabricBumps
    const fabricBumps = new THREE.MeshPhysicalMaterial({
      color: 0x111111,
      side: THREE.FrontSide,
      metalness: 0.2,
      roughness: 1,
      roughnessMap: surfaceImperfectionsRoughness,
      normalMap: this.getTexture("bump_normals", 25, 25),
    });
    fabricBumps.envMapIntensity = 1;
    fabricBumps.needsUpdate = true;
    this.storeMaterial("fabricBumps", fabricBumps);

    // plasticSatin
    const plasticSatin = new THREE.MeshPhysicalMaterial({
      color: 0x111111,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 0.3,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    plasticSatin.envMapIntensity = 1;
    plasticSatin.needsUpdate = true;
    this.storeMaterial("plasticSatin", plasticSatin);

    // plasticMatte
    const plasticMatte = new THREE.MeshPhysicalMaterial({
      color: 0x111111,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 0.5,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    plasticMatte.envMapIntensity = 1;
    plasticMatte.needsUpdate = true;
    this.storeMaterial("plasticMatte", plasticMatte);

    // plasticRough
    const plasticRough = new THREE.MeshPhysicalMaterial({
      color: 0x111111,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 0.3,
      normalMap: this.getTexture("rough_normals", 6, 6),
      roughnessMap: surfaceImperfectionsRoughness,
    });
    plasticRough.envMapIntensity = 1;
    plasticRough.needsUpdate = true;
    this.storeMaterial("plasticRough", plasticRough);

    // nylon
    const nylon = new THREE.MeshPhysicalMaterial({
      color: color.NYLON,
      side: THREE.FrontSide,
      metalness: 0,
      roughness: 0.3,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    nylon.envMapIntensity = 1;
    nylon.needsUpdate = true;
    this.storeMaterial("nylon", nylon);

    // wood
    const wood = new THREE.MeshPhysicalMaterial({
      color: color.WOOD_NATURAL,
      side: THREE.FrontSide,
      metalness: 0.1,
      roughness: 0.8,
      normalMap: this.getTexture("wood_normals", 16, 16),
    });
    wood.envMapIntensity = 1;
    wood.needsUpdate = true;
    this.storeMaterial("wood", wood);

    // shinyABS
    const shinyABS = new THREE.MeshPhysicalMaterial({
      color: color.PLASTIC_BLACK,
      side: THREE.FrontSide,
      metalness: 0.5,
      roughness: 0.3,
      roughnessMap: surfaceImperfectionsRoughness,
    });
    shinyABS.envMapIntensity = 1;
    shinyABS.needsUpdate = true;
    this.storeMaterial("shinyABS", shinyABS);

    // roughABS
    const roughABS = new THREE.MeshPhysicalMaterial({
      color: color.PLASTIC_BLACK,
      side: THREE.FrontSide,
      metalness: 0.5,
      roughness: 0,
      normalMap: this.getTexture("rough_normals", 0.003, 0.006),
      roughnessMap: surfaceImperfectionsRoughness,
    });
    roughABS.envMapIntensity = 1;
    roughABS.needsUpdate = true;
    this.storeMaterial("roughABS", roughABS);

    this.generateHelperMaterials();
  }

  generateHelperMaterials() {
    const planeShadow = new THREE.ShadowMaterial({
      side: 1,
      color: color.PLANE_SHADOW,
      opacity: 1,
    });
    planeShadow.toneMapped = false;
    this.storeMaterial("planeShadow", planeShadow);

    const silouette = new THREE.MeshBasicMaterial({
      color: color.SILLOUETTE,
    });
    silouette.toneMapped = false;
    this.storeMaterial("silouette", silouette);

    const silouette2 = new THREE.MeshBasicMaterial({
      color: 0xcccccc,
    });
    silouette2.toneMapped = false;
    this.storeMaterial("silouette2", silouette2);

    const technical = new THREE.LineBasicMaterial({
      color: 0x666666,
    });
    this.storeMaterial("technical", technical);

    const input = new THREE.MeshBasicMaterial({
      color: color.HELPER_INACTIVE,
      side: THREE.DoubleSide,
    });
    input.toneMapped = false;
    this.storeMaterial("input", input);

    const splineLine = new THREE.LineBasicMaterial({
      color: 0xff6600,
      linewidth: 1,
      depthTest: false,
      transparent: true,
      opacity: 0.3,
    });
    this.storeMaterial("splineLine", splineLine);

    const splineNode = new THREE.LineBasicMaterial({
      color: 0xff00ff,
      side: THREE.FrontSide,
      depthTest: false,
      transparent: false,
      opacity: 0.5,
    });
    this.storeMaterial("splineNode", splineNode);

    const splineNodeLine = new THREE.LineDashedMaterial({
      color: 0x66ff00,
      linewidth: 1,
      dashSize: 2,
      gapSize: 2,
      depthTest: false,
      transparent: true,
      opacity: 0.3,
    });
    this.storeMaterial("splineNodeLine", splineNodeLine);
  }
}

export default AssetLibrary;
