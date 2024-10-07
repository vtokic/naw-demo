import("../typedef");
import { camberRiserClampType, paintGroup } from "../enum";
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
import { mm2in } from "../util";
import FrameTaperParameter from "./parameters/FrameTaperParameter";

class InputParameters {
  /**
   * Converts and constrains input data. Expects inputs in inches (due to US market)
   * and converts to milimeters (imported 3D model units).
   *
   * @param {ImperialInputOptions} inputs `ImperialInputOptions` object with inputs in inches and degrees.
   */
  constructor(inputs, app) {
    this.app = app;

    // seat
    this.rearSeatWidth = new RearSeatWidthParameter(this, app);
    this.frontSeatWidth = new FrontSeatWidthParameter(this, app);
    this.seatTaper = new SeatTaperParameter(this, app);
    this.seatDepth = new SeatDepthParameter(this, app);

    // frame
    this.rearSeatHeight = new RearSeatHeightParameter(this, app);
    this.frontSeatHeight = new FrontSeatHeightParameter(this, app);
    this.frameDepthExtension = new FrameDepthExtensionParameter(this, app);
    this.frontAngle = new FrontAngleParameter(this, app);
    this.frameTaper = new FrameTaperParameter(this, app);
    this.supportFrame;
    this.supportFramePresent;

    // backrest
    this.backrestType = new BackrestTypeParameter(this, app);
    this.backrestHeight = new BackrestHeightParameter(this, app);
    this.backrestAngle = new BackrestAngleParameter(this, app);

    // footrest
    this.seatToFootrest = new SeatToFootrestParameter(this, app);
    this.footrestAngle = new FootrestAngleParameter(this, app);
    this.footrestWidth; // ???

    // wheels
    this.centerOfGravity = new CenterOfGravityParameter(this, app);
    this.includeRearWheels;
    this.rearWheelCamber = new RearWheelCamberParameter(this, app);
    this.rearWheelSpacing = new RearWheelSpacingParameter(this, app);
    this.rearWheelDiameter = new RearWheelDiameterParameter(this, app);

    this.color1;
    this.color2;
    this.colorHandrim;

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
    // seat

    this.rearSeatWidth.imperial =
      typeof inputs.rearSeatWidth !== "undefined"
        ? inputs.rearSeatWidth
        : this.rearSeatWidth.imperial;

    this.seatTaper.imperial =
      typeof inputs.seatTaper !== "undefined" ? inputs.seatTaper : this.seatTaper.imperial;

    this.frontSeatWidth.imperial =
      typeof inputs.frontSeatWidth !== "undefined"
        ? inputs.frontSeatWidth
        : this.frontSeatWidth.imperial;

    this.seatDepth.imperial =
      typeof inputs.seatDepth !== "undefined" ? inputs.seatDepth : this.seatDepth.imperial;

    this.seatType = typeof inputs.seatType !== "undefined" ? +inputs.seatType : this.seatType;

    // frame

    this.frameType = typeof inputs.frameType !== "undefined" ? +inputs.frameType : this.frameType;

    this.rearSeatHeight.imperial =
      typeof inputs.rearSeatHeight !== "undefined"
        ? inputs.rearSeatHeight
        : this.rearSeatHeight.imperial;

    this.frontSeatHeight.imperial =
      typeof inputs.frontSeatHeight !== "undefined"
        ? inputs.frontSeatHeight
        : this.frontSeatHeight.imperial;

    this.frameDepthExtension.imperial =
      typeof inputs.frameDepthExtension !== "undefined"
        ? inputs.frameDepthExtension
        : this.frameDepthExtension.imperial;

    this.frontAngle.imperial =
      typeof inputs.frontAngle !== "undefined" ? inputs.frontAngle : this.frontAngle.imperial;

    this.frameTaper.imperial =
      typeof inputs.frameTaper !== "undefined" ? inputs.frameTaper : this.frameTaper.imperial;

    this.supportFrame =
      typeof inputs.supportFrame !== "undefined" ? inputs.supportFrame : this.supportFrame;

    this.supportFramePresent =
      typeof inputs.supportFramePresent !== "undefined"
        ? inputs.supportFramePresent
        : this.supportFramePresent;

    // backrest

    this.backrestType.imperial =
      typeof inputs.backrestType !== "undefined" ? inputs.backrestType : this.backrestType.imperial;

    this.backrestHeight.imperial =
      typeof inputs.backrestHeight !== "undefined"
        ? inputs.backrestHeight
        : this.backrestHeight.imperial;

    this.backrestAngle.imperial =
      typeof inputs.backrestAngle !== "undefined"
        ? inputs.backrestAngle
        : this.backrestAngle.imperial;

    // footrest

    this.seatToFootrest.imperial =
      typeof inputs.seatToFootrest !== "undefined"
        ? inputs.seatToFootrest
        : this.seatToFootrest.imperial;

    this.footrestAngle.imperial =
      typeof inputs.footrestAngle !== "undefined"
        ? inputs.footrestAngle
        : this.footrestAngle.imperial;

    this.footrestWidth = 0; // ???

    this.footrestType =
      typeof inputs.footrestType !== "undefined" ? +inputs.footrestType : this.footrestType;

    // wheels

    this.centerOfGravity.imperial =
      typeof inputs.centerOfGravity !== "undefined"
        ? inputs.centerOfGravity
        : this.centerOfGravity.imperial;

    this.includeRearWheels =
      typeof inputs.includeRearWheels !== "undefined"
        ? inputs.includeRearWheels
        : this.includeRearWheels;

    this.rearWheelCamber.imperial =
      typeof inputs.rearWheelCamber !== "undefined"
        ? inputs.rearWheelCamber
        : this.rearWheelCamber.imperial;

    this.rearWheelSpacing.imperial =
      typeof inputs.rearWheelSpacing !== "undefined"
        ? inputs.rearWheelSpacing
        : this.rearWheelSpacing.imperial;

    this.rearWheelDiameter.imperial =
      typeof inputs.rearWheelDiameter !== "undefined"
        ? inputs.rearWheelDiameter
        : this.rearWheelDiameter.imperial;

    this.camberRiserClampType =
      typeof inputs.camberRiserClampType !== "undefined"
        ? +inputs.camberRiserClampType
        : this.camberRiserClampType;

    this.handrimType =
      typeof inputs.handrimType !== "undefined" ? +inputs.handrimType : this.handrimType;

    if (typeof inputs.color1 !== "undefined") {
      this.color1 = inputs.color1;
    }

    if (typeof inputs.color2 !== "undefined") {
      this.color2 = inputs.color2;
    }

    if (typeof inputs.colorHandrim !== "undefined") {
      this.colorHandrim = inputs.colorHandrim;
    }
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
      supportFrame: this.supportFrame,
      supportFramePresent: this.supportFramePresent,

      // backrest
      backrestType: this.backrestType.value,
      backrestHeight: this.backrestHeight.imperial,
      backrestAngle: this.backrestAngle.imperial,

      // footrest
      seatToFootrest: this.seatToFootrest.imperial,
      footrestAngle: this.footrestAngle.imperial,
      footrestWidth: mm2in(this.footrestWidth), // ???
      footrestType: this.footrestType,

      // wheels
      centerOfGravity: this.centerOfGravity.imperial,
      includeRearWheels: this.includeRearWheels,
      rearWheelSpacing: this.rearWheelSpacing.imperial,
      rearWheelCamber: this.rearWheelCamber.imperial,
      rearWheelDiameter: this.rearWheelDiameter.imperial,
      camberRiserClampType: this.camberRiserClampType,
      handrimType: this.handrimType,

      color1: this.color1,
      color2: this.color2,
      colorHandrim: this.colorHandrim,
    };
  }
}

export default InputParameters;
