import("../typedef.js");
import * as THREE from "three";
import GarbageCollector from "../modules/GarbageCollector.js";
import AssetLibrary from "../modules/AssetLibrary.js";
import SceneController from "../modules/SceneController.js";
import InputParameters from "../modules/InputParameters";
import {config} from "../config.js";
import WheelChair from "../modules/WheelChair.js";
import {handrimType, inputGroup, paintGroup} from "../enum.js";
import Marker from "../modules/Marker.js";
import CameraControls from "../modules/CameraControls.js";
import MaterialControls from "../modules/MaterialControls.js";
import Input from "./Input.js";
import {deepExtend} from "../util.js";

/**
 * This keeps track of top level garbage here in case we need a full reset without reloading the page.
 * @type {GarbageCollector}
 */
const garbageCollectorAll = new GarbageCollector();

/**
 * This keeps track of things related to a single model build,
 * so that we can dispose of them when rebuilding.
 * @type {GarbageCollector}
 */
const garbageCollectorBuild = new GarbageCollector();

/**
 * Asset library loads all the models and textures before the 3D stage is set up.
 * It's events control the loading screen.
 * @type {assetLibrary}
 */
const assetLibrary = new AssetLibrary();

class Configurator extends EventTarget {
  /**
   * Reference to the main app cofiguration
   * @type {configuration}
   */
  config;

  /**
   * Reference to the `assetLibrary` object
   * @type {AssetLibrary}
   */
  assetLibrary = assetLibrary;

  /**
   * Reference to the `garbageCollector` object used to destroy and reset the state between model builds.
   * i.e. - the `garbageCollectorBuild` variable
   * @type {GarbageCollector}
   */
  garbageCollector = garbageCollectorBuild;

  /**
   * State variable for processing and keeping track of input values
   * @type {InputParameters}
   */
  parameters;

  /**
   * Reference to the three.js stage (scene, camera, renderer...)
   * @type {SceneController}
   */
  stage;

  /**
   * Camera position controller
   * @type {CameraControls}
   */
  controls;

  /**
   * Material swapper
   * @type {MaterialControls}
   */
  materialControls;
  /**
   * Material state
   * @type {Object}
   */
  materialMemo = {};

  /**
   * collection of all input helpers (per input) indexed by `inputGroup`
   * @type {Object}
   */
  inputHelpers = {};

  /**
   * collection of all on-screen markers
   * @type {Array}
   */
  markers = [];

  /**
   * flag that will be set to true once everything is ready to start building and rendering
   * @type {Boolean}
   */
  ready = false;

  /**
   * flag that toggles pillow generation
   * @type {Boolean}
   */
  pillow = true;

  /**
   * Top level application controller and state reference.
   * Creates, generates and regenerates everything and is passed
   * as a reference (usually named 'app') to pretty much everything.
   *
   * @param {configuration} options "sparse" `configuration` object whose defined properties will be merged into the default config
   */
  constructor(options = {}) {
    super();

    /**
     * self reference to keep code consistency with the rest of the codbase which will be referencig this instance as `app`
     * @type {Configurator}
     */
    const app = this;

    // merge predefined config with the sparse config passed when instantiated
    // app.config = Object.assign(config, options);
    app.config = deepExtend(config, options);

    /**
     * Update the progress bar whenever something is loaded in the `assetLibrary`
     * @param {CustomEvent} e
     */
    const libraryProgress = (e) => {
      const n = Math.round(
        ((e.detail.size - e.detail.remaining) / e.detail.size) * 100
      );
      const progressbar = document.querySelector("[data-cfg-loading-progress]");
      if (progressbar) progressbar.style.width = `${n}%`;
    };
    assetLibrary.addEventListener("assetLoaded", libraryProgress);

    /**
     * once everything is loaded
     * - populate the material library
     * - make the assetLibrary immutable
     * - and finally run `init()`
     */
    const libraryReady = () => {
      assetLibrary.removeEventListener("ready", libraryReady);
      assetLibrary.generatePresetMaterials();

      // close the draco webworker
      assetLibrary.dracoLoader.dispose();

      // make the asset library immutable
      assetLibrary.freeze();

      // hide the loading screen
      const loading = document.querySelector("[data-cfg-loading]");
      if (loading) loading.style.display = "none";

      // fade in the page components
      const screen = document.querySelector("[data-cfg-screen]");
      if (screen) screen.style.opacity = "1";
      const sidebar = document.querySelector("[data-cfg-sidebar]");
      if (sidebar) sidebar.style.opacity = "1";
      const cameraSidebar = document.querySelector("[data-cfg-camera-sidebar]");
      if (cameraSidebar) cameraSidebar.style.opacity = "1";

      // set the application to ready state and initialize it
      app.ready = true;
      app.init();
    };
    assetLibrary.addEventListener("ready", libraryReady);

    // load all the assets defined in the config
    assetLibrary.load(app.config.assets);
  }

