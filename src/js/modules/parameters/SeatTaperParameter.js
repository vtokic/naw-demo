import("../../typedef.js");
import { config } from "../../config.js";
import { tubeType } from "../../enum.js";
import Parameter from "../Parameter.js";

class SeatTaperParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatTaper";
    this.unit = '"';
    this.min = 0;
    this.max = 1.5;
    this.step = 0.25;
    this.default = config.defaultInput.seatTaper;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i % 0.5) {
          array.push("");
        } else {
          array.push(`${i}${this.unit}`);
        }
      }
      return array;
    })();
    this.dependents = ["frontSeatWidth", "rearSeatWidth"];
  }

  constrain(value, name) {
    if (name === "frontSeatWidth") {
      value =
        this.inputParameters.rearSeatWidth -
        2 * tubeType.THICK -
        this.inputParameters.frontSeatWidth;
    }

    value = super.constrain(value);
    return value;
  }
}

export default SeatTaperParameter;
