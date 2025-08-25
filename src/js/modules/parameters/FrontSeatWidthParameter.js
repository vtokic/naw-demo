import("../../typedef.js");
import {tubeType} from "../../enum.js";
import Parameter from "../Parameter.js";
import {in2mm} from "../../util.js";

class FrontSeatWidthParameter extends Parameter {
  /**
   * `Number` The width of the chair at the back of the seat measured from outside to outside of the main frame.
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "frontSeatWidth";
    this.label = app.config.inputLabels.frontSeatWidth;
    this.unit = '"';
    this.min = 10;
    this.max = 17.5;
    this.step = 0.25;
    this.default = app.config.defaultInput.frontSeatWidth;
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
    this.dependents = ["seatTaper", "frameTaper", "frontFrameWidth"];
  }

  constrain(value, name) {
    value = this.inputParameters.rearSeatWidth - 2 * tubeType.THICK - this.inputParameters.seatTaper * 2;

    value = super.constrain(value);
    return value;
  }
}

export default FrontSeatWidthParameter;