  /**
   * Build the stage and the wheelchair
   * @param {ImperialInputOptions} input default input values
   */
  init() {
    /**
     * self reference to keep code consistency with the rest of the codbase which will be referencig this instance as `app`
     * @type {Configurator}
     */
    const app = this;

    // apply initial parameters
    app.parameters = new InputParameters(app.config.defaultInput, app);
    garbageCollectorAll.rememberDisposable(app.parameters);

    // set up the 3D environment
    const canvasContainer = document.querySelector("[data-cfg-screen]");
    if (!canvasContainer) {
      throw new Error(
        "Could not initiate the configurator. No DOM element has attribute `data-cfg-screen`. There is nothing to output the render to."
      );
    }
    app.stage = new SceneController(canvasContainer, this, garbageCollectorAll);
    garbageCollectorAll.rememberDisposable(app.stage);

    // set up camera controls
    app.controls = new CameraControls(
      app.stage.camera,
      app.stage.controls,
      this
    );

    // add axes helper if we're in debug mode
    if (app.config.debug && app.config.axesHelper) {
      const axesHelper = new THREE.AxesHelper(100);
      app.stage.debug.add(axesHelper);
    }

    // build the chair
    this.build();

    // create and bind HTML inputs for the input properties and markers for input groups
    this.bind();

    const readyEvent = new CustomEvent("ready", {
      detail: {},
    });
    this.dispatchEvent(readyEvent);
  }

  /**
   * Clears out everything from the previous build and sets up a new one.
   *
   * @param {Boolean} uv the flag that will give each mesh a random color
   */
  build() {
    /**
     * self reference to keep code consistency with the rest of the codbase which will be referencig this instance as `app`
     * @type {Configurator}
     */
    const app = this;

    // destroy the previous build
    app.garbageCollector.dispose();

    // new build
    const wheelChair = new WheelChair(app);
    const wheelChairModel = wheelChair.getModel();

    // bind material controller to the new model
    app.materialControls = new MaterialControls(wheelChairModel, app);
    app.materialMemo[paintGroup.FRAMES] = Object.create(
      app.materialControls.groupOptions.color1[app.parameters.color1]
    );
    app.materialMemo[paintGroup.PLATES] = Object.create(
      app.materialControls.groupOptions.color2[app.parameters.color2]
    );

    if (!app.parameters.includeRearWheels) {
      app.materialMemo[paintGroup.RIMS] = Object.create(
        app.materialControls.groupOptions.colorHandrim.none
      );
      app.parameters.colorHandrim = "none";
    } else if (app.parameters.handrimType === handrimType.ROUND) {
      app.materialMemo[paintGroup.RIMS] = Object.create(
        app.materialControls.groupOptions.colorHandrim.alublack
      );
      app.parameters.colorHandrim = "alublack";
    } else if (
      app.parameters.handrimType === handrimType.OBLONG &&
      (app.parameters.colorHandrim === "none" ||
        app.parameters.colorHandrim === "alublack")
    ) {
      app.materialMemo[paintGroup.RIMS] = Object.create(
        app.materialControls.groupOptions.colorHandrim.natural
      );
      app.parameters.colorHandrim = "natural";
    } else {
      app.materialMemo[paintGroup.RIMS] = Object.create(
        app.materialControls.groupOptions.colorHandrim[
          app.parameters.colorHandrim
        ]
      );
    }

    app.materialControls.init();

    // restore the existing view if there is an active group marker
    if (app.activeMarker) {
      app.activeMarker.suppressed = true;
      app.activeMarker.DOMElement.click(false);
      app.activeMarker.suppressed = false;
    }

    // add wheelchare model to the scene
    app.stage.add(wheelChairModel);

    // add debug models (if any) to the debug scene
    app.stage.debug.add(wheelChair.getDebug());

    // Update orthographic cameras to frame the wheelchair
    for (const inputhelper in app.inputHelpers) {
      app.inputHelpers[inputhelper].hide();
    }

    app.updateOrthographicCameras(wheelChairModel);

    // make sure we render everything on the next frame
    requestAnimationFrame(() => {
      app.stage.render();
      app.stage.renderOrthographicCameras();
    });

    this.dispatchBuild();
  }

