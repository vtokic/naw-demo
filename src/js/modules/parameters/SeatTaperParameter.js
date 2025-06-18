import("../../typedef.js");
import { frameType, tubeType } from "../../enum.js";
import { in2mm } from "../../util.js";
import Parameter from "../Parameter.js";

class SeatTaperParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "seatTaper";
    this.label = app.config.inputLabels.seatTaper;
    this.unit = '"';
    this.min = 0;
    this.max = 1.5;
    this.step = 1.5;
    this.default = app.config.defaultInput.seatTaper;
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
    this.dependents = ["frontSeatWidth", "rearSeatWidth", "centerOfGravity"];
  }

  constrain(value, from) {
    if (from === "frontSeatWidth") {
      value =
        this.inputParameters.rearSeatWidth -
        2 * tubeType.THICK -
        this.inputParameters.frontSeatWidth;
    }

    if (+this.inputParameters.frameType === frameType.YTAPER) {
      value = 0;
    }

    value = super.constrain(value);
    return value;
  }
}

export default SeatTaperParameter;
