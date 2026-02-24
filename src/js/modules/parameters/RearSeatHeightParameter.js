import("../../typedef.js");
import {in2mm} from "../../util.js";
import Parameter from "../Parameter.js";

class RearSeatHeightParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearSeatHeight";
    this.label = app.config.inputLabels.rearSeatHeight;
    this.unit = '"';
    this.min = 14.5;
    this.max = 20;
    this.step = 0.5;
    this.default = app.config.defaultInput.rearSeatHeight;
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
    this.dependents = ["frontSeatHeight", "seatToFootrest", "rearWheelSpacing"];
  }

  constrain(value, from) {
    if (+this.inputParameters.poweredAxle === 1) {
      if (value > in2mm(18)) {
        value = in2mm(18);
      }
    }

    value = super.constrain(value);
    return value;
  }
}

export default RearSeatHeightParameter;
