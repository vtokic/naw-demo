import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class RearSeatHeightParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearSeatHeight";
    this.unit = '"';
    this.min = 14.5;
    this.max = 20;
    this.step = 0.5;
    this.default = config.defaultInput.rearSeatHeight;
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
    this.dependents = ["frontSeatHeight"];
  }
}

export default RearSeatHeightParameter;
