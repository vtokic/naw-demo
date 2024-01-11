import("../typedef.js");
import * as THREE from "three";
import GarbageCollector from "../modules/GarbageCollector.js";
import AssetLibrary from "../modules/AssetLibrary.js";
import SceneController from "../modules/SceneController.js";
import InputParameters from "../modules/InputParameters";
import { config } from "../config.js";
import WheelChair from "../modules/WheelChair.js";
import { inputGroup, tubeType } from "../enum.js";
import Marker from "../modules/Marker.js";
import CameraControls from "../modules/CameraControls.js";
import MaterialControls from "../modules/MaterialControls.js";
import Input from "./Input.js";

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

class Configurator {
  config;
  assetLibrary;
  garbageCollector;
  parameters;
  stage;
  controls;
  materialControls;
  inputHelpers;
  markers;
  constructor(options = {}) {
    const app = this;
    this.ready = false;
    this.config = Object.assign(config, options);

    const libraryProgress = (e) => {
      const n = Math.round(((e.detail.size - e.detail.remaining) / e.detail.size) * 100);
      const progressbar = document.querySelector("[data-cfg-loading-progress]");
      if (progressbar) progressbar.style.width = `${n}%`;
    };
    assetLibrary.addEventListener("assetLoaded", libraryProgress);

    // once everything is loaded
    // - populate the material library
    // - make the assetLibrary immutable
    // - and finally run `init()`
    const libraryReady = () => {
      assetLibrary.removeEventListener("ready", libraryReady);
      assetLibrary.generatePresetMaterials();

      // close the draco webworker
      assetLibrary.dracoLoader.dispose();

      assetLibrary.freeze();

      const loading = document.querySelector("[data-cfg-loading]");
      if (loading) loading.style.display = "none";

      const screen = document.querySelector("[data-cfg-screen]");
      if (screen) screen.style.opacity = "1";

      const sidebar = document.querySelector("[data-cfg-sidebar]");
      if (sidebar) sidebar.style.opacity = "1";

      this.ready = true;
      this.init();
    };
    assetLibrary.addEventListener("ready", libraryReady);
    assetLibrary.load(config.assets);
  }

  /**
   * Build the stage and the wheelchair
   */
  init(input = config.defaultInput) {
    // apply initial parameters
    const parameters = new InputParameters(input);
    garbageCollectorAll.rememberDisposable(parameters);

    this.assetLibrary = assetLibrary;
    this.garbageCollector = garbageCollectorBuild;
    this.parameters = parameters;
    this.stage = undefined;
    this.controls = undefined;
    this.materialControls = undefined;
    this.inputHelpers = {};
    this.markers = [];

    // set up the 3D environment
    const canvasContainer = document.querySelector("[data-cfg-screen]");
    if (!canvasContainer) {
      throw new Error(
        "Could not initiate the configurator. No DOM element has attribute `data-cfg-screen`. There is nothing to output the render to."
      );
    }
    const stage = new SceneController(canvasContainer, this, garbageCollectorAll);
    this.stage = stage;
    this.controls = new CameraControls(stage.camera, stage.controls, this);
    garbageCollectorAll.rememberDisposable(stage);

    if (config.debug) {
      const axesHelper = new THREE.AxesHelper(100);
      stage.debug.add(axesHelper);
    }

    this.build();

    this.bindMarkers(this);
    this.bind(this);
  }

  build(uv = false) {
    this.buildApply(this, uv);
  }

  buildApply(app, uv) {
    app.garbageCollector.dispose();
    const wheelChair = new WheelChair(app);

    const wheelChairModel = wheelChair.getModel();
    app.materialControls = new MaterialControls(wheelChairModel);
    if (uv) {
      app.materialControls.rainbow();
    }

    if (app.activeMarker) {
      app.activeMarker.suppressed = true;
      app.activeMarker.DOMElement.click(false);
      app.activeMarker.suppressed = false;
    }

    app.stage.add(wheelChairModel);
    app.stage.debug.add(wheelChair.getDebug());
    requestAnimationFrame(() => {
      app.stage.render();
    });
  }

  // mock marker binding
  bindMarkers(app) {
    // backrest
    new Marker(
      "backrest",
      new THREE.Vector3(0, 300, 0),
      app,
      garbageCollectorAll,
      inputGroup.BACKREST
    );

    // frame
    new Marker(
      "frame",
      new THREE.Vector3(-200, 0, 450),
      app,
      garbageCollectorAll,
      inputGroup.FRAME
    );

    // seat
    new Marker("seat", new THREE.Vector3(0, 100, 300), app, garbageCollectorAll, inputGroup.SEAT);

    // wheels
    new Marker(
      "wheels",
      new THREE.Vector3(-300, -100, 0),
      app,
      garbageCollectorAll,
      inputGroup.WHEELS
    );

    // footrest
    new Marker(
      "footrest",
      new THREE.Vector3(0, -300, 600),
      app,
      garbageCollectorAll,
      inputGroup.FOOTREST
    );

    // reset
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
        document.querySelectorAll(`[data-cfg-input-group]`).forEach((DOMElement) => {
          DOMElement.classList.remove("active");
        });
        document.querySelectorAll(`[data-cfg-input-group="all"]`).forEach((DOMElement) => {
          DOMElement.classList.add("active");
        });
      },
    });

    // regenerate
    garbageCollectorAll.addListener({
      target: Array.from(document.querySelectorAll("#regenerate")),
      event: "click",
      listener: (e) => {
        this.build();
      },
    });
    // unicorn vomit
    garbageCollectorAll.addListener({
      target: Array.from(document.querySelectorAll("#unicorn")),
      event: "click",
      listener: (e) => {
        this.build(true);
      },
    });
  }

  // input binding
  bind(app) {
    // bind all inputs that have the id same as ImperialInputOptions properties
    for (let propName in config.defaultInput) {
      if (config.defaultInput.hasOwnProperty(propName)) {
        new Input(app.parameters[propName], propName, app, garbageCollectorAll);
      }
    }
  }
}

export default Configurator;
