import("../../typedef.js");
import { in2mm, mm2in } from "../../util.js";
import Parameter from "../Parameter.js";

class CenterOfGravityParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "centerOfGravity";
    this.label = "Center of Gravity";
    this.unit = '"';
    this.min = 0;
    this.max = 5;
    this.step = 0.25;
    this.default = app.config.defaultInput.centerOfGravity;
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
    this.dependents = ["centerOfGravity"];
  }

  constrain(value, from) {
    const frameDepth = +this.inputParameters.seatDepth + +this.inputParameters.frameDepthExtension;

    if (value != 0 && value >= frameDepth - in2mm(10)) {
      value = frameDepth - in2mm(10) - this.step;
    }

    value = super.constrain(value);

    return value;
  }
}

export default CenterOfGravityParameter;
