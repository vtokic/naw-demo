import("../../typedef.js");
import Parameter from "../Parameter.js";
import {frameType, tubeType} from "../../enum.js";
import {in2mm, mm2in} from "../../util.js";

class FrontFrameWidthParameter extends Parameter {
  /**
   * `Number` The width of the frame at the front of the wheelchair measured from outside to outside.
   * This is the user input that determines the frame taper.
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "frontFrameWidth";
    this.label = app.config.inputLabels.frontFrameWidth;
    this.unit = '"';
    this.min = 8;
    this.max = 17.5;
    this.step = 0.5;
    this.default = app.config.defaultInput.frontFrameWidth;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 1) {
          array.push("");
        } else {
          array.push(`${i}${this.unit}`);
        }
      }
      return array;
    })();
    this.dependents = ["frameTaper"];
  }

  constrain(value, name) {
    const frontSeatWidth = +this.inputParameters.rearSeatWidth - 2 * tubeType.THICK - this.inputParameters.seatTaper * 2;
    // For square frames, frontFrameWidth must equal frontSeatWidth (no taper)
    if (+this.inputParameters.frameType === frameType.SQUARE) {
      value = frontSeatWidth;
    } else {
      // For non-square frames, frontFrameWidth must be at least frontSeatWidth - 1"
      // (because minimum taper was 0.5" and taper applies to both sides)
      const maxFrontFrameWidth = frontSeatWidth - in2mm(1);
      if (value >= maxFrontFrameWidth) {
        value = maxFrontFrameWidth;
      }
    }

    const calcTaper = mm2in(frontSeatWidth - value);
    if (calcTaper > this.inputParameters.frameTaper.max) {
      value = frontSeatWidth - in2mm(this.inputParameters.frameTaper.max);
    }

    if (value < in2mm(8)) {
      // Constrain frontFrameWidth to be at least 8"
      value = in2mm(8);
    }

    // Ensure it doesn't exceed frontSeatWidth
    if (value > frontSeatWidth) {
      value = frontSeatWidth;
    }

    value = super.constrain(value);
    return value;
  }
}

export default FrontFrameWidthParameter;
