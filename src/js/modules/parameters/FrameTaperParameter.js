import("../../typedef.js");
import {frameType} from "../../enum.js";
import {in2mm} from "../../util.js";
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
    this.label = app.config.inputLabels.frameTaper;
    this.unit = '"';
    this.min = 0;
    this.max = 4;
    this.step = 0.25;
    this.default = app.config.defaultInput.seatTaper;
    this.labels = (() => {
      const array = [];
      for (let i = this.min; i <= this.max; i += this.step) {
        if (i === 0 || i === 1.5 || i === 3.5) {
          array.push(`${i}${this.unit}`);
        } else {
          array.push("");
        }
      }
      return array;
    })();
    this.dependents = ["rearSeatWidth"];
  }

  constrain(value) {
    if (+this.inputParameters.frameType === frameType.SQUARE) {
      value = in2mm(0);
    } else if (value === 0) {
      value = in2mm(0.25);
    }

    if (+this.inputParameters.frontSeatWidth - value < in2mm(8)) {
      value = +this.inputParameters.frontSeatWidth - in2mm(8);
    }

    value = super.constrain(value);

    return value;
  }
}

export default FrameTaperParameter;
