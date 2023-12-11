import "../scss/styles.scss";
// require("jquery");

import("./typedef.js");
import * as THREE from "three";
import GarbageCollector from "./modules/GarbageCollector.js";
import AssetLibrary from "./modules/AssetLibrary.js";
import SceneController from "./modules/SceneController.js";
import InputParameters from "./modules/InputParameters";
import { config } from "./config.js";
import WheelChair from "./modules/WheelChair.js";
import { deg2rad } from "./util.js";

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
 * @todo Implement Loading screen.
 * @type {assetLibrary}
 */
const assetLibrary = new AssetLibrary();

// once everything is loaded
// - populate the material library
// - make the assetLibrary immutable
// - and finally run `init()`
const libraryReady = () => {
  assetLibrary.removeEventListener("ready", libraryReady);
  assetLibrary.generatePresetMaterials();
  assetLibrary.freeze();

  init();
};
assetLibrary.addEventListener("ready", libraryReady);
assetLibrary.load(config.assets);

/*
const stats = new Stats();
document.body.appendChild(stats.dom);
function statsUpdate() {
  stats.update();
  requestAnimationFrame(statsUpdate);
}
statsUpdate();
*/

/**
 * Build the stage and the wheelchair
 */
function init(input = config.defaultInput) {
  // apply initial parameters
  const parameters = new InputParameters(input);
  garbageCollectorAll.rememberDisposable(parameters);

  /**
   * @type App
   */
  const app = {
    config: config,
    assetLibrary: assetLibrary,
    garbageCollector: garbageCollectorBuild,
    parameters: parameters,
    stage: undefined,
  };

  // set up the 3D environment
  const canvasContainer = document.getElementById("screen");
  const stage = new SceneController(canvasContainer, app);
  app.stage = stage;
  garbageCollectorAll.rememberDisposable(stage);

  if (config.debug) {
    const axesHelper = new THREE.AxesHelper(100);
    stage.debug.add(axesHelper);
  }

  // build the chair
  const wheelChair = new WheelChair(app);
  stage.add(wheelChair.getModel());
  stage.debug.add(wheelChair.getDebug());

  stage.render();

  /**
   * stress test
   */
  // setTimeout(() => requestAnimationFrame(reinit), 50);
}

/**
 * This is a test to see whether we can destroy everything and
 * rebuild it again.
 */
function reinit() {
  garbageCollectorAll.dispose();
  init();
}
