import("../../typedef.js");
import { config } from "../../config.js";
import { tubeType } from "../../enum.js";
import Parameter from "../Parameter.js";
import { in2mm } from "../../util.js";

class FrontSeatWidthParameter extends Parameter {
  /**
   * `Number` The width of the chair at the back of the seat measured from outside to outside of the main frame.
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "frontSeatWidth";
    this.unit = '"';
    this.min = 10;
    this.max = 17.5;
    this.step = 0.25;
    this.default = config.defaultInput.frontSeatWidth;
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
    this.dependents = ["seatTaper"];
  }

  constrain(value, name) {
    if (value < +this.inputParameters.rearSeatWidth - 2 * tubeType.THICK - in2mm(1.5)) {
      value = +this.inputParameters.rearSeatWidth - 2 * tubeType.THICK - in2mm(1.5);
    } else if (value > +this.inputParameters.rearSeatWidth - 2 * tubeType.THICK) {
      value = +this.inputParameters.rearSeatWidth - 2 * tubeType.THICK;
    }

    if (name === "seatTaper" || name === "rearSeatWidth") {
      value =
        this.inputParameters.rearSeatWidth - 2 * tubeType.THICK - this.inputParameters.seatTaper;
    }

    value = super.constrain(value);
    return value;
  }
}

export default FrontSeatWidthParameter;
