import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";
import { in2mm } from "../../util.js";

class SeatToFootrestParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatToFootrest";
    this.unit = '"';
    this.min = 13.5;
    this.max = 19;
    this.step = 0.5;
    this.default = config.defaultInput.seatToFootrest;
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

  constrain(value, name) {
    if (value > +this.inputParameters.frontSeatHeight - in2mm(2)) {
      value = +this.inputParameters.frontSeatHeight - in2mm(2);
    }

    value = super.constrain(value);
    return value;
  }
}

export default SeatToFootrestParameter;
