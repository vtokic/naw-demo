import("../../typedef.js");
import {frameType} from "../../enum.js";
import {in2mm} from "../../util.js";
import Parameter from "../Parameter.js";

class RearSeatWidthParameter extends Parameter {
  /**
   * `Number` The width of the chair at the back of the seat measured from outside to outside of the main frame.
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearSeatWidth";
    this.label = app.config.inputLabels.rearSeatWidth;
    this.unit = '"';
    this.min = 13; // 14;
    this.max = 20;
    this.step = 0.5;
    this.default = app.config.defaultInput.rearSeatWidth;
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
    this.dependents = ["frontSeatWidth", "seatTaper", "seatType", "frontFrameWidth"];
  }

  constrain(value, name) {
    if (+this.inputParameters.poweredAxle === 1) {
      const min = this.fromImperial(16);
      if (value < min) {
        value = min;
      }
    }

    if (name === "seatTaper") {
      /*
      const min = this.fromImperial(this.min);
      if (value - +this.inputParameters.seatTaper < min) {
        value = min + +this.inputParameters.seatTaper;
      }
      */
    }

    // constrain based on frame and seat taper
    if (+this.inputParameters.seatTaper > 0 && +this.inputParameters.frameType == frameType.VTAPER) {
      if (+this.inputParameters.frameTaper == in2mm(1.5)) {
        const min = this.fromImperial(15);
        if (value < min) {
          value = min;
        }
      } else if (+this.inputParameters.frameTaper == in2mm(3.5)) {
        const min = this.fromImperial(17);
        if (value < min) {
          value = min;
        }
      }
    } else if (+this.inputParameters.seatTaper == 0 && +this.inputParameters.frameTaper == in2mm(3.5) && +this.inputParameters.frameType !== frameType.SQUARE) {
      const min = this.fromImperial(15.5);
      if (value < min) {
        value = min;
      }
    }

    value = super.constrain(value);
    return value;
  }
}

export default RearSeatWidthParameter;
