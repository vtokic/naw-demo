import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class RearWheelSpacingParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearWheelSpacing";
    this.unit = '"';
    this.min = 0.5;
    this.max = 1.75;
    this.step = 0.25;
    this.default = config.defaultInput.rearWheelSpacing;
    this.labels = (() => {
      const array = [];
      array.push(`${this.min}${this.unit}`);
      for (let i = this.min + this.step; i < this.max; i += this.step) {
        array.push("");
      }
      array.push(`${this.max}${this.unit}`);
      return array;
    })();
    this.dependents = [];
  }
}

export default RearWheelSpacingParameter;
