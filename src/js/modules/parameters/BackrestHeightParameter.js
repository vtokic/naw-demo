import("../../typedef.js");
import { config } from "../../config.js";
import { backrestType } from "../../enum.js";
import Parameter from "../Parameter.js";
import { in2mm } from "../../util.js";

class BackrestHeightParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "backrestHeight";
    this.unit = '"';
    this.min = 12;
    this.max = 16;
    this.step = 0.5;
    this.default = config.defaultInput.backrestHeight;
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
    let lowerBound, upperBound;
    lowerBound = in2mm(12);
    upperBound = in2mm(16);

    /*
    if (+this.inputParameters.backrestType === backrestType.SHORT) {
      lowerBound = in2mm(9);
      upperBound = in2mm(12);
    } else if (+this.inputParameters.backrestType === backrestType.MEDIUM) {
      lowerBound = in2mm(12);
      upperBound = in2mm(16);
    } else if (+this.inputParameters.backrestType === backrestType.TALL) {
      lowerBound = in2mm(16);
      upperBound = in2mm(20);
    }
    */

    if (value < lowerBound) {
      value = lowerBound;
    } else if (value > upperBound) {
      value = upperBound;
    }

    value = super.constrain(value);
    return value;
  }
}

export default BackrestHeightParameter;