  apply(inputs) {
    this.parameters.applyImperial(inputs);
    this.build();
  }

  /**
   * Update orthographic cameras to frame the wheelchair model
   * @param {THREE.Group} wheelChairModel - The wheelchair model to frame
   */
  updateOrthographicCameras(wheelChairModel) {
    if (!wheelChairModel || !this.stage) return;

    // Calculate bounding box of the wheelchair
    const box = new THREE.Box3().setFromObject(wheelChairModel);

    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    // Remove previous bounding box visualization if it exists
    if (this.boundingBoxHelper) {
      this.stage.scene.remove(this.boundingBoxHelper);
      this.garbageCollector.disposeObject3D(this.boundingBoxHelper);
      this.boundingBoxHelper = null;
    }

    const padding = this.config.orthographicPadding;
    const offset = this.config.orthographicOffset;

    // Update side camera (looking from -X direction)
    if (this.stage.sideOrthographicCamera) {
      const camera = this.stage.sideOrthographicCamera;
      const container = document.querySelector(
        '[data-cfg-ortho-canvas="side"]'
      );

      if (container) {
        const rect = container.getBoundingClientRect();
        const canvasWidth = rect.width;
        const canvasHeight = rect.height - 20; // Account for label

        if (canvasWidth > 0 && canvasHeight > 0) {
          const aspect = canvasWidth / canvasHeight;

          const width = size.z + padding.side + padding.side;
          const height = size.y + padding.side + padding.side;

          // Adjust for aspect ratio
          const adjustedWidth = Math.max(width, height * aspect);
          const adjustedHeight = Math.max(height, width / aspect);

          // Set frustum relative to lookAt target (centered at 0)
          camera.left = -adjustedWidth / 2;
          camera.right = adjustedWidth / 2;
          camera.top = adjustedHeight / 2;
          camera.bottom = -adjustedHeight / 2;

          // Position camera and set lookAt target to frame the wheelchair
          camera.position.set(
            center.x - 1000 + offset.side.x,
            center.y + offset.side.y,
            center.z + offset.side.z
          );
          camera.lookAt(
            center.x + offset.side.x,
            center.y + offset.side.y,
            center.z + offset.side.z
          );

          camera.updateProjectionMatrix();
        }
      }
    }

    // Update front camera (looking from +Z direction)
    if (this.stage.frontOrthographicCamera) {
      const camera = this.stage.frontOrthographicCamera;
      const container = document.querySelector(
        '[data-cfg-ortho-canvas="front"]'
      );

      if (container) {
        const rect = container.getBoundingClientRect();
        const canvasWidth = rect.width;
        const canvasHeight = rect.height - 20;

        if (canvasWidth > 0 && canvasHeight > 0) {
          const aspect = canvasWidth / canvasHeight;

          const width = size.x + padding.front + padding.front;
          const height = size.y + padding.front + padding.front;

          const adjustedWidth = Math.max(width, height * aspect);
          const adjustedHeight = Math.max(height, width / aspect);

          // Set frustum relative to lookAt target (centered at 0)
          camera.left = -adjustedWidth / 2;
          camera.right = adjustedWidth / 2;
          camera.top = adjustedHeight / 2;
          camera.bottom = -adjustedHeight / 2;

          // Position camera and set lookAt target to frame the wheelchair
          camera.position.set(
            center.x + offset.front.x,
            center.y + offset.front.y,
            center.z + 1000 + offset.front.z
          );
          camera.lookAt(
            center.x + offset.front.x,
            center.y + offset.front.y,
            center.z + offset.front.z
          );

          camera.updateProjectionMatrix();
        }
      }
    }

    // Update top camera (looking from +Y direction)
    if (this.stage.topOrthographicCamera) {
      const camera = this.stage.topOrthographicCamera;
      const container = document.querySelector('[data-cfg-ortho-canvas="top"]');

      if (container) {
        const rect = container.getBoundingClientRect();
        const canvasWidth = rect.width;
        const canvasHeight = rect.height - 20;

        if (canvasWidth > 0 && canvasHeight > 0) {
          const aspect = canvasWidth / canvasHeight;

          const width = size.x + padding.top + padding.top;
          const height = size.z + padding.top + padding.top;

          const adjustedWidth = Math.max(width, height * aspect);
          const adjustedHeight = Math.max(height, width / aspect);

          // Set frustum relative to lookAt target (centered at 0)
          camera.left = -adjustedWidth / 2;
          camera.right = adjustedWidth / 2;
          camera.top = adjustedHeight / 2;
          camera.bottom = -adjustedHeight / 2;

          // Position camera and set lookAt target to frame the wheelchair
          camera.position.set(
            center.x + offset.top.x,
            center.y + 1000 + offset.top.y,
            center.z + offset.top.z
          );
          camera.lookAt(
            center.x + offset.top.x,
            center.y + offset.top.y,
            center.z + offset.top.z
          );

          camera.updateProjectionMatrix();
        }
      }
    }
  }

