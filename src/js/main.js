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

  const surfaceImperfectionsRoughness = assetLibrary.getTexture("surface_imperfections_roughness");
  surfaceImperfectionsRoughness.wrapT = THREE.RepeatWrapping;
  surfaceImperfectionsRoughness.wrapS = THREE.RepeatWrapping;
  surfaceImperfectionsRoughness.repeat.set(10, 10);

  const surfaceImperfectionsNormals = assetLibrary.getTexture("surface_imperfections_normals");
  surfaceImperfectionsNormals.wrapT = THREE.RepeatWrapping;
  surfaceImperfectionsNormals.wrapS = THREE.RepeatWrapping;
  surfaceImperfectionsNormals.repeat.set(10, 10);

  const tubeMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x99a4a6,
    side: 0,
    metalness: 0.85,
    roughnessMap: surfaceImperfectionsRoughness,
    normalMap: surfaceImperfectionsNormals,
  });
  tubeMaterial.envMapIntensity = 0.5;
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
    roughnessMap: surfaceImperfectionsRoughness,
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
  /**
   * stress test
   */
  //setInterval(() => requestAnimationFrame(reinit), 50);
};
assetLibrary.addEventListener("ready", libraryReady);
assetLibrary.load(config.assets);

const stats = new Stats();
document.body.appendChild(stats.dom);
function statsUpdate() {
  stats.update();
  requestAnimationFrame(statsUpdate);
}
statsUpdate();

/**
 * @todo Main logic.
 * @todo REMOVE GLOBAL SCOPE STAGE!
 */
function init(input = config.defaultInput) {
  // apply initial parameters
  const parameters = new InputParameters(input);
  garbageCollectorAll.rememberDisposable(parameters);

  // set up the 3D environment
  const canvasContainer = document.getElementById("screen");
  const stage = new SceneController(canvasContainer, assetLibrary, garbageCollectorAll);
  garbageCollectorAll.rememberDisposable(stage);
  window.stage = stage;

  if (config.debug) {
    const axesHelper = new THREE.AxesHelper(100);
    stage.add(axesHelper);
  }

  // test adding things to stage
  function addMainframe(x, sx) {
    let mainframe = new MainFrame(parameters, assetLibrary, garbageCollectorBuild);
    const mainframeGroup = mainframe.generate();
    mainframeGroup.position.x = x;
    mainframeGroup.scale.set(sx, 1, 1);
    stage.add(mainframeGroup);

    const tubeSectionGeometry = assetLibrary
      .getGLTF("mainframe")
      .scene.children[0].geometry.clone();
    const tubeSectionMaterial = assetLibrary.getMaterial("tube");
    const tubeSectionMesh = new THREE.Mesh(tubeSectionGeometry, tubeSectionMaterial);
    tubeSectionMesh.castShadow = true;
    tubeSectionMesh.receiveShadow = true;
    const node0 = mainframe.nodes[0].knot.clone();
    tubeSectionMesh.geometry.computeBoundingBox();
    tubeSectionMesh.position.set(node0.x + x, node0.y, node0.z);
    tubeSectionMesh.scale.set(sx, 1, 1);
    stage.add(tubeSectionMesh);
  }

  addMainframe(parameters.frontSeatWidth / 2, -1);
  addMainframe(-parameters.frontSeatWidth / 2, 1);

  console.log("using ", parameters.rearSeatWidth, parameters.frontSeatWidth);

  const crossBar = new Tube(assetLibrary);
  crossBar.setOrigin(
    new THREE.Vector3(parameters.frontSeatWidth / 2, 0, 254),
    new THREE.Vector3(parameters.frontSeatWidth / 2 - 50, 0, 254)
  );
  crossBar.extend(parameters.frontSeatWidth);
  const crossBarMesh = crossBar.generate(assetLibrary.getMaterial("tube"));
  stage.add(crossBarMesh);

  stage.render();
}

/**
 * This is a test to see whether we can destroy everything and
 * rebuild it again.
 */
let n = 0;
function reinit() {
  n += 0.02;
  garbageCollectorAll.dispose();
  config.cameraPosition.x = Math.cos(n + 2) * 1000;
  config.cameraPosition.z = Math.sin(n + 2) * 1000;
  init();

  // requestAnimationFrame(reinit);
}
