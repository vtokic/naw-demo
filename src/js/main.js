import "../scss/styles.scss";
// require("jquery");

import("./typedef.js");
import * as THREE from "three";
import Stats from "three/addons/libs/stats.module.js";
import GarbageCollector from "./modules/GarbageCollector.js";
import AssetLibrary from "./modules/AssetLibrary.js";
import SceneController from "./modules/SceneController.js";
import Tube from "./modules/Tube";
import MainFrame from "./modules/parts/MainFrame.js";
import InputParameters from "./modules/InputParameters";
import { backrestType, in2mm } from "./util.js";
import { config } from "./config.js";
import WheelChair from "./modules/WheelChair.js";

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
 * @todo Implement construction logic in WheelChair and remove test construction.
 */
function init(input = config.defaultInput) {
  // apply initial parameters
  const parameters = new InputParameters(input);
  garbageCollectorAll.rememberDisposable(parameters);

  // set up the 3D environment
  const canvasContainer = document.getElementById("screen");
  const stage = new SceneController(canvasContainer, assetLibrary, garbageCollectorAll);
  garbageCollectorAll.rememberDisposable(stage);

  if (config.debug) {
    const axesHelper = new THREE.AxesHelper(100);
    stage.add(axesHelper);
  }

  // build the chair
  const wheelChair = new WheelChair(parameters, assetLibrary, garbageCollectorBuild);
  const wheelChairModel = wheelChair.getModel();
  stage.add(wheelChairModel);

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
