import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class RearWheelDiameterParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearWheelDiameter";
    this.unit = '"';
    this.min = 24;
    this.max = 26;
    this.step = 1;
    this.default = config.defaultInput.rearWheelDiameter;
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
}

export default RearWheelDiameterParameter;
