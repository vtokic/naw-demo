import "../scss/styles.scss";
// require("jquery");

import("./typedef.js");
import GarbageCollector from "./modules/GarbageCollector.js";
import AssetLibrary from "./modules/AssetLibrary.js";
import SceneController from "./modules/SceneController.js";
import Tube from "./modules/Tube";
import InputParameters from "./modules/InputParameters";
import { backrestType } from "./util.js";
import { config } from "./config.js";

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

const assetLibrary = new AssetLibrary();
assetLibrary.addEventListener("ready", () => {
  init();
});
assetLibrary.load(config.assets);

/**
 * @todo Main logic.
 */
function init(input = config.defaultInput) {
  // apply initial parameters
  const parameters = new InputParameters(input);
  garbageCollectorAll.rememberDisposable(parameters);

  // set up the 3D environment
  const canvasContainer = document.getElementById("screen");
  const stage = new SceneController(canvasContainer, assetLibrary, garbageCollectorAll);
  garbageCollectorAll.rememberDisposable(stage);
}

/**
 * This is a test to see whether we can destroy everything and
 * rebuild it again.
 */
function reinit() {
  garbageCollectorAll.dispose();
  init();
}

/**
 * stress test
 */
// setInterval(() => reinit(), 200);
