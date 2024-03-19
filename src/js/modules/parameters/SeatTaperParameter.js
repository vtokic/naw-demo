import("../../typedef.js");
import { config } from "../../config.js";
import { frameType, seatType, tubeType } from "../../enum.js";
import { in2mm, mm2in } from "../../util.js";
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
    this.step = 1.5;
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

  constrain(value, from) {
    if (from === "frontSeatWidth") {
      value =
        this.inputParameters.rearSeatWidth -
        2 * tubeType.THICK -
        this.inputParameters.frontSeatWidth;
    }

    if (from === "rearSeatWidth") {
      const threshold = in2mm(this.inputParameters.rearSeatWidth.min + this.max);
      if (+this.inputParameters.rearSeatWidth < threshold) {
        /*
        console.log("rearSeatWidth threshold triggered");
        value = Math.min(
          value,
          in2mm(this.max) - (threshold - +this.inputParameters.rearSeatWidth)
        );
        */
      }
    }

    if (+this.inputParameters.frameType === frameType.YTAPER) {
      value = 0;
    }

    value = super.constrain(value);
    return value;
  }
}

export default SeatTaperParameter;
