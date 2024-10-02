import("../../typedef.js");
import Parameter from "../Parameter.js";

class RearWheelDiameterParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.name = "rearWheelDiameter";
    this.label = app.config.inputLabels.rearWheelDiameter;
    this.unit = '"';
    this.min = 24;
    this.max = 25;
    this.step = 1;
    this.default = app.config.defaultInput.rearWheelDiameter;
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
    this.dependents = ["seatDepth"];
  }
}

export default RearWheelDiameterParameter;
