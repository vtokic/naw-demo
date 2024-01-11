import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class RearSeatWidthParameter extends Parameter {
  /**
   * `Number` The width of the chair at the back of the seat measured from outside to outside of the main frame.
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearSeatWidth";
    this.unit = '"';
    this.min = 12.5;
    this.max = 20;
    this.step = 0.5;
    this.default = config.defaultInput.rearSeatWidth;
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
    this.dependents = ["frontSeatWidth", "seatTaper"];
  }

  constrain(value, name) {
    if (name === "seatTaper") {
      const min = this.fromImperial(this.min);
      if (value - +this.inputParameters.seatTaper < min) {
        value = min + +this.inputParameters.seatTaper;
      }
    }

    value = super.constrain(value);
    return value;
  }
}

export default RearSeatWidthParameter;
