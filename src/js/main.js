import "../scss/styles.scss";
// require("jquery");

import("./typedef.js");
import SceneController from "./modules/SceneController.js";
import DecoratorLibrary from "./modules/DecoratorLibrary.js";
import Tube from "./modules/Tube";
import InputParameters from "./modules/InputParameters";
import GarbageCollector from "./modules/GarbageCollector.js";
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

init();

/**
 * @todo Main logic.
 */
function init(input = config.defaultInput) {
  // apply initial parameters
  const parameters = new InputParameters(input);
  garbageCollectorAll.rememberDisposable(parameters);

  // set up the 3D environment
  const canvasContainer = document.getElementById("screen");
  const stage = new SceneController(canvasContainer, garbageCollectorAll);
  garbageCollectorAll.rememberDisposable(stage);
}

function reinit() {
  garbageCollectorAll.dispose();
  init();
}

// setInterval(() => reinit(), 1000);
