import("../../typedef.js");
import {frameType} from "../../enum.js";
import {in2mm} from "../../util.js";
import Parameter from "../Parameter.js";

class FrameTaperParameter extends Parameter {
  /**
   * `Number` The frame width tapering calculated from frontSeatWidth - frontFrameWidth.
   * This is now a calculated dependent parameter, not a user input.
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
    this.default = app.config.defaultInput.frameTaper;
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
    this.dependents = ["rearSeatWidth", "frontFrameWidth"];
  }

  constrain(value, name) {
    // Calculate frameTaper from frontSeatWidth - frontFrameWidth
    value = +this.inputParameters.frontSeatWidth - +this.inputParameters.frontFrameWidth;
    value = super.constrain(value);
    return value;
  }
}

export default FrameTaperParameter;
