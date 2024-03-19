import("../typedef");
import { backrestType, camberRiserClampType, seatType, tubeType } from "../enum";
import BackrestAngleParameter from "./parameters/BackrestAngleParameter";
import BackrestHeightParameter from "./parameters/BackrestHeightParameter";
import BackrestTypeParameter from "./parameters/BackrestTypeParameter";
import CenterOfGravityParameter from "./parameters/CenterOfGravityParameter";
import FootrestAngleParameter from "./parameters/FootrestAngleParameter";
import FrameDepthExtensionParameter from "./parameters/FrameDepthExtensionParameter";
import FrontAngleParameter from "./parameters/FrontAngleParameter";
import FrontSeatHeightParameter from "./parameters/FrontSeatHeightParameter";
import FrontSeatWidthParameter from "./parameters/FrontSeatWidthParameter";
import RearSeatHeightParameter from "./parameters/RearSeatHeightParameter";
import RearSeatWidthParameter from "./parameters/RearSeatWidthParameter";
import RearWheelCamberParameter from "./parameters/RearWheelCamberParameter";
import RearWheelDiameterParameter from "./parameters/RearWheelDiameterParameter";
import RearWheelSpacingParameter from "./parameters/RearWheelSpacingParameter";
import SeatDepthParameter from "./parameters/SeatDepthParameter";
import SeatTaperParameter from "./parameters/SeatTaperParameter";
import SeatToFootrestParameter from "./parameters/SeatToFootrestParameter";
import { deg2rad, in2mm, mm2in, rad2deg, roundToIncrement } from "../util";
import FrameTaperParameter from "./parameters/FrameTaperParameter";

class InputParameters {
  /**
   * Converts and constrains input data. Expects inputs in inches (due to US market)
   * and converts to milimeters (imported 3D model units).
   *
   * @param {ImperialInputOptions} inputs `ImperialInputOptions` object with inputs in inches and degrees.
   */
  constructor(inputs) {
    // seat
    this.rearSeatWidth = new RearSeatWidthParameter(this);
    this.frontSeatWidth = new FrontSeatWidthParameter(this);
    this.seatTaper = new SeatTaperParameter(this);
    this.seatDepth = new SeatDepthParameter(this);

    // frame
    this.rearSeatHeight = new RearSeatHeightParameter(this);
    this.frontSeatHeight = new FrontSeatHeightParameter(this);
    this.frameDepthExtension = new FrameDepthExtensionParameter(this);
    this.frontAngle = new FrontAngleParameter(this);
    this.frameTaper = new FrameTaperParameter(this);

    // backrest
    this.backrestType = new BackrestTypeParameter(this);
    this.backrestHeight = new BackrestHeightParameter(this);
    this.backrestAngle = new BackrestAngleParameter(this);

    // footrest
    this.seatToFootrest = new SeatToFootrestParameter(this);
    this.footrestAngle = new FootrestAngleParameter(this);
    this.footrestWidth; // ???

    // wheels
    this.centerOfGravity = new CenterOfGravityParameter(this);
    this.rearWheelCamber = new RearWheelCamberParameter(this);
    this.rearWheelSpacing = new RearWheelSpacingParameter(this);
    this.rearWheelDiameter = new RearWheelDiameterParameter(this);

    this.applyImperial(inputs);
  }

  /**
   * Digest inputs based on named input
   *
   * @param {String} name
   * @param {ImperialInputOptions} inputs
   */
  applyInput(name, inputs) {
    this.currentInput = name;
    this.applyImperial(inputs);
    this.currentInput = undefined;
  }

  /**
   * Digest inputs
   * @param {ImperialInputOptions} inputs
   */
  applyImperial(inputs) {
    /**
     * Type of the camberRiserClamp, either `NOGUARD` or `GUARD`.
     * @type {camberRiserClampType}
     */

    // seat
    this.rearSeatWidth.imperial = inputs.rearSeatWidth;
    this.seatTaper.imperial = inputs.seatTaper;
    this.frontSeatWidth.imperial = inputs.frontSeatWidth;
    this.seatDepth.imperial = inputs.seatDepth;
    this.seatType = +inputs.seatType;
    // this.seatPillow = +inputs.seatPillow;

    // frame
    this.frameType = +inputs.frameType;
    this.rearSeatHeight.imperial = inputs.rearSeatHeight;
    this.frontSeatHeight.imperial = inputs.frontSeatHeight;
    this.frameDepthExtension.imperial = inputs.frameDepthExtension;
    this.frontAngle.imperial = inputs.frontAngle;
    this.frameTaper.imperial = inputs.frameTaper;

    // backrest
    this.backrestType.imperial = inputs.backrestType;
    this.backrestHeight.imperial = inputs.backrestHeight;
    this.backrestAngle.imperial = inputs.backrestAngle;

    // footrest
    this.seatToFootrest.imperial = inputs.seatToFootrest;
    this.footrestAngle.imperial = inputs.footrestAngle;
    this.footrestWidth = 0; // ???
    this.footrestType = +inputs.footrestType;

    // wheels
    this.centerOfGravity.imperial = inputs.centerOfGravity;
    this.rearWheelCamber.imperial = inputs.rearWheelCamber;
    this.rearWheelSpacing.imperial = inputs.rearWheelSpacing;
    this.rearWheelDiameter.imperial = inputs.rearWheelDiameter;
    this.camberRiserClampType = +inputs.camberRiserClampType;
    this.handrimType = +inputs.handrimType;
  }

  /**
   * Convert current state to imperial (inches and degrees) and return the object.
   * @returns {ImperialInputOptions}
   */
  getImperial() {
    return {
      // seat
      rearSeatWidth: this.rearSeatWidth.imperial,
      seatTaper: this.seatTaper.imperial,
      frontSeatWidth: this.frontSeatWidth.imperial,
      seatDepth: this.seatDepth.imperial,
      seatType: this.seatType,
      // seatPillow: this.seatPillow,

      // frame
      frameType: this.frameType,
      rearSeatHeight: this.rearSeatHeight.imperial,
      frontSeatHeight: this.frontSeatHeight.imperial,
      frameDepthExtension: this.frameDepthExtension.imperial,
      frontAngle: this.frontAngle.imperial,
      frameTaper: this.frameTaper.imperial,

      // backrest
      backrestType: this.backrestType,
      backrestHeight: this.backrestHeight.imperial,
      backrestAngle: this.backrestAngle.imperial,

      // footrest
      seatToFootrest: this.seatToFootrest.imperial,
      footrestAngle: this.footrestAngle.imperial,
      footrestWidth: mm2in(this.footrestWidth), // ???
      footrestType: this.footrestType,

      // wheels
      centerOfGravity: this.centerOfGravity.imperial,
      rearWheelSpacing: this.rearWheelSpacing.imperial,
      rearWheelCamber: this.rearWheelCamber.imperial,
      rearWheelDiameter: this.rearWheelDiameter.imperial,
      camberRiserClampType: this.camberRiserClampType,
      handrimType: this.handrimType,
    };
  }
}

export default InputParameters;
