import("../../typedef.js");
import { in2mm, mm2in } from "../../util.js";
import Parameter from "../Parameter.js";

class CenterOfGravityParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "centerOfGravity";
    this.label = app.config.inputLabels.centerOfGravity;
    this.unit = '"';
    this.min = 0.25; // 0;
    this.max = 4.5; // 5;
    this.step = 0.25;
    this.default = app.config.defaultInput.centerOfGravity;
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
    this.dependents = [];
  }

  constrain(value, from) {
    if (+this.inputParameters.poweredAxle === 1) {
      if (value < in2mm(1)) {
        value = in2mm(1);
      }
    }

    const frameDepth = +this.inputParameters.seatDepth + +this.inputParameters.frameDepthExtension;

    if (+this.inputParameters.seatDepth.imperial === 24) {
      if (value != 0 && value >= frameDepth - in2mm(10)) {
        value = frameDepth - in2mm(10) - this.step;
      }
    } else {
      if (value != 0 && value >= frameDepth - in2mm(10.5)) {
        value = frameDepth - in2mm(10.5) - this.step;
      }
    }

    if (+this.inputParameters.seatTaper > 0 && value > in2mm(3.75)) {
      value = in2mm(3.75);
    }

    value = super.constrain(value);

    return value;
  }
}

export default CenterOfGravityParameter;
