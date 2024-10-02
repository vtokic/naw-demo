import("../../typedef.js");
import { in2mm, mm2in } from "../../util.js";
import Parameter from "../Parameter.js";

class FrameDepthExtensionParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "frameDepthExtension";
    this.label = app.config.inputLabels.frameDepthExtension;
    this.unit = '"';
    this.min = 0;
    this.max = 3;
    this.step = 0.25;
    this.default = app.config.defaultInput.frameDepthExtension;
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
    this.dependents = ["seatToFootrest", "centerOfGravity"];
  }

  constrain(value, from) {
    if (+this.inputParameters.seatDepth + value > in2mm(20)) {
      value = in2mm(20 - +this.inputParameters.seatDepth.imperial);
    }

    value = super.constrain(value);
    return value;
  }
}

export default FrameDepthExtensionParameter;
