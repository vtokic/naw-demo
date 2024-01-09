import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";
import { deg2rad, rad2deg } from "../../util.js";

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
    this.dependents = [];
  }
}

export default RearWheelCamberParameter;
