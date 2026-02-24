import("../../typedef.js");
import { in2mm, mm2in } from "../../util.js";
import Parameter from "../Parameter.js";

class SeatDepthParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatDepth";
    this.label = app.config.inputLabels.seatDepth;
    this.unit = '"';
    this.min = 10;
    this.max = 20;
    this.step = 0.5;
    this.default = app.config.defaultInput.seatDepth;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 2) {
          array.push("");
        } else {
          array.push(`${i}${this.unit}`);
        }
      }
      return array;
    })();
    this.dependents = [
      "frontSeatHeight",
      "seatToFootrest",
      "frameDepthExtension",
      "centerOfGravity",
      "seatType"
    ];
  }

  constrain(value, from) {
    if (+this.inputParameters.poweredAxle === 1) {
      if (value < in2mm(12)) {
        value = in2mm(12);
      }
    }

    if (+this.inputParameters.rearWheelDiameter.imperial === 25) {
      if (+this.inputParameters.frameDepthExtension + value < in2mm(10.5)) {
        value = in2mm(10.5);
      }
    }

    value = super.constrain(value);
    return value;
  }
}

export default SeatDepthParameter;