  /**
   * Bind HTML markers and group buttons to the relevant model groups
   * and bind all inputs that have the data-cfg-input-container attribute
   * mapped to `ImperialInputOptions` properties
   */
  bind() {
    /**
     * self reference to keep code consistency with the rest of the codbase which will be referencig this instance as `app`
     * @type {Configurator}
     */
    const app = this;

    /**
     * Marker bound to the backrest
     * @type {Marker}
     */
    new Marker(
      "backrest",
      new THREE.Vector3(0, 300, 0),
      app,
      garbageCollectorAll,
      inputGroup.BACKREST
    );

    /**
     * Marker bound to the frame
     * @type {Marker}
     */
    new Marker(
      "frame",
      new THREE.Vector3(-200, 0, 450),
      app,
      garbageCollectorAll,
      inputGroup.FRAME
    );

    /**
     * Marker bound to the seat
     * @type {Marker}
     */
    new Marker(
      "seat",
      new THREE.Vector3(0, 100, 300),
      app,
      garbageCollectorAll,
      inputGroup.SEAT
    );

    /**
     * Marker bound to the wheels
     * @type {Marker}
     */
    new Marker(
      "wheels",
      new THREE.Vector3(-300, -100, 0),
      app,
      garbageCollectorAll,
      inputGroup.WHEELS
    );

    /**
     * Marker bound to the footrest
     * @type {Marker}
     */
    new Marker(
      "footrest",
      new THREE.Vector3(0, -300, 600),
      app,
      garbageCollectorAll,
      inputGroup.FOOTREST
    );

    /**
     * bind all inputs that have the data-cfg-input-container attribute
     * mapped to `ImperialInputOptions` properties
     */
    for (let propName in app.config.defaultInput) {
      if (app.config.defaultInput.hasOwnProperty(propName)) {
        new Input(app.parameters[propName], propName, app, garbageCollectorAll);
      }
    }

    /**
     * Bind click event that will reset the camera to the default view and reset the HTML interface
     */
    garbageCollectorAll.addListener({
      target: Array.from(document.querySelectorAll("[data-cfg-resetcamera]")),
      event: "click",
      listener: (e) => {
        e.preventDefault();
        e.stopPropagation();
        app.activeMarker = undefined;
        app.controls.focus(inputGroup.ALL);
        app.materialControls.restoreMaterial();
        document
          .querySelectorAll(`[data-cfg-marker][data-cfg-projected-marker]`)
          .forEach((DOMElement) => {
            DOMElement.classList.remove("hidden");
          });
        document.querySelectorAll(`[data-cfg-marker]`).forEach((DOMElement) => {
          DOMElement.classList.remove("active");
          DOMElement.classList.remove("focus");
        });
        document
          .querySelectorAll(`[data-cfg-input-group]`)
          .forEach((DOMElement) => {
            DOMElement.classList.remove("active");
          });
        document
          .querySelectorAll(`[data-cfg-input-group="all"]`)
          .forEach((DOMElement) => {
            DOMElement.classList.add("active");
          });
      },
    });

    garbageCollectorAll.addListener({
      target: Array.from(
        document.querySelectorAll('[data-cfg-section="options"]')
      ),
      event: "click",
      listener: (e) => {
        this.state = "options";
        this.activeMarker = undefined;
        this.pillow = true;
        this.controls.focus(inputGroup.ALL);
        this.materialControls.restoreMaterial();
        document
          .querySelectorAll("[data-cfg-projected-marker]")
          .forEach((el) => {
            el.style.display = "none";
          });
        this.build();
      },
    });

    garbageCollectorAll.addListener({
      target: Array.from(
        document.querySelectorAll('[data-cfg-section="measurements"]')
      ),
      event: "click",
      listener: (e) => {
        this.state = "measurements";
        this.activeMarker = undefined;
        this.pillow = false;
        this.controls.focus(inputGroup.ALL);
        this.materialControls.restoreMaterial();
        document
          .querySelectorAll("[data-cfg-projected-marker]")
          .forEach((el) => {
            el.style.display = "block";
          });
        document
          .querySelectorAll(`[data-cfg-marker][data-cfg-projected-marker]`)
          .forEach((DOMElement) => {
            DOMElement.classList.remove("hidden");
          });
        document.querySelectorAll(`[data-cfg-marker]`).forEach((DOMElement) => {
          DOMElement.classList.remove("active");
          DOMElement.classList.remove("focus");
        });
        document
          .querySelectorAll(`[data-cfg-input-group]`)
          .forEach((DOMElement) => {
            DOMElement.classList.remove("active");
          });
        document
          .querySelectorAll(`[data-cfg-input-group="all"]`)
          .forEach((DOMElement) => {
            DOMElement.classList.add("active");
          });
        this.build();
      },
    });

    garbageCollectorAll.addListener({
      target: Array.from(
        document.querySelectorAll('[data-cfg-section="summary"]')
      ),
      event: "click",
      listener: (e) => {
        this.state = "summary";
        this.activeMarker = undefined;
        this.pillow = true;
        this.controls.focus(inputGroup.ALL);
        this.materialControls.restoreMaterial();
        document
          .querySelectorAll("[data-cfg-projected-marker]")
          .forEach((el) => {
            el.style.display = "none";
          });
        this.build();
      },
    });
  }

