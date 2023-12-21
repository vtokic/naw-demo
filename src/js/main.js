import "../scss/styles.scss";
// require("jquery");

import("./typedef.js");
// import Stats from "three/addons/libs/stats.module.js";
import * as THREE from "three";
import GarbageCollector from "./modules/GarbageCollector.js";
import AssetLibrary from "./modules/AssetLibrary.js";
import SceneController from "./modules/SceneController.js";
import InputParameters from "./modules/InputParameters";
import { config } from "./config.js";
import WheelChair from "./modules/WheelChair.js";
import { deg2rad, randomInput } from "./util.js";
import { tubeType } from "./enum.js";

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
  const stage = new SceneController(canvasContainer, app, garbageCollectorAll);
  app.stage = stage;
  garbageCollectorAll.rememberDisposable(stage);

  if (config.debug) {
    const axesHelper = new THREE.AxesHelper(100);
    stage.debug.add(axesHelper);
  }

  build(app);

  garbageCollectorAll.addListener({
    target: document.getElementById("capture"),
    event: "click",
    listener: () => {
      stage.renderer.render(stage.scene, stage.camera);
      stage.renderer.render(stage.helperScene, stage.camera);
      var link = document.createElement("a");
      link.download = "render.png";
      link.href = THREE.ImageUtils.getDataURL(stage.renderer.domElement);
      link.click();
    },
  });

  garbageCollectorAll.addListener({
    target: document.getElementById("destroy"),
    event: "click",
    listener: () => {
      destroy(app);
    },
  });

  garbageCollectorAll.addListener({
    target: document.getElementById("create"),
    event: "click",
    listener: () => {
      app.parameters.applyImperial(randomInput());
      console.log(app.parameters.getImperial());
      stage.plane.position.set(0, -(app.parameters.rearSeatHeight - tubeType.THICK / 2), 0);
      build(app);
    },
  });

  mockBinding(app);
}

function build(app) {
  // build the chair
  const wheelChair = new WheelChair(app);

  const wheelChairModel = wheelChair.getModel();
  // materialTest(app, wheelChairModel, "frame");
  // materialTest(app, wheelChairModel, "backrest");

  app.stage.add(wheelChairModel);

  app.stage.debug.add(wheelChair.getDebug());

  app.stage.render();
}

function destroy(app) {
  // app.stage.controls.detach();
  app.garbageCollector.dispose();
  app.stage.render();
}

function materialTest(app, wheelChairModel, groupName) {
  wheelChairModel.traverse((object3D) => {
    if (object3D.isMesh) {
      let filter = true;
      object3D.traverseAncestors((ancestor) => {
        if (ancestor.isGroup && ancestor.name === groupName) {
          filter = false;
        }
      });
      if (filter) {
        object3D.material = app.assetLibrary.getMaterial("silouette");
      }
    }
  });
}

// mock binding
function mockBinding(app) {
  const changeListener = (e) => {
    app.garbageCollector.dispose();
    const input = app.parameters.getImperial();
    input[e.target.id] = +e.target.value;
    app.parameters.applyImperial(input);

    // console.log(e.target.id, e.target.value, app.parameters.getImperial()[e.target.id]);

    const caution = document.querySelector(`[for="${e.target.id}"] > .caution-value`);
    if (+e.target.value !== +app.parameters.getImperial()[e.target.id]) {
      caution.innerHTML = `⚠ ${app.parameters.getImperial()[e.target.id]}`;
    } else {
      caution.innerHTML = "";
    }

    const currentValueOutput = document.querySelector(`[for="${e.target.id}"] > .current-value`);
    currentValueOutput.innerHTML = e.target.value;
    const nextValueOutput = document.querySelector(`[for="${e.target.id}"] > .next-value`);
    nextValueOutput.innerHTML = "";
    app.stage.plane.position.set(0, -(app.parameters.rearSeatHeight - tubeType.THICK / 2), 0);
    build(app);
  };
  const inputListener = (e) => {
    console.log(e.target.id, e.target.value, app.parameters.getImperial()[e.target.id]);
    const nextValueOutput = document.querySelector(`[for="${e.target.id}"] > .next-value`);
    nextValueOutput.innerHTML = `← ${e.target.value}`;
  };

  for (let propName in config.defaultInput) {
    if (config.defaultInput.hasOwnProperty(propName)) {
      const target = document.getElementById(propName);
      const currentValueOutput = document.querySelector(`[for="${propName}"] > .current-value`);
      currentValueOutput.innerHTML = app.parameters.getImperial()[propName];
      garbageCollectorAll.addListener({ target, event: "change", listener: changeListener });
      garbageCollectorAll.addListener({ target, event: "input", listener: inputListener });
    }
  }
}
