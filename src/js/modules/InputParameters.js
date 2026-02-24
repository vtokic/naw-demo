import("../typedef");
import {camberRiserClampType, paintGroup} from "../enum";
import BackrestAngleParameter from "./parameters/BackrestAngleParameter";
import BackrestHeightParameter from "./parameters/BackrestHeightParameter";
import BackrestTypeParameter from "./parameters/BackrestTypeParameter";
import CenterOfGravityParameter from "./parameters/CenterOfGravityParameter";
import FootrestAngleParameter from "./parameters/FootrestAngleParameter";
import FrameDepthExtensionParameter from "./parameters/FrameDepthExtensionParameter";
import FrontAngleParameter from "./parameters/FrontAngleParameter";
import FrontFrameWidthParameter from "./parameters/FrontFrameWidthParameter";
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
import {mm2in} from "../util";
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
    this.rearSeatWidth.init(inputs.rearSeatWidth);
    this.frontSeatWidth = new FrontSeatWidthParameter(this, app);
    this.frontSeatWidth.init(inputs.frontSeatWidth);
    this.seatTaper = new SeatTaperParameter(this, app);
    this.seatTaper.init(inputs.seatTaper);
    this.seatDepth = new SeatDepthParameter(this, app);
    this.seatDepth.init(inputs.seatDepth);

    // frame
    this.rearSeatHeight = new RearSeatHeightParameter(this, app);
    this.rearSeatHeight.init(inputs.rearSeatHeight);
    this.frontSeatHeight = new FrontSeatHeightParameter(this, app);
    this.frontSeatHeight.init(inputs.frontSeatHeight);
    this.frameDepthExtension = new FrameDepthExtensionParameter(this, app);
    this.frameDepthExtension.init(inputs.frameDepthExtension);
    this.frontAngle = new FrontAngleParameter(this, app);
    this.frontAngle.init(inputs.frontAngle);
    this.frontFrameWidth = new FrontFrameWidthParameter(this, app);
    this.frontFrameWidth.init(inputs.frontFrameWidth);
    this.frameTaper = new FrameTaperParameter(this, app);
    this.frameTaper.init(inputs.frameTaper);
    this.supportFrame = inputs.supportFrame;
    this.supportFramePresent = inputs.supportFramePresent;

    // backrest
    this.backrestType = new BackrestTypeParameter(this, app);
    this.backrestType.init(inputs.backrestType);
    this.backrestHeight = new BackrestHeightParameter(this, app);
    this.backrestHeight.init(inputs.backrestHeight);
    this.backrestAngle = new BackrestAngleParameter(this, app);
    this.backrestAngle.init(inputs.backrestAngle);

    // footrest
    this.seatToFootrest = new SeatToFootrestParameter(this, app);
    this.seatToFootrest.init(inputs.seatToFootrest);
    this.footrestAngle = new FootrestAngleParameter(this, app);
    this.footrestAngle.init(inputs.footrestAngle);
    this.footrestWidth = inputs.footrestWidth; // ???

    // wheels
    this.centerOfGravity = new CenterOfGravityParameter(this, app);
    this.centerOfGravity.init(inputs.centerOfGravity);
    this.includeRearWheels;
    this.rearWheelCamber = new RearWheelCamberParameter(this, app);
    this.rearWheelCamber.init(inputs.rearWheelCamber);
    this.rearWheelSpacing = new RearWheelSpacingParameter(this, app);
    this.rearWheelSpacing.init(inputs.rearWheelSpacing);
    this.rearWheelDiameter = new RearWheelDiameterParameter(this, app);
    this.rearWheelDiameter.init(inputs.rearWheelDiameter);
    this.casterType = inputs.casterType;

    this.color1 = inputs.color1;
    this.color2 = inputs.color2;
    this.colorHandrim = inputs.colorHandrim;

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
    // non-visual flags (must be set before parameter constraints run)
    this.poweredAxle = typeof inputs.poweredAxle !== "undefined" ? +inputs.poweredAxle : this.poweredAxle;

    // seat

    this.rearSeatWidth.imperial = typeof inputs.rearSeatWidth !== "undefined" ? inputs.rearSeatWidth : this.rearSeatWidth.imperial;

    this.frontSeatWidth.imperial = typeof inputs.frontSeatWidth !== "undefined" ? inputs.frontSeatWidth : this.frontSeatWidth.imperial;

    this.seatDepth.imperial = typeof inputs.seatDepth !== "undefined" ? inputs.seatDepth : this.seatDepth.imperial;

    this.seatType = typeof inputs.seatType !== "undefined" ? +inputs.seatType : this.seatType;

    this.lapstacker = typeof inputs.lapstacker !== "undefined" ? +inputs.lapstacker : this.lapstacker;

    // frame

    this.frameType = typeof inputs.frameType !== "undefined" ? +inputs.frameType : this.frameType;

    this.seatTaper.imperial = typeof inputs.seatTaper !== "undefined" ? inputs.seatTaper : this.seatTaper.imperial;

    this.rearSeatHeight.imperial = typeof inputs.rearSeatHeight !== "undefined" ? inputs.rearSeatHeight : this.rearSeatHeight.imperial;

    this.frontSeatHeight.imperial = typeof inputs.frontSeatHeight !== "undefined" ? inputs.frontSeatHeight : this.frontSeatHeight.imperial;

    this.frameDepthExtension.imperial = typeof inputs.frameDepthExtension !== "undefined" ? inputs.frameDepthExtension : this.frameDepthExtension.imperial;

    this.frontAngle.imperial = typeof inputs.frontAngle !== "undefined" ? inputs.frontAngle : this.frontAngle.imperial;

    this.frontFrameWidth.imperial = typeof inputs.frontFrameWidth !== "undefined" ? inputs.frontFrameWidth : this.frontFrameWidth.imperial;

    this.frameTaper.imperial = typeof inputs.frameTaper !== "undefined" ? inputs.frameTaper : this.frameTaper.imperial;

    this.supportFrame = typeof inputs.supportFrame !== "undefined" ? inputs.supportFrame : this.supportFrame;

    this.supportFramePresent = typeof inputs.supportFramePresent !== "undefined" ? inputs.supportFramePresent : this.supportFramePresent;

    // backrest

    this.backrestType.imperial = typeof inputs.backrestType !== "undefined" ? inputs.backrestType : this.backrestType.imperial;

    this.backrestHeight.imperial = typeof inputs.backrestHeight !== "undefined" ? inputs.backrestHeight : this.backrestHeight.imperial;

    this.backrestAngle.imperial = typeof inputs.backrestAngle !== "undefined" ? inputs.backrestAngle : this.backrestAngle.imperial;

    this.flipUpHandles = typeof inputs.flipUpHandles !== "undefined" ? +inputs.flipUpHandles : this.flipUpHandles;

    // footrest

    this.seatToFootrest.imperial = typeof inputs.seatToFootrest !== "undefined" ? inputs.seatToFootrest : this.seatToFootrest.imperial;

    this.footrestAngle.imperial = typeof inputs.footrestAngle !== "undefined" ? inputs.footrestAngle : this.footrestAngle.imperial;

    this.footrestWidth = 0; // ???

    this.footrestType = typeof inputs.footrestType !== "undefined" ? +inputs.footrestType : this.footrestType;

    // wheels

    this.centerOfGravity.imperial = typeof inputs.centerOfGravity !== "undefined" ? inputs.centerOfGravity : this.centerOfGravity.imperial;

    this.includeRearWheels = typeof inputs.includeRearWheels !== "undefined" ? inputs.includeRearWheels : this.includeRearWheels;

    this.rearWheelCamber.imperial = typeof inputs.rearWheelCamber !== "undefined" ? inputs.rearWheelCamber : this.rearWheelCamber.imperial;

    this.rearWheelSpacing.imperial = typeof inputs.rearWheelSpacing !== "undefined" ? inputs.rearWheelSpacing : this.rearWheelSpacing.imperial;

    this.rearWheelDiameter.imperial = typeof inputs.rearWheelDiameter !== "undefined" ? inputs.rearWheelDiameter : this.rearWheelDiameter.imperial;

    this.camberRiserClampType = 1; // typeof inputs.camberRiserClampType !== "undefined" ? +inputs.camberRiserClampType : this.camberRiserClampType;

    this.handrimType = typeof inputs.handrimType !== "undefined" ? +inputs.handrimType : this.handrimType;

    this.casterType = typeof inputs.casterType !== "undefined" ? inputs.casterType : this.casterType;

    this.antitippers = typeof inputs.antitippers !== "undefined" ? +inputs.antitippers : this.antitippers;

    // color inputs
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
      lapstacker: this.lapstacker,
      // seatPillow: this.seatPillow,

      // frame
      frameType: this.frameType,
      rearSeatHeight: this.rearSeatHeight.imperial,
      frontSeatHeight: this.frontSeatHeight.imperial,
      frameDepthExtension: this.frameDepthExtension.imperial,
      frontAngle: this.frontAngle.imperial,
      frontFrameWidth: this.frontFrameWidth.imperial,
      frameTaper: this.frameTaper.imperial,
      supportFrame: this.supportFrame,
      supportFramePresent: this.supportFramePresent,

      // backrest
      backrestType: this.backrestType.value,
      backrestHeight: this.backrestHeight.imperial,
      backrestAngle: this.backrestAngle.imperial,
      flipUpHandles: this.flipUpHandles,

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
      camberRiserClampType: 1, //this.camberRiserClampType,
      handrimType: this.handrimType,
      casterType: this.casterType,
      antitippers: this.antitippers,
      poweredAxle: this.poweredAxle,

      color1: this.color1,
      color2: this.color2,
      colorHandrim: this.colorHandrim,
    };
  }
}

export default InputParameters;
