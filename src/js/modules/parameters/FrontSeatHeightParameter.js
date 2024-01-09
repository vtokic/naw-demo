import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class FrontSeatHeightParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "frontSeatHeight";
    this.unit = '"';
    this.min = 16;
    this.max = 21;
    this.step = 0.5;
    this.default = config.defaultInput.frontSeatHeight;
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
    this.dependents = ["seatToFootrest"];
  }

  constrain(value, name) {
    if (value < +this.inputParameters.rearSeatHeight) {
      value = +this.inputParameters.rearSeatHeight;
    }

    value = super.constrain(value);
    return value;
  }
}

export default FrontSeatHeightParameter;
