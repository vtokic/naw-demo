import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";
import { deg2rad, in2mm, mm2in, rad2deg } from "../../util.js";

class RearWheelCamberParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.fromImperial = deg2rad;
    this.toImperial = rad2deg;

    this.name = "rearWheelCamber";
    this.unit = "°";
    this.min = 0;
    this.max = 4;
    this.step = 2;
    this.default = config.defaultInput.rearWheelCamber;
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
    this.dependents = ["rearWheelSpacing"];
  }

  constrain(value, from) {
    if (from === "rearWheelSpacing") {
      if (+this.inputParameters.rearWheelSpacing.imperial === 0.5) {
        value = 0;
      } else if (+this.inputParameters.rearWheelSpacing.imperial === 0.75) {
        value = Math.min(deg2rad(2), value);
      }
    }

    value = super.constrain(value);
    return value;
  }
}

export default RearWheelCamberParameter;
