import("../../typedef.js");
import { frameType } from "../../enum.js";
import { in2mm } from "../../util.js";
import Parameter from "../Parameter.js";

class FrameTaperParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();

    this.inputParameters = inputParameters;
    this.name = "frameTaper";
    this.label = "Frame Taper";
    this.unit = '"';
    this.min = 1.5;
    this.max = 3.5;
    this.step = 2;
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
    this.dependents = ["rearSeatWidth"];
  }

  constrain(value) {
    if (+this.inputParameters.frameType === frameType.SQUARE) {
      value = in2mm(1.5);
    }

    value = super.constrain(value);
    return value;
  }
}

export default FrameTaperParameter;
