import("../../typedef.js");
import Parameter from "../Parameter.js";
import { deg2rad, rad2deg } from "../../util.js";

class FrontAngleParameter extends Parameter {
  /**
   *
   * @param {InputParameters} inputParameters
   */
  constructor(inputParameters, app) {
    super();
    this.inputParameters = inputParameters;
    this.fromImperial = deg2rad;
    this.toImperial = rad2deg;

    this.name = "frontAngle";
    this.label = app.config.inputLabels.frontAngle;
    this.unit = "°";
    this.min = 70;
    this.max = 90;
    this.step = 5;
    this.default = app.config.defaultInput.frontAngle;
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
    this.dependents = ["seatToFootrest"];
  }
}

export default FrontAngleParameter;