  /**
   * Export a screenshot from a specific camera angle
   * @param {string} viewName - Camera position name from inputGroup or predefined views
   * @param {Object} options - Screenshot options (width OR height, format, quality)
   * @param {number} [options.width] - Desired width (height will be calculated to maintain aspect ratio)
   * @param {number} [options.height] - Desired height (width will be calculated to maintain aspect ratio)
   * @param {string} [options.format='image/png'] - Image format
   * @param {number} [options.quality=1.0] - Image quality (0-1)
   * @returns {Promise<string>} - Base64 data URL of the screenshot
   */
  async exportScreenshot(viewName = "ALL", options = {}) {
    const {format = "image/png", quality = 1.0} = options;

    // Get current canvas dimensions to calculate aspect ratio
    const currentWidth = this.stage.renderer.domElement.width;
    const currentHeight = this.stage.renderer.domElement.height;
    const aspectRatio = currentWidth / currentHeight;

    // Calculate final dimensions based on provided options
    let finalWidth, finalHeight;

    if (options.width !== undefined) {
      // Width provided - calculate height to maintain aspect ratio
      finalWidth = options.width;
      finalHeight = Math.round(options.width / aspectRatio);
    } else if (options.height !== undefined) {
      // Height provided - calculate width to maintain aspect ratio
      finalHeight = options.height;
      finalWidth = Math.round(options.height * aspectRatio);
    } else {
      // No dimensions provided - use current canvas size
      finalWidth = currentWidth;
      finalHeight = currentHeight;
    }

    // Store current camera state, renderer size, and background
    const originalCamera = this.stage.camera.position.clone();
    const originalTarget = this.stage.controls.target.clone();
    const originalSize = {width: currentWidth, height: currentHeight};
    const originalBackground = this.stage.scene.background;

    try {
      // Set camera to desired position if it exists in config
      if (this.config.cameraPositions[viewName]) {
        const position = this.config.cameraPositions[viewName];
        this.stage.camera.position.copy(position.camera);
        this.stage.controls.target.copy(position.target);
        this.stage.controls.update();
      }

      // Temporarily resize renderer if needed
      if (finalWidth !== currentWidth || finalHeight !== currentHeight) {
        this.stage.renderer.setSize(finalWidth, finalHeight, false);
        this.stage.camera.aspect = finalWidth / finalHeight;
        this.stage.camera.updateProjectionMatrix();
      }

      // Set background color for screenshot
      this.stage.scene.background = new THREE.Color(0xcccccc);

      // Render the scene
      this.stage.render();

      // Get screenshot from canvas
      const screenshot = this.stage.renderer.domElement.toDataURL(
        format,
        quality
      );

      return screenshot;
    } finally {
      // Restore original background
      this.stage.scene.background = originalBackground;

      // Restore original renderer size
      if (
        finalWidth !== originalSize.width ||
        finalHeight !== originalSize.height
      ) {
        this.stage.renderer.setSize(
          originalSize.width,
          originalSize.height,
          false
        );
        this.stage.camera.aspect = originalSize.width / originalSize.height;
        this.stage.camera.updateProjectionMatrix();
      }

      // Restore original camera state
      this.stage.camera.position.copy(originalCamera);
      this.stage.controls.target.copy(originalTarget);
      this.stage.controls.update();
      this.stage.render();
    }
  }

  constraint(data, rollback) {
    /**
     * Fired when the library starts loading assets.
     *
     * @event AssetLibrary#loadingStarted
     * @type {CustomEvent}
     */
    const constraintEvent = new CustomEvent("constraint", {
      detail: {data, rollback},
    });
    window.rollback = rollback;
    this.dispatchEvent(constraintEvent);
  }

  revert(data, rollback) {
    /**
     * Fired when the library starts loading assets.
     *
     * @event AssetLibrary#loadingStarted
     * @type {CustomEvent}
     */
    const constraintEvent = new CustomEvent("revert", {
      detail: {data, rollback},
    });
    window.rollback = rollback;
    this.dispatchEvent(constraintEvent);
  }

  dispatchBuild() {
    const buildEvent = new CustomEvent("build", {
      detail: {},
    });
    this.dispatchEvent(buildEvent);
  }
}

export default Configurator;
