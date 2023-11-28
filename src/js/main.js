import "../scss/styles.scss";
// require("jquery");

import SceneController from "./modules/SceneController.js";
import HDRMap from "./modules/HDRMap";
import DecoratorLibrary from "./modules/DecoratorLibrary.js";
import Tube from "./modules/Tube";
import InputParameters from "./modules/InputParameters";
import { backrestType } from "./util.js";

/**
 * Mock input
 * @type {ImperialInputOptions}
 */
const input = {
  rearSeatWidth: 15,
  seatTaper: false,
  frontSeatWidth: 15,
  seatDepth: 15,
  frameDepthExtension: 2,
  rearSeatHeight: 15,
  frontSeatHeight: 17,
  frontAngle: 80,
  seatToFootrest: 14,
  footrestAngle: 5,
  footrestWidth: 12.5,
  backrestType: backrestType.MEDIUM,
  backrestHeight: 14.5,
  backrestAngle: 100,
  centerOfGravity: 2.5,
  rearWheelSpacing: 1,
  rearWheelCamber: 2,
  rearWheelDiameter: 25,
};

/**
 * @todo Main logic.
 * @todo @done Create Tube abstract class for creating Tube geometries.
 * @todo @done Create SplineNode abstract class for controling splines.
 * @todo @done Create InputParameters class for handling inputs.
 * @todo @done Create SceneController class for handling three.js 3D environment.
 * @todo @done Create DecorationLibrary class for handling 3D models loading and storage.
 * @todo @done Port the HDRMap class from previous projects.
 * @todo @done Setup utilities for unit conversion.
 * @todo @done Automate project documentation.
 */
function init() {
  let parameters = new InputParameters(input);
  console.log(parameters);

  let stage = new SceneController();
}
init();
