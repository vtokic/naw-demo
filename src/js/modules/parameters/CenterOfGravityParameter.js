import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class CenterOfGravityParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "centerOfGravity";
    this.unit = '"';
    this.min = 0;
    this.max = 5;
    this.step = 0.25;
    this.default = config.defaultInput.centerOfGravity;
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

export default CenterOfGravityParameter;
