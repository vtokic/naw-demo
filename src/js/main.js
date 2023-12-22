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
import { inputGroup, tubeType } from "./enum.js";
import Marker from "./modules/Marker.js";
import CameraControls from "./modules/CameraControls.js";
import MaterialControls from "./modules/MaterialControls.js";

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
    controls: undefined,
    materialControls: undefined,
    markers: [],
  };

  // set up the 3D environment
  const canvasContainer = document.getElementById("screen");
  const stage = new SceneController(canvasContainer, app, garbageCollectorAll);
  app.stage = stage;
  app.controls = new CameraControls(stage.camera, stage.controls, app);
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

  bindMarkers(app);
  mockBinding(app);
}

function build(app) {
  const wheelChair = new WheelChair(app);

  const wheelChairModel = wheelChair.getModel();
  // silouette(app, wheelChairModel, "frame");
  // silouette(app, wheelChairModel, "backrest");
  app.materialControls = new MaterialControls(wheelChairModel);

  app.stage.add(wheelChairModel);
  app.stage.debug.add(wheelChair.getDebug());
  app.stage.render();
}

// mock marker binding
function bindMarkers(app) {
  // backrest
  const backrestMarker = new Marker(
    "backrest_marker",
    new THREE.Vector3(0, 300, 0),
    app,
    garbageCollectorAll
  );
  app.markers.push(backrestMarker);
  garbageCollectorAll.addListener({
    target: backrestMarker.DOMElement,
    event: "click",
    listener: () => {
      app.controls.focus(inputGroup.BACKREST);
    },
  });

  // frame
  const frameMarker = new Marker(
    "frame_marker",
    new THREE.Vector3(-200, 0, 450),
    app,
    garbageCollectorAll
  );
  app.markers.push(frameMarker);
  garbageCollectorAll.addListener({
    target: frameMarker.DOMElement,
    event: "click",
    listener: () => {
      app.controls.focus(inputGroup.FRAME);
    },
  });

  // seat
  const seatMarker = new Marker(
    "seat_marker",
    new THREE.Vector3(0, 100, 300),
    app,
    garbageCollectorAll
  );
  app.markers.push(seatMarker);
  garbageCollectorAll.addListener({
    target: seatMarker.DOMElement,
    event: "click",
    listener: () => {
      app.controls.focus(inputGroup.SEAT);
    },
  });

  // wheels
  const wheelsMarker = new Marker(
    "wheels_marker",
    new THREE.Vector3(-300, -100, 0),
    app,
    garbageCollectorAll
  );
  app.markers.push(wheelsMarker);
  garbageCollectorAll.addListener({
    target: wheelsMarker.DOMElement,
    event: "click",
    listener: () => {
      app.controls.focus(inputGroup.WHEELS);
    },
  });

  // footrest
  const footrestMarker = new Marker(
    "footrest_marker",
    new THREE.Vector3(0, -300, 600),
    app,
    garbageCollectorAll
  );
  app.markers.push(footrestMarker);
  garbageCollectorAll.addListener({
    target: footrestMarker.DOMElement,
    event: "click",
    listener: () => {
      app.controls.focus(inputGroup.FOOTREST);
    },
  });

  // reset
  garbageCollectorAll.addListener({
    target: document.getElementById("resetCamera"),
    event: "click",
    listener: () => {
      app.controls.focus(inputGroup.ALL);
    },
  });
}

// mock input binding
function mockBinding(app) {
  // happens while editing the input
  const inputListener = (e) => {
    console.log(e.target.id, e.target.value, app.parameters.getImperial()[e.target.id]);
    const nextValueOutput = document.querySelector(`[for="${e.target.id}"] > .next-value`);
    nextValueOutput.innerHTML = `← ${e.target.value}`;
  };

  // happens when input is complete
  const changeListener = (e) => {
    app.garbageCollector.dispose();
    const input = app.parameters.getImperial();
    input[e.target.id] = +e.target.value;
    app.parameters.applyImperial(input);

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

  // bind all inputs that have the id same as ImperialInputOptions properties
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
