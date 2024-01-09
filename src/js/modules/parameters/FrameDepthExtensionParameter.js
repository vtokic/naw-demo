import("../../typedef.js");
import { config } from "../../config.js";
import Parameter from "../Parameter.js";

class FrameDepthExtensionParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters) {
    super();
    this.inputParameters = inputParameters;
    this.name = "frameDepthExtension";
    this.unit = '"';
    this.min = 0;
    this.max = 3;
    this.step = 0.25;
    this.default = config.defaultInput.frameDepthExtension;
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
    this.dependents = [];
  }
}

export default FrameDepthExtensionParameter;
