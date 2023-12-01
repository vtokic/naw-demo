import "../scss/styles.scss";
// require("jquery");

import("./typedef.js");
import GarbageCollector from "./modules/GarbageCollector.js";
import AssetLibrary from "./modules/AssetLibrary.js";
import SceneController from "./modules/SceneController.js";
import * as THREE from "three";
import Tube from "./modules/Tube";
import MainFrame from "./modules/parts/MainFrame.js";
import InputParameters from "./modules/InputParameters";
import { backrestType, in2mm } from "./util.js";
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

  const surfaceImperfections = assetLibrary.getTexture("surface_imperfections");
  surfaceImperfections.wrapT = THREE.MirroredRepeatWrapping;
  surfaceImperfections.wrapS = THREE.MirroredRepeatWrapping;
  surfaceImperfections.repeat.set(1, 1);

  const tubeMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x99a4a6,
    side: 0,
    metalness: 0.85,
    roughnessMap: surfaceImperfections,
  });
  tubeMaterial.envMapIntensity = 1;
  tubeMaterial.needsUpdate = true;

  const splineLineMaterial = new THREE.LineBasicMaterial({
    color: 0x003388,
    linewidth: 2,
    transparent: true,
    opacity: 0.7,
  });

  const splineNodeMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x111111,
    side: 0,
    metalness: 0.85 / 2,
    roughnessMap: surfaceImperfections,
  });
  splineNodeMaterial.envMapIntensity = 1;
  splineNodeMaterial.needsUpdate = true;

  const splineNodeLineMaterial = new THREE.LineDashedMaterial({
    color: 0x111111,
    linewidth: 1,
    dashSize: 2,
    gapSize: 2,
  });

  assetLibrary.storeMaterial("tube", tubeMaterial);
  assetLibrary.storeMaterial("splineLine", splineLineMaterial);
  assetLibrary.storeMaterial("splineNode", splineNodeMaterial);
  assetLibrary.storeMaterial("splineNodeLine", splineNodeLineMaterial);

  assetLibrary.freeze();

  init();
};
assetLibrary.addEventListener("ready", libraryReady);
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

  if (config.debug) {
    const axesHelper = new THREE.AxesHelper(100);
    stage.add(axesHelper);
  }

  // test adding things to stage
  function addMainframe(x, sx) {
    let mainframe = new MainFrame(parameters, assetLibrary, garbageCollectorBuild);
    const mainframeGroup = mainframe.generate();
    mainframeGroup.position.x = x;
    stage.add(mainframeGroup);

    const tubeSectionGeometry = assetLibrary
      .getGLTF("mainframe")
      .scene.children[0].geometry.clone();
    const tubeSectionMaterial = assetLibrary.getMaterial("tube");
    const tubeSectionMesh = new THREE.Mesh(tubeSectionGeometry, tubeSectionMaterial);
    tubeSectionMesh.castShadow = true;
    tubeSectionMesh.receiveShadow = true;
    const node0 = mainframe.nodes[0].knot.clone();
    tubeSectionMesh.position.set(node0.x + x, node0.y, node0.z);
    tubeSectionMesh.scale.set(sx, 1, 1);
    stage.add(tubeSectionMesh);
  }

  addMainframe(parameters.frontSeatWidth / 2, -1);
  addMainframe(-parameters.frontSeatWidth / 2, 1);

  stage.render();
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
// setInterval(() => reinit(), 2000);
